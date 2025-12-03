import { Router } from "express";
import * as jobController from "../controllers/jobController";
import { authenticate, authorize } from "../middleware/auth";
import { validate, jobValidation } from "../middleware/validation";

const router = Router();

// Public routes
router.get("/", jobController.getAllJobs);
router.get("/:id", jobController.getJobById);

// Protected routes - Recruiter only
router.use(authenticate);
router.get(
  "/recruiter/my-jobs",
  authorize("recruiter"),
  jobController.getRecruiterJobs
);
router.get(
  "/recruiter/stats",
  authorize("recruiter"),
  jobController.getJobStats
);
router.post(
  "/",
  authorize("recruiter"),
  validate(jobValidation.create),
  jobController.createJob
);
router.put(
  "/:id",
  authorize("recruiter"),
  validate(jobValidation.update),
  jobController.updateJob
);
router.delete("/:id", authorize("recruiter"), jobController.deleteJob);

export default router;
