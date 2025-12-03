import { Response } from "express";
import { User } from "../models/User";
import { AuthRequest } from "../types";
import {
  generateAccessToken,
  generateRefreshToken,
  verifyRefreshToken,
} from "../utils/jwt";
import { AppError } from "../middleware/errorHandler";

export const register = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  const { name, email, password, role } = req.body;

  const existingUser = await User.findOne({ email });
  if (existingUser) {
    throw new AppError("Email already registered", 409);
  }

  const user = await User.create({
    name,
    email,
    password,
    role,
    avatar: `https://ui-avatars.com/api/?name=${encodeURIComponent(
      name
    )}&background=random`,
  });

  const tokenPayload = {
    id: user._id.toString(),
    email: user.email,
    role: user.role,
  };
  const accessToken = generateAccessToken(tokenPayload);
  const refreshToken = generateRefreshToken(tokenPayload);

  // Store refresh token
  user.refreshTokens = [refreshToken];
  await user.save();

  res.status(201).json({
    message: "Registration successful",
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      avatar: user.avatar,
    },
    accessToken,
    refreshToken,
  });
};

export const login = async (req: AuthRequest, res: Response): Promise<void> => {
  const { email, password } = req.body;

  const user = await User.findOne({ email }).select("+password +refreshTokens");
  if (!user || !(await user.comparePassword(password))) {
    throw new AppError("Invalid email or password", 401);
  }

  const tokenPayload = {
    id: user._id.toString(),
    email: user.email,
    role: user.role,
  };
  const accessToken = generateAccessToken(tokenPayload);
  const refreshToken = generateRefreshToken(tokenPayload);

  // Add new refresh token (keep last 5)
  user.refreshTokens = [...user.refreshTokens.slice(-4), refreshToken];
  await user.save();

  res.json({
    message: "Login successful",
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      avatar: user.avatar,
    },
    accessToken,
    refreshToken,
  });
};

export const refreshAccessToken = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  const { refreshToken } = req.body;

  if (!refreshToken) {
    throw new AppError("Refresh token required", 400);
  }

  const decoded = verifyRefreshToken(refreshToken);
  const user = await User.findById(decoded.id).select("+refreshTokens");

  if (!user || !user.refreshTokens.includes(refreshToken)) {
    throw new AppError("Invalid refresh token", 401);
  }

  const tokenPayload = {
    id: user._id.toString(),
    email: user.email,
    role: user.role,
  };
  const newAccessToken = generateAccessToken(tokenPayload);

  res.json({
    accessToken: newAccessToken,
  });
};

export const logout = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  const { refreshToken } = req.body;

  if (req.user && refreshToken) {
    const user = await User.findById(req.user.id).select("+refreshTokens");
    if (user) {
      user.refreshTokens = user.refreshTokens.filter(
        (token) => token !== refreshToken
      );
      await user.save();
    }
  }

  res.json({ message: "Logout successful" });
};

export const getProfile = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  if (!req.user) {
    throw new AppError("User not authenticated", 401);
  }

  const user = await User.findById(req.user.id);
  if (!user) {
    throw new AppError("User not found", 404);
  }

  res.json({ user });
};
