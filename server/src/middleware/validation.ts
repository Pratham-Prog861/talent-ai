import { Request, Response, NextFunction } from "express";
import { body, validationResult, ValidationChain } from "express-validator";

export const validate = (validations: ValidationChain[]) => {
  return async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    await Promise.all(validations.map((validation) => validation.run(req)));

    const errors = validationResult(req);
    if (errors.isEmpty()) {
      return next();
    }

    res.status(400).json({
      error: "Validation failed",
      details: errors.array().map((err) => ({
        field: err.type === "field" ? err.path : undefined,
        message: err.msg,
      })),
    });
  };
};

// Common validation rules
export const authValidation = {
  register: [
    body("name")
      .trim()
      .isLength({ min: 2, max: 50 })
      .withMessage("Name must be 2-50 characters"),
    body("email")
      .isEmail()
      .normalizeEmail()
      .withMessage("Valid email is required"),
    body("password")
      .isLength({ min: 6 })
      .withMessage("Password must be at least 6 characters"),
    body("role")
      .isIn(["recruiter", "candidate"])
      .withMessage("Role must be recruiter or candidate"),
  ],
  login: [
    body("email")
      .isEmail()
      .normalizeEmail()
      .withMessage("Valid email is required"),
    body("password").notEmpty().withMessage("Password is required"),
  ],
};

export const jobValidation = {
  create: [
    body("title")
      .trim()
      .isLength({ min: 3, max: 100 })
      .withMessage("Title must be 3-100 characters"),
    body("department").trim().notEmpty().withMessage("Department is required"),
    body("type")
      .isIn(["Full-time", "Part-time", "Contract", "Remote"])
      .withMessage("Invalid job type"),
    body("location").trim().notEmpty().withMessage("Location is required"),
    body("description")
      .trim()
      .isLength({ min: 10, max: 2000 })
      .withMessage("Description must be 10-2000 characters"),
    body("requirements").isArray().withMessage("Requirements must be an array"),
    body("salaryRange")
      .trim()
      .notEmpty()
      .withMessage("Salary range is required"),
  ],
  update: [
    body("title").optional().trim().isLength({ min: 3, max: 100 }),
    body("department").optional().trim().notEmpty(),
    body("type")
      .optional()
      .isIn(["Full-time", "Part-time", "Contract", "Remote"]),
    body("location").optional().trim().notEmpty(),
    body("description").optional().trim().isLength({ min: 10, max: 2000 }),
    body("requirements").optional().isArray(),
    body("salaryRange").optional().trim().notEmpty(),
    body("status").optional().isIn(["active", "closed"]),
  ],
};

export const applicationValidation = {
  apply: [body("jobId").trim().notEmpty().withMessage("Job ID is required")],
  updateStatus: [
    body("status")
      .isIn(["pending", "interviewing", "completed", "rejected", "hired"])
      .withMessage("Invalid status"),
  ],
};
