import { Request } from "express";
import { Document } from "mongoose";

export type UserRole = "recruiter" | "candidate";

export interface IUser extends Document {
  name: string;
  email: string;
  password: string;
  role: UserRole;
  avatar?: string;
  isEmailVerified: boolean;
  refreshTokens: string[];
  createdAt: Date;
  updatedAt: Date;
  comparePassword(candidatePassword: string): Promise<boolean>;
}

export interface IJob extends Document {
  title: string;
  department: string;
  type: "Full-time" | "Part-time" | "Contract" | "Remote";
  location: string;
  description: string;
  requirements: string[];
  salaryRange: string;
  status: "active" | "closed";
  recruiterId: string;
  applicantsCount: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface IInterviewResult {
  score: number;
  strengths: string[];
  weaknesses: string[];
  suggestions: string[];
  technicalScore: number;
  communicationScore: number;
  cultureFitScore: number;
  transcriptSummary: string;
}

export interface IApplication extends Document {
  jobId: string;
  candidateId: string;
  status: "pending" | "interviewing" | "completed" | "rejected" | "hired";
  resumeUrl: string;
  videoUrl?: string;
  videoPublicId?: string;
  interviewResult?: IInterviewResult;
  appliedAt: Date;
  updatedAt: Date;
}

export interface AuthRequest extends Request {
  user?: {
    id: string;
    email: string;
    role: UserRole;
  };
}

export interface TokenPayload {
  id: string;
  email: string;
  role: UserRole;
}
