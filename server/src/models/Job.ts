import mongoose, { Schema } from "mongoose";
import { IJob } from "../types";

const jobSchema = new Schema<IJob>(
  {
    title: {
      type: String,
      required: [true, "Job title is required"],
      trim: true,
      maxlength: [100, "Title cannot exceed 100 characters"],
    },
    department: {
      type: String,
      required: [true, "Department is required"],
      trim: true,
    },
    type: {
      type: String,
      enum: ["Full-time", "Part-time", "Contract", "Remote"],
      required: [true, "Job type is required"],
    },
    location: {
      type: String,
      required: [true, "Location is required"],
      trim: true,
    },
    description: {
      type: String,
      required: [true, "Description is required"],
      maxlength: [2000, "Description cannot exceed 2000 characters"],
    },
    requirements: {
      type: [String],
      default: [],
      validate: {
        validator: function (arr: string[]) {
          return arr.length <= 20;
        },
        message: "Cannot have more than 20 requirements",
      },
    },
    salaryRange: {
      type: String,
      required: [true, "Salary range is required"],
    },
    status: {
      type: String,
      enum: ["active", "closed"],
      default: "active",
    },
    recruiterId: {
      type: String,
      required: [true, "Recruiter ID is required"],
      index: true,
    },
    applicantsCount: {
      type: Number,
      default: 0,
      min: 0,
    },
  },
  {
    timestamps: true,
  }
);

// Index for efficient queries
jobSchema.index({ status: 1, createdAt: -1 });
jobSchema.index({ recruiterId: 1, status: 1 });

// Transform _id to id for frontend
jobSchema.set("toJSON", {
  virtuals: true,
  transform: (_doc, ret) => {
    ret.id = ret._id.toString();
    delete (ret as any)._id;
    delete (ret as any).__v;
    return ret;
  },
});

export const Job = mongoose.model<IJob>("Job", jobSchema);
