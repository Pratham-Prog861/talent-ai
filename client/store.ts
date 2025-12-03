import { create } from "zustand";
import { User, Job, Application } from "./types";
import { api } from "./services/api";

interface AppState {
  user: User | null;
  jobs: Job[];
  applications: Application[];
  isLoading: boolean;
  error: string | null;
  _loadingJobs: boolean;
  _loadingApplications: boolean;

  // Actions
  login: (email: string, password: string) => Promise<void>;
  register: (
    name: string,
    email: string,
    password: string,
    role: User["role"]
  ) => Promise<void>;
  logout: () => Promise<void>;
  loadProfile: () => Promise<void>;
  loadJobs: () => Promise<void>;
  loadRecruiterJobs: () => Promise<void>;
  addJob: (
    job: Omit<Job, "id" | "postedAt" | "applicantsCount">
  ) => Promise<void>;
  deleteJob: (id: string) => Promise<void>;
  loadApplications: () => Promise<void>;
  applyToJob: (jobId: string, resumeFile: File) => Promise<void>;
  submitInterview: (appId: string, result: any) => Promise<void>;
  updateApplicationStatus: (
    id: string,
    status: Application["status"]
  ) => Promise<void>;
  clearError: () => void;
}

export const useAppStore = create<AppState>((set, get) => ({
  user: null,
  jobs: [],
  applications: [],
  isLoading: false,
  error: null,
  _loadingJobs: false,
  _loadingApplications: false,

  clearError: () => set({ error: null }),

  login: async (email, password) => {
    set({ isLoading: true, error: null });
    try {
      const response = await api.login(email, password);
      set({ user: response.user, isLoading: false });
    } catch (error: any) {
      set({ error: error.message, isLoading: false });
      throw error;
    }
  },

  register: async (name, email, password, role) => {
    set({ isLoading: true, error: null });
    try {
      const response = await api.register(name, email, password, role);
      set({ user: response.user, isLoading: false });
    } catch (error: any) {
      set({ error: error.message, isLoading: false });
      throw error;
    }
  },

  logout: async () => {
    try {
      await api.logout();
    } finally {
      set({ user: null, jobs: [], applications: [] });
    }
  },

  loadProfile: async () => {
    set({ isLoading: true });
    try {
      const response = await api.getProfile();
      set({ user: response.user, isLoading: false });
    } catch (error: any) {
      // If token expired, try to refresh
      if (error.message === "TOKEN_EXPIRED") {
        try {
          await api.refreshToken();
          const response = await api.getProfile();
          set({ user: response.user, isLoading: false });
          return;
        } catch (refreshError) {
          console.error("Token refresh failed:", refreshError);
          // Only clear tokens if refresh failed
          localStorage.removeItem("accessToken");
          localStorage.removeItem("refreshToken");
          set({ user: null, isLoading: false });
          return;
        }
      }

      // Only clear auth on authentication errors, not network errors
      if (
        error.message.includes("Authentication") ||
        error.message.includes("Unauthorized")
      ) {
        localStorage.removeItem("accessToken");
        localStorage.removeItem("refreshToken");
        set({ user: null, isLoading: false });
      } else {
        // For other errors (like network), keep the user logged in
        console.error("Failed to load profile, but keeping session:", error);
        set({ isLoading: false });
      }
    }
  },

  loadJobs: async () => {
    const state = get();
    if (state._loadingJobs) return; // Prevent multiple simultaneous calls

    set({ _loadingJobs: true, isLoading: true, error: null });
    try {
      const response = await api.getAllJobs({ status: "active" });
      set({ jobs: response.jobs, isLoading: false, _loadingJobs: false });
    } catch (error: any) {
      set({ error: error.message, isLoading: false, _loadingJobs: false });
    }
  },

  loadRecruiterJobs: async () => {
    const state = get();
    if (state._loadingJobs) return; // Prevent multiple simultaneous calls

    set({ _loadingJobs: true, isLoading: true, error: null });
    try {
      const response = await api.getRecruiterJobs();
      set({ jobs: response.jobs, isLoading: false, _loadingJobs: false });
    } catch (error: any) {
      set({ error: error.message, isLoading: false, _loadingJobs: false });
    }
  },

  addJob: async (jobData) => {
    set({ isLoading: true, error: null });
    try {
      const response = await api.createJob(jobData);
      set((state) => ({
        jobs: [response.job, ...state.jobs],
        isLoading: false,
      }));
    } catch (error: any) {
      set({ error: error.message, isLoading: false });
      throw error;
    }
  },

  deleteJob: async (id) => {
    set({ isLoading: true, error: null });
    try {
      await api.deleteJob(id);
      set((state) => ({
        jobs: state.jobs.filter((j) => j.id !== id),
        isLoading: false,
      }));
    } catch (error: any) {
      set({ error: error.message, isLoading: false });
      throw error;
    }
  },

  loadApplications: async () => {
    const state = get();
    if (state._loadingApplications) return; // Prevent multiple simultaneous calls

    set({ _loadingApplications: true, isLoading: true, error: null });
    try {
      const response = await api.getCandidateApplications();
      set({
        applications: response.applications,
        isLoading: false,
        _loadingApplications: false,
      });
    } catch (error: any) {
      set({
        error: error.message,
        isLoading: false,
        _loadingApplications: false,
      });
    }
  },

  applyToJob: async (jobId, resumeFile) => {
    set({ isLoading: true, error: null });
    try {
      const response = await api.applyToJob(jobId, resumeFile);
      set((state) => ({
        applications: [...state.applications, response.application],
        jobs: state.jobs.map((j) =>
          j.id === jobId ? { ...j, applicantsCount: j.applicantsCount + 1 } : j
        ),
        isLoading: false,
      }));
    } catch (error: any) {
      set({ error: error.message, isLoading: false });
      throw error;
    }
  },

  submitInterview: async (appId, result) => {
    set({ isLoading: true, error: null });
    try {
      await api.submitInterviewResult(appId, result);
      set((state) => ({
        applications: state.applications.map((app) =>
          app.id === appId
            ? { ...app, status: "completed", interviewResult: result }
            : app
        ),
        isLoading: false,
      }));
    } catch (error: any) {
      set({ error: error.message, isLoading: false });
      throw error;
    }
  },

  updateApplicationStatus: async (id, status) => {
    set({ isLoading: true, error: null });
    try {
      await api.updateApplicationStatus(id, status);
      set((state) => ({
        applications: state.applications.map((app) =>
          app.id === id ? { ...app, status } : app
        ),
        isLoading: false,
      }));
    } catch (error: any) {
      set({ error: error.message, isLoading: false });
      throw error;
    }
  },
}));
