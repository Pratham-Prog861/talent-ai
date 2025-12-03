import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "../services/api";
import { Job, Application } from "../types";

// Query Keys
export const queryKeys = {
  jobs: (status?: string) => ["jobs", { status }] as const,
  recruiterJobs: () => ["jobs", "recruiter"] as const,
  applications: () => ["applications"] as const,
  application: (id: string) => ["applications", id] as const,
};

// Jobs Queries
export function useJobs(status: string = "active") {
  return useQuery({
    queryKey: queryKeys.jobs(status),
    queryFn: () => api.getAllJobs({ status }),
    staleTime: 30 * 1000, // Consider data fresh for 30 seconds
    gcTime: 5 * 60 * 1000, // Keep in cache for 5 minutes
    select: (data) => data.jobs as Job[],
    retry: 1,
  });
}

export function useRecruiterJobs() {
  return useQuery({
    queryKey: queryKeys.recruiterJobs(),
    queryFn: () => api.getRecruiterJobs(),
    staleTime: 30 * 1000,
    gcTime: 5 * 60 * 1000,
    select: (data) => data.jobs as Job[],
  });
}

// Applications Queries
export function useApplications() {
  return useQuery({
    queryKey: queryKeys.applications(),
    queryFn: () => api.getCandidateApplications(),
    staleTime: 30 * 1000,
    gcTime: 5 * 60 * 1000,
    select: (data) => data.applications as Application[],
    retry: 1,
  });
}

// Mutations
export function useApplyToJob() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ jobId, resumeFile }: { jobId: string; resumeFile: File }) =>
      api.applyToJob(jobId, resumeFile),
    onSuccess: () => {
      // Invalidate and refetch
      queryClient.invalidateQueries({ queryKey: queryKeys.applications() });
      queryClient.invalidateQueries({ queryKey: queryKeys.jobs() });
    },
  });
}

export function useCreateJob() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (jobData: any) => api.createJob(jobData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.recruiterJobs() });
    },
  });
}

export function useDeleteJob() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => api.deleteJob(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.recruiterJobs() });
    },
  });
}

export function useUpdateApplicationStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, status }: { id: string; status: string }) =>
      api.updateApplicationStatus(id, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.applications() });
    },
  });
}

export function useSubmitInterview() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ appId, result }: { appId: string; result: any }) =>
      api.submitInterviewResult(appId, result),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.applications() });
    },
  });
}
