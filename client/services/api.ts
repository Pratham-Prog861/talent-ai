const API_BASE_URL = process.env.VITE_API_URL || "http://localhost:5000/api";

interface ApiResponse<T = any> {
  data?: T;
  error?: string;
  message?: string;
}

class ApiService {
  private getAuthHeader(): HeadersInit {
    const token = localStorage.getItem("accessToken");
    return token ? { Authorization: `Bearer ${token}` } : {};
  }

  private async handleResponse<T>(response: Response): Promise<T> {
    // Handle rate limiting (429) and other non-JSON responses
    if (!response.ok && response.status === 429) {
      throw new Error("Too many requests. Please try again in a few minutes.");
    }

    const contentType = response.headers.get("content-type");
    const isJson = contentType && contentType.includes("application/json");

    if (!isJson) {
      const text = await response.text();
      throw new Error(text || "Request failed");
    }

    const data = await response.json();

    if (!response.ok) {
      // Handle token expiration
      if (response.status === 401 && data.error === "Token expired") {
        await this.refreshToken();
        throw new Error("TOKEN_EXPIRED");
      }
      throw new Error(data.error || "Request failed");
    }

    return data;
  }

  // Auth
  async register(
    name: string,
    email: string,
    password: string,
    role: "recruiter" | "candidate"
  ) {
    const response = await fetch(`${API_BASE_URL}/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email, password, role }),
    });
    const data = await this.handleResponse<any>(response);

    if (data.accessToken) {
      localStorage.setItem("accessToken", data.accessToken);
      localStorage.setItem("refreshToken", data.refreshToken);
    }

    return data;
  }

  async login(email: string, password: string) {
    const response = await fetch(`${API_BASE_URL}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    const data = await this.handleResponse<any>(response);

    if (data.accessToken) {
      localStorage.setItem("accessToken", data.accessToken);
      localStorage.setItem("refreshToken", data.refreshToken);
    }

    return data;
  }

  async refreshToken() {
    const refreshToken = localStorage.getItem("refreshToken");
    if (!refreshToken) throw new Error("No refresh token");

    const response = await fetch(`${API_BASE_URL}/auth/refresh`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refreshToken }),
    });
    const data = await this.handleResponse<any>(response);

    if (data.accessToken) {
      localStorage.setItem("accessToken", data.accessToken);
    }

    return data;
  }

  async logout() {
    const refreshToken = localStorage.getItem("refreshToken");
    try {
      await fetch(`${API_BASE_URL}/auth/logout`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...this.getAuthHeader(),
        },
        body: JSON.stringify({ refreshToken }),
      });
    } finally {
      localStorage.removeItem("accessToken");
      localStorage.removeItem("refreshToken");
    }
  }

  async getProfile() {
    const response = await fetch(`${API_BASE_URL}/auth/profile`, {
      headers: this.getAuthHeader(),
    });
    return this.handleResponse<any>(response);
  }

  // Jobs
  async getAllJobs(params?: {
    status?: string;
    type?: string;
    search?: string;
  }) {
    const queryString = params
      ? "?" + new URLSearchParams(params as any).toString()
      : "";
    const response = await fetch(`${API_BASE_URL}/jobs${queryString}`);
    return this.handleResponse<any>(response);
  }

  async getJobById(id: string) {
    const response = await fetch(`${API_BASE_URL}/jobs/${id}`);
    return this.handleResponse<any>(response);
  }

  async getRecruiterJobs() {
    const response = await fetch(`${API_BASE_URL}/jobs/recruiter/my-jobs`, {
      headers: this.getAuthHeader(),
    });
    return this.handleResponse<any>(response);
  }

  async getRecruiterStats() {
    const response = await fetch(`${API_BASE_URL}/jobs/recruiter/stats`, {
      headers: this.getAuthHeader(),
    });
    return this.handleResponse<any>(response);
  }

  async createJob(jobData: any) {
    const response = await fetch(`${API_BASE_URL}/jobs`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...this.getAuthHeader(),
      },
      body: JSON.stringify(jobData),
    });
    return this.handleResponse<any>(response);
  }

  async updateJob(id: string, jobData: any) {
    const response = await fetch(`${API_BASE_URL}/jobs/${id}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        ...this.getAuthHeader(),
      },
      body: JSON.stringify(jobData),
    });
    return this.handleResponse<any>(response);
  }

  async deleteJob(id: string) {
    const response = await fetch(`${API_BASE_URL}/jobs/${id}`, {
      method: "DELETE",
      headers: this.getAuthHeader(),
    });
    return this.handleResponse<any>(response);
  }

  // Applications
  async applyToJob(jobId: string, resumeFile: File) {
    const formData = new FormData();
    formData.append("jobId", jobId);
    formData.append("resume", resumeFile);

    const response = await fetch(`${API_BASE_URL}/applications`, {
      method: "POST",
      headers: this.getAuthHeader(),
      body: formData,
    });
    return this.handleResponse<any>(response);
  }

  async getCandidateApplications() {
    const response = await fetch(
      `${API_BASE_URL}/applications/my-applications`,
      {
        headers: this.getAuthHeader(),
      }
    );
    return this.handleResponse<any>(response);
  }

  async getJobApplications(jobId: string) {
    const response = await fetch(`${API_BASE_URL}/applications/job/${jobId}`, {
      headers: this.getAuthHeader(),
    });
    return this.handleResponse<any>(response);
  }

  async getApplicationById(id: string) {
    const response = await fetch(`${API_BASE_URL}/applications/${id}`, {
      headers: this.getAuthHeader(),
    });
    return this.handleResponse<any>(response);
  }

  async uploadInterviewVideo(applicationId: string, videoFile: File) {
    const formData = new FormData();
    formData.append("video", videoFile);

    const response = await fetch(
      `${API_BASE_URL}/applications/${applicationId}/upload-video`,
      {
        method: "POST",
        headers: this.getAuthHeader(),
        body: formData,
      }
    );
    return this.handleResponse<any>(response);
  }

  async submitInterviewResult(applicationId: string, interviewResult: any) {
    const response = await fetch(
      `${API_BASE_URL}/applications/${applicationId}/submit-result`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...this.getAuthHeader(),
        },
        body: JSON.stringify({ interviewResult }),
      }
    );
    return this.handleResponse<any>(response);
  }

  async updateApplicationStatus(id: string, status: string) {
    const response = await fetch(`${API_BASE_URL}/applications/${id}/status`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        ...this.getAuthHeader(),
      },
      body: JSON.stringify({ status }),
    });
    return this.handleResponse<any>(response);
  }

  async deleteApplication(id: string) {
    const response = await fetch(`${API_BASE_URL}/applications/${id}`, {
      method: "DELETE",
      headers: this.getAuthHeader(),
    });
    return this.handleResponse<any>(response);
  }

  // AI Services
  async generateInterviewQuestions(applicationId: string) {
    const response = await fetch(
      `${API_BASE_URL}/ai/questions/${applicationId}`,
      {
        headers: this.getAuthHeader(),
      }
    );
    return this.handleResponse<any>(response);
  }

  async analyzeInterviewVideo(applicationId: string, questions: string[]) {
    const response = await fetch(
      `${API_BASE_URL}/ai/analyze/${applicationId}`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...this.getAuthHeader(),
        },
        body: JSON.stringify({ questions }),
      }
    );
    return this.handleResponse<any>(response);
  }

  async generateFollowUpQuestion(
    applicationId: string,
    previousQuestion: string,
    candidateAnswer: string
  ) {
    const response = await fetch(`${API_BASE_URL}/ai/follow-up`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...this.getAuthHeader(),
      },
      body: JSON.stringify({
        applicationId,
        previousQuestion,
        candidateAnswer,
      }),
    });
    return this.handleResponse<any>(response);
  }

  async transcribeAudio(audioData: string) {
    const response = await fetch(`${API_BASE_URL}/ai/transcribe`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...this.getAuthHeader(),
      },
      body: JSON.stringify({ audioData }),
    });
    return this.handleResponse<any>(response);
  }
}

export const api = new ApiService();
