import { Router } from "express";
import * as authController from "../controllers/authController";
import { authenticate } from "../middleware/auth";
import { validate, authValidation } from "../middleware/validation";
import { authLimiter } from "../middleware/security";

const router = Router();

router.post(
  "/register",
  // authLimiter, // Disabled for development
  validate(authValidation.register),
  authController.register
);
router.post(
  "/login",
  // authLimiter, // Disabled for development
  validate(authValidation.login),
  authController.login
);
router.post("/refresh", authController.refreshAccessToken);
router.post("/logout", authenticate, authController.logout);
router.get("/profile", authenticate, authController.getProfile);

export default router;
