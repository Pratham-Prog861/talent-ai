import mongoose, { Schema } from "mongoose";
import { IApplication } from "../types";

const interviewResultSchema = new Schema(
  {
    score: {
      type: Number,
      required: true,
      min: 0,
      max: 100,
    },
    strengths: [String],
    weaknesses: [String],
    suggestions: [String],
    technicalScore: {
      type: Number,
      min: 0,
      max: 100,
    },
    communicationScore: {
      type: Number,
      min: 0,
      max: 100,
    },
    cultureFitScore: {
      type: Number,
      min: 0,
      max: 100,
    },
    transcriptSummary: String,
  },
  { _id: false }
);

const applicationSchema = new Schema<IApplication>(
  {
    jobId: {
      type: String,
      required: [true, "Job ID is required"],
      index: true,
    },
    candidateId: {
      type: String,
      required: [true, "Candidate ID is required"],
      index: true,
    },
    status: {
      type: String,
      enum: ["pending", "interviewing", "completed", "rejected", "hired"],
      default: "pending",
    },
    resumeUrl: {
      type: String,
      required: [true, "Resume URL is required"],
    },
    videoUrl: {
      type: String,
    },
    videoPublicId: {
      type: String,
    },
    interviewResult: {
      type: interviewResultSchema,
    },
    appliedAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

// Compound indexes for efficient queries
applicationSchema.index({ jobId: 1, candidateId: 1 }, { unique: true });
applicationSchema.index({ candidateId: 1, status: 1 });
applicationSchema.index({ jobId: 1, status: 1 });

// Transform _id to id for frontend
applicationSchema.set("toJSON", {
  virtuals: true,
  transform: (_doc, ret) => {
    ret.id = ret._id.toString();
    delete (ret as any)._id;
    delete (ret as any).__v;
    return ret;
  },
});

export const Application = mongoose.model<IApplication>(
  "Application",
  applicationSchema
);
