import { Router } from "express";
import * as aiController from "../controllers/aiController";
import { authenticate } from "../middleware/auth";

const router = Router();

router.use(authenticate);

router.get(
  "/questions/:applicationId",
  aiController.generateInterviewQuestions
);
router.post("/analyze/:applicationId", aiController.analyzeInterviewVideo);

export default router;
