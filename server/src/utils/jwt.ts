import jwt from "jsonwebtoken";
import { TokenPayload } from "../types";

export const generateAccessToken = (payload: TokenPayload): string => {
  const secret: string = process.env.JWT_ACCESS_SECRET || "fallback-secret";
  const expiresIn: string = process.env.JWT_ACCESS_EXPIRY || "15m";

  return jwt.sign(payload, secret, { expiresIn } as jwt.SignOptions);
};

export const generateRefreshToken = (payload: TokenPayload): string => {
  const secret: string =
    process.env.JWT_REFRESH_SECRET || "fallback-refresh-secret";
  const expiresIn: string = process.env.JWT_REFRESH_EXPIRY || "7d";

  return jwt.sign(payload, secret, { expiresIn } as jwt.SignOptions);
};

export const verifyRefreshToken = (token: string): TokenPayload => {
  const secret: string =
    process.env.JWT_REFRESH_SECRET || "fallback-refresh-secret";
  return jwt.verify(token, secret) as TokenPayload;
};
