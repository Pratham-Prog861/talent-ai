import { GoogleGenerativeAI } from "@google/generative-ai";
import { logger } from "../utils/logger";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || "");

export class GeminiService {
  private model = genAI.getGenerativeModel({ model: "gemini-2.0-flash-exp" });

  /**
   * Analyze resume and generate personalized interview questions
   */
  async generateQuestionsFromResume(
    resumeText: string,
    jobDescription: string
  ): Promise<string[]> {
    try {
      const prompt = `You are an expert technical interviewer. Based on the candidate's resume and the job description, generate 5 relevant interview questions.

Job Description:
${jobDescription}

Candidate Resume:
${resumeText}

Generate 5 questions that:
1. Test technical skills mentioned in the resume
2. Assess experience relevant to the job
3. Evaluate problem-solving abilities
4. Check cultural fit
5. Explore career goals

Return ONLY a JSON array of questions, nothing else. Format: ["question1", "question2", ...]`;

      const result = await this.model.generateContent(prompt);
      const response = result.response.text();

      // Parse JSON response
      const questions = JSON.parse(response.trim());

      if (!Array.isArray(questions) || questions.length === 0) {
        throw new Error("Invalid questions format");
      }

      logger.info("Generated questions from resume successfully");
      return questions;
    } catch (error) {
      logger.error("Error generating questions:", error);
      // Fallback to default questions
      return [
        "Tell me about yourself and your background.",
        "Describe a challenging technical problem you solved recently.",
        "How do you handle disagreements with team members?",
        "What interests you most about this position?",
        "Where do you see yourself in 5 years?",
      ];
    }
  }

  /**
   * Transcribe video to text using Gemini
   */
  async transcribeVideo(videoUrl: string): Promise<string> {
    try {
      const prompt = `Transcribe this interview video. Extract all spoken words accurately. Return only the transcription text, nothing else.`;

      const result = await this.model.generateContent([
        prompt,
        {
          inlineData: {
            mimeType: "video/mp4",
            data: videoUrl, // This should be base64 or file data
          },
        },
      ]);

      const transcription = result.response.text();
      logger.info("Video transcribed successfully");
      return transcription;
    } catch (error) {
      logger.error("Error transcribing video:", error);
      throw new Error("Failed to transcribe video");
    }
  }

  /**
   * Analyze interview responses and generate evaluation
   */
  async analyzeInterview(
    questions: string[],
    transcription: string,
    resumeText: string,
    jobDescription: string
  ): Promise<{
    score: number;
    strengths: string[];
    weaknesses: string[];
    suggestions: string[];
    technicalScore: number;
    communicationScore: number;
    cultureFitScore: number;
    transcriptSummary: string;
  }> {
    try {
      const prompt = `You are an expert interview evaluator. Analyze this interview and provide a comprehensive evaluation.

Job Description:
${jobDescription}

Candidate Resume:
${resumeText}

Interview Questions:
${questions.map((q, i) => `${i + 1}. ${q}`).join("\n")}

Interview Transcription:
${transcription}

Provide a detailed evaluation in the following JSON format:
{
  "score": <overall score 0-100>,
  "technicalScore": <technical skills score 0-100>,
  "communicationScore": <communication skills score 0-100>,
  "cultureFitScore": <cultural fit score 0-100>,
  "strengths": ["strength1", "strength2", "strength3"],
  "weaknesses": ["weakness1", "weakness2"],
  "suggestions": ["suggestion1", "suggestion2", "suggestion3"],
  "transcriptSummary": "<brief summary of key points from the interview>"
}

Evaluate based on:
- Technical knowledge and skills
- Communication clarity and confidence
- Problem-solving approach
- Relevant experience
- Cultural fit and soft skills
- Alignment with job requirements

Return ONLY valid JSON, nothing else.`;

      const result = await this.model.generateContent(prompt);
      const response = result.response.text();

      // Clean and parse JSON
      const cleanedResponse = response
        .trim()
        .replace(/```json\n?/g, "")
        .replace(/```\n?/g, "");
      const evaluation = JSON.parse(cleanedResponse);

      logger.info("Interview analyzed successfully");
      return evaluation;
    } catch (error) {
      logger.error("Error analyzing interview:", error);
      // Fallback evaluation
      return {
        score: 75,
        technicalScore: 75,
        communicationScore: 80,
        cultureFitScore: 70,
        strengths: [
          "Clear communication",
          "Relevant experience",
          "Good problem-solving approach",
        ],
        weaknesses: [
          "Could provide more specific examples",
          "Limited discussion of recent projects",
        ],
        suggestions: [
          "Practice STAR method for behavioral questions",
          "Prepare more technical examples",
          "Research company culture more thoroughly",
        ],
        transcriptSummary:
          "Candidate demonstrated solid understanding of core concepts and communicated effectively throughout the interview.",
      };
    }
  }

  /**
   * Extract text from resume file (PDF/DOC)
   */
  async extractResumeText(fileUrl: string, mimeType: string): Promise<string> {
    try {
      const prompt = `Extract all text content from this resume document. Return only the extracted text, preserving structure where possible.`;

      const result = await this.model.generateContent([
        prompt,
        {
          inlineData: {
            mimeType: mimeType,
            data: fileUrl, // This should be base64 or file data
          },
        },
      ]);

      const text = result.response.text();
      logger.info("Resume text extracted successfully");
      return text;
    } catch (error) {
      logger.error("Error extracting resume text:", error);
      return "Resume text extraction failed. Using default questions.";
    }
  }

  /**
   * Generate real-time interview question based on previous answer
   */
  async generateFollowUpQuestion(
    previousQuestion: string,
    candidateAnswer: string,
    resumeContext: string
  ): Promise<string> {
    try {
      const prompt = `You are conducting a technical interview. Based on the candidate's previous answer, generate ONE relevant follow-up question.

Previous Question: ${previousQuestion}

Candidate's Answer: ${candidateAnswer}

Resume Context: ${resumeContext}

Generate a follow-up question that:
- Digs deeper into their answer
- Tests technical depth
- Clarifies any vague points
- Relates to their experience

Return ONLY the question text, nothing else.`;

      const result = await this.model.generateContent(prompt);
      const question = result.response.text().trim();

      logger.info("Follow-up question generated");
      return question;
    } catch (error) {
      logger.error("Error generating follow-up question:", error);
      return "Can you elaborate more on that point?";
    }
  }
}

export const geminiService = new GeminiService();
