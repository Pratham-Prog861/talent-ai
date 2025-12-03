export type UserRole = 'recruiter' | 'candidate';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatar?: string;
}

export interface Job {
  id: string;
  title: string;
  department: string;
  type: 'Full-time' | 'Part-time' | 'Contract' | 'Remote';
  location: string;
  description: string;
  requirements: string[];
  salaryRange: string;
  postedAt: string;
  status: 'active' | 'closed';
  applicantsCount: number;
}

export interface InterviewResult {
  score: number; // 0-100
  strengths: string[];
  weaknesses: string[];
  suggestions: string[];
  technicalScore: number;
  communicationScore: number;
  cultureFitScore: number;
  transcriptSummary: string;
}

export interface Application {
  id: string;
  jobId: string;
  candidateId: string;
  candidateName: string;
  candidateEmail: string;
  appliedAt: string;
  status: 'pending' | 'interviewing' | 'completed' | 'rejected' | 'hired';
  resumeUrl: string;
  videoUrl?: string; // Mock URL for the recorded video
  interviewResult?: InterviewResult;
}

export interface Question {
  id: string;
  text: string;
  type: 'technical' | 'behavioral' | 'general';
  timeLimit: number; // seconds
}