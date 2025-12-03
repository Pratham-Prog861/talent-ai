import { Router } from "express";
import * as applicationController from "../controllers/applicationController";
import { authenticate, authorize } from "../middleware/auth";
import { validate, applicationValidation } from "../middleware/validation";
import { uploadDocument, uploadVideo } from "../config/cloudinary";

const router = Router();

// All routes require authentication
router.use(authenticate);

// Candidate routes
router.post(
  "/",
  authorize("candidate"),
  uploadDocument.single("resume"),
  validate(applicationValidation.apply),
  applicationController.applyToJob
);
router.get(
  "/my-applications",
  authorize("candidate"),
  applicationController.getCandidateApplications
);
router.post(
  "/:id/upload-video",
  authorize("candidate"),
  uploadVideo.single("video"),
  applicationController.uploadInterviewVideo
);
router.post(
  "/:id/submit-result",
  authorize("candidate"),
  applicationController.submitInterviewResult
);
router.delete(
  "/:id",
  authorize("candidate"),
  applicationController.deleteApplication
);

// Recruiter routes
router.get(
  "/job/:jobId",
  authorize("recruiter"),
  applicationController.getJobApplications
);
router.patch(
  "/:id/status",
  authorize("recruiter"),
  validate(applicationValidation.updateStatus),
  applicationController.updateApplicationStatus
);

// Both can view application details
router.get("/:id", applicationController.getApplicationById);

export default router;
