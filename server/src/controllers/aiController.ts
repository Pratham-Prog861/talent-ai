import { Response } from "express";
import { AuthRequest } from "../types";
import { Application } from "../models/Application";
import { Job } from "../models/Job";
import { AppError } from "../middleware/errorHandler";

export const generateInterviewQuestions = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  if (!req.user) {
    throw new AppError("Authentication required", 401);
  }

  const { applicationId } = req.params;

  if (!applicationId || applicationId === "undefined") {
    throw new AppError("Valid application ID is required", 400);
  }

  const application = await Application.findById(applicationId);
  if (!application) {
    throw new AppError("Application not found", 404);
  }

  if (application.candidateId !== req.user.id) {
    throw new AppError("Not authorized", 403);
  }

  const job = await Job.findById(application.jobId);

  // Generate personalized questions based on job and resume
  // In production, you would parse the resume PDF and use AI to generate questions
  // For now, we'll create smart questions based on job requirements
  const questions = [];

  // Opening question
  questions.push(
    `Tell me about yourself and why you're specifically interested in the ${
      job?.title || "position"
    } role at our company.`
  );

  // Technical/skill-based questions from job requirements
  if (job?.requirements && job.requirements.length > 0) {
    questions.push(
      `I see this role requires ${job.requirements[0]}. Can you walk me through a specific project where you used this skill and the impact it had?`
    );

    if (job.requirements.length > 1) {
      questions.push(
        `How would you rate your proficiency in ${job.requirements[1]}, and can you give an example of how you've applied it in a real-world scenario?`
      );
    }
  }

  // Behavioral question
  questions.push(
    `Describe a time when you faced a significant challenge in ${
      job?.department || "your work"
    }. How did you approach it, and what was the outcome?`
  );

  // Problem-solving question
  questions.push(
    "Tell me about a time when you had to learn a new technology or skill quickly. How did you approach the learning process?"
  );

  // Cultural fit question
  questions.push(
    "How do you handle feedback and criticism? Can you share an example of how you've used feedback to improve your work?"
  );

  // Future-oriented question
  questions.push(
    `Where do you see yourself in the next 3-5 years, and how does this ${
      job?.title || "position"
    } align with your career goals?`
  );

  // Ensure we have at least 5 questions
  while (questions.length < 5) {
    questions.push(
      "What motivates you in your professional life, and how do you stay productive?"
    );
  }

  res.json({ questions: questions.slice(0, 7) }); // Return up to 7 questions
};

export const analyzeInterviewVideo = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  if (!req.user) {
    throw new AppError("Authentication required", 401);
  }

  const { applicationId } = req.params;

  if (!applicationId || applicationId === "undefined") {
    throw new AppError("Valid application ID is required", 400);
  }

  const application = await Application.findById(applicationId);
  if (!application) {
    throw new AppError("Application not found", 404);
  }

  if (application.candidateId !== req.user.id) {
    throw new AppError("Not authorized", 403);
  }

  // Mock AI analysis - In production, integrate with actual AI service
  const mockAnalysis = {
    score: Math.floor(Math.random() * 20) + 75, // 75-95
    strengths: [
      "Clear communication",
      "Strong technical knowledge",
      "Good problem-solving approach",
      "Confident presentation",
    ],
    weaknesses: [
      "Could provide more specific examples",
      "Maintain better eye contact",
    ],
    suggestions: [
      "Practice the STAR method for behavioral questions",
      "Prepare more concrete examples from past experience",
      "Work on concise answers",
    ],
    technicalScore: Math.floor(Math.random() * 15) + 80,
    communicationScore: Math.floor(Math.random() * 15) + 80,
    cultureFitScore: Math.floor(Math.random() * 15) + 75,
    transcriptSummary:
      "Candidate demonstrated solid understanding of the role requirements and provided relevant experience examples.",
  };

  res.json({ analysis: mockAnalysis });
};
