import { Response } from "express";
import { Job } from "../models/Job";
import { Application } from "../models/Application";
import { AuthRequest } from "../types";
import { AppError } from "../middleware/errorHandler";

export const createJob = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  if (!req.user) {
    throw new AppError("Authentication required", 401);
  }

  const jobData = {
    ...req.body,
    recruiterId: req.user.id,
  };

  const job = await Job.create(jobData);

  res.status(201).json({
    message: "Job created successfully",
    job,
  });
};

export const getAllJobs = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  const { status, type, search } = req.query;

  const filter: any = {};

  if (status) filter.status = status;
  if (type) filter.type = type;
  if (search) {
    filter.$or = [
      { title: { $regex: search, $options: "i" } },
      { department: { $regex: search, $options: "i" } },
      { location: { $regex: search, $options: "i" } },
    ];
  }

  const jobs = await Job.find(filter).sort({ createdAt: -1 });

  res.json({ jobs, count: jobs.length });
};

export const getJobById = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  const { id } = req.params;

  // Validate ObjectId
  if (
    !id ||
    id === "undefined" ||
    id === "null" ||
    !id.match(/^[0-9a-fA-F]{24}$/)
  ) {
    throw new AppError("Invalid job ID", 400);
  }

  const job = await Job.findById(id);

  if (!job) {
    throw new AppError("Job not found", 404);
  }

  res.json({ job });
};

export const getRecruiterJobs = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  if (!req.user) {
    throw new AppError("Authentication required", 401);
  }

  const jobs = await Job.find({ recruiterId: req.user.id }).sort({
    createdAt: -1,
  });

  res.json({ jobs, count: jobs.length });
};

export const updateJob = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  if (!req.user) {
    throw new AppError("Authentication required", 401);
  }

  const job = await Job.findById(req.params.id);

  if (!job) {
    throw new AppError("Job not found", 404);
  }

  if (job.recruiterId !== req.user.id) {
    throw new AppError("Not authorized to update this job", 403);
  }

  Object.assign(job, req.body);
  await job.save();

  res.json({
    message: "Job updated successfully",
    job,
  });
};

export const deleteJob = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  if (!req.user) {
    throw new AppError("Authentication required", 401);
  }

  const job = await Job.findById(req.params.id);

  if (!job) {
    throw new AppError("Job not found", 404);
  }

  if (job.recruiterId !== req.user.id) {
    throw new AppError("Not authorized to delete this job", 403);
  }

  // Delete associated applications
  await Application.deleteMany({ jobId: job._id.toString() });
  await Job.findByIdAndDelete(req.params.id);

  res.json({ message: "Job deleted successfully" });
};

export const getJobStats = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  if (!req.user) {
    throw new AppError("Authentication required", 401);
  }

  const totalJobs = await Job.countDocuments({ recruiterId: req.user.id });
  const activeJobs = await Job.countDocuments({
    recruiterId: req.user.id,
    status: "active",
  });
  const closedJobs = await Job.countDocuments({
    recruiterId: req.user.id,
    status: "closed",
  });

  const totalApplications = await Application.countDocuments({
    jobId: {
      $in: await Job.find({ recruiterId: req.user.id }).distinct("_id"),
    },
  });

  res.json({
    stats: {
      totalJobs,
      activeJobs,
      closedJobs,
      totalApplications,
    },
  });
};
