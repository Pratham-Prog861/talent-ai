import { Response } from "express";
import { Application } from "../models/Application";
import { Job } from "../models/Job";
import { User } from "../models/User";
import { AuthRequest } from "../types";
import { AppError } from "../middleware/errorHandler";
import { cloudinary } from "../config/cloudinary";
import mongoose from "mongoose";

export const applyToJob = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  if (!req.user) {
    throw new AppError("Authentication required", 401);
  }

  const { jobId } = req.body;

  // Verify job exists and is active
  const job = await Job.findById(jobId);
  if (!job) {
    throw new AppError("Job not found", 404);
  }
  if (job.status !== "active") {
    throw new AppError("Job is no longer accepting applications", 400);
  }

  // Check if already applied
  const existingApplication = await Application.findOne({
    jobId,
    candidateId: req.user.id,
  });
  if (existingApplication) {
    throw new AppError("You have already applied to this job", 409);
  }

  // Check if resume was uploaded
  if (!req.file) {
    throw new AppError("Resume file is required", 400);
  }

  const application = await Application.create({
    jobId,
    candidateId: req.user.id,
    resumeUrl: req.file.path,
    status: "pending",
  });

  // Increment applicants count
  job.applicantsCount += 1;
  await job.save();

  res.status(201).json({
    message: "Application submitted successfully",
    application,
  });
};

export const getCandidateApplications = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  if (!req.user) {
    throw new AppError("Authentication required", 401);
  }

  const applications = await Application.find({
    candidateId: req.user.id,
  }).sort({ appliedAt: -1 });

  // Populate job details
  const applicationsWithJobs = await Promise.all(
    applications.map(async (app) => {
      const job = await Job.findById(app.jobId);
      return {
        ...app.toJSON(),
        job: job
          ? {
              id: job._id,
              title: job.title,
              department: job.department,
              type: job.type,
              location: job.location,
            }
          : null,
      };
    })
  );

  res.json({ applications: applicationsWithJobs, count: applications.length });
};

export const getJobApplications = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  if (!req.user) {
    throw new AppError("Authentication required", 401);
  }

  const { jobId } = req.params;

  // Verify job belongs to recruiter
  const job = await Job.findById(jobId);
  if (!job) {
    throw new AppError("Job not found", 404);
  }
  if (job.recruiterId !== req.user.id) {
    throw new AppError("Not authorized to view these applications", 403);
  }

  const applications = await Application.find({ jobId }).sort({
    appliedAt: -1,
  });

  // Populate candidate details
  const applicationsWithCandidates = await Promise.all(
    applications.map(async (app) => {
      const candidate = await User.findById(app.candidateId);
      const appJson = app.toJSON(); // Use toJSON to get id field
      return {
        ...appJson,
        candidateName: candidate?.name || "Unknown",
        candidateEmail: candidate?.email || "",
        candidate: candidate
          ? {
              id: candidate._id,
              name: candidate.name,
              email: candidate.email,
              avatar: candidate.avatar,
            }
          : null,
      };
    })
  );

  res.json({
    applications: applicationsWithCandidates,
    count: applications.length,
  });
};

export const getApplicationById = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  if (!req.user) {
    throw new AppError("Authentication required", 401);
  }

  const { id } = req.params;
  if (!id || !mongoose.isValidObjectId(id)) {
    throw new AppError("Invalid application id", 400);
  }
  const application = await Application.findById(id);
  if (!application) {
    throw new AppError("Application not found", 404);
  }

  // Check authorization
  const job = await Job.findById(application.jobId);
  const isRecruiter =
    req.user.role === "recruiter" && job?.recruiterId === req.user.id;
  const isCandidate =
    req.user.role === "candidate" && application.candidateId === req.user.id;

  if (!isRecruiter && !isCandidate) {
    throw new AppError("Not authorized to view this application", 403);
  }

  // Populate related data
  const candidate = await User.findById(application.candidateId);
  const jobData = await Job.findById(application.jobId);

  res.json({
    application: {
      ...application.toJSON(),
      candidate: candidate
        ? {
            id: candidate._id,
            name: candidate.name,
            email: candidate.email,
            avatar: candidate.avatar,
          }
        : null,
      job: jobData
        ? {
            id: jobData._id,
            title: jobData.title,
            department: jobData.department,
          }
        : null,
    },
  });
};

export const uploadInterviewVideo = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  if (!req.user) {
    throw new AppError("Authentication required", 401);
  }

  const { id } = req.params;
  if (!id || !mongoose.isValidObjectId(id)) {
    throw new AppError("Invalid application id", 400);
  }
  const application = await Application.findById(id);
  if (!application) {
    throw new AppError("Application not found", 404);
  }

  if (application.candidateId !== req.user.id) {
    throw new AppError(
      "Not authorized to upload video for this application",
      403
    );
  }

  if (!req.file) {
    throw new AppError("Video file is required", 400);
  }

  // Delete old video if exists
  if (application.videoPublicId) {
    await cloudinary.uploader.destroy(application.videoPublicId, {
      resource_type: "video",
    });
  }

  application.videoUrl = req.file.path;
  application.videoPublicId = req.file.filename;
  application.status = "interviewing";
  await application.save();

  res.json({
    message: "Interview video uploaded successfully",
    videoUrl: application.videoUrl,
  });
};

export const submitInterviewResult = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  if (!req.user) {
    throw new AppError("Authentication required", 401);
  }

  const { id } = req.params;
  if (!id || !mongoose.isValidObjectId(id)) {
    throw new AppError("Invalid application id", 400);
  }
  const application = await Application.findById(id);
  if (!application) {
    throw new AppError("Application not found", 404);
  }

  if (application.candidateId !== req.user.id) {
    throw new AppError(
      "Not authorized to submit results for this application",
      403
    );
  }

  const { interviewResult } = req.body;

  application.interviewResult = interviewResult;
  application.status = "completed";
  await application.save();

  res.json({
    message: "Interview result submitted successfully",
    application,
  });
};

export const updateApplicationStatus = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  if (!req.user) {
    throw new AppError("Authentication required", 401);
  }

  const application = await Application.findById(req.params.id);
  if (!application) {
    throw new AppError("Application not found", 404);
  }

  // Verify recruiter owns the job
  const job = await Job.findById(application.jobId);
  if (!job || job.recruiterId !== req.user.id) {
    throw new AppError("Not authorized to update this application", 403);
  }

  const { status } = req.body;
  application.status = status;
  await application.save();

  res.json({
    message: "Application status updated successfully",
    application,
  });
};

export const deleteApplication = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  if (!req.user) {
    throw new AppError("Authentication required", 401);
  }
  const { id } = req.params;
  if (!id || !mongoose.isValidObjectId(id)) {
    throw new AppError("Invalid application id", 400);
  }
  const application = await Application.findById(id);
  if (!application) {
    throw new AppError("Application not found", 404);
  }

  if (application.candidateId !== req.user.id) {
    throw new AppError("Not authorized to delete this application", 403);
  }

  // Delete video from Cloudinary if exists
  if (application.videoPublicId) {
    await cloudinary.uploader.destroy(application.videoPublicId, {
      resource_type: "video",
    });
  }

  // Decrement job applicants count
  const job = await Job.findById(application.jobId);
  if (job && job.applicantsCount > 0) {
    job.applicantsCount -= 1;
    await job.save();
  }

  await Application.findByIdAndDelete(id);

  res.json({ message: "Application deleted successfully" });
};
