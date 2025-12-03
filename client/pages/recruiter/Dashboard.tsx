import React, { useState } from "react";
import { Users, Briefcase, CheckCircle, TrendingUp, Plus } from "lucide-react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Button,
} from "../../components/ui/Components";
import { useAppStore } from "../../store";
import { CreateJobModal } from "../../components/recruiter/CreateJobModal";
import { useRecruiterJobs } from "../../hooks/useQueries";

export const RecruiterDashboard: React.FC = () => {
  const user = useAppStore((state) => state.user);
  const applications = useAppStore((state) => state.applications);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  
  // Use react-query hook for data fetching
  const { data: jobs = [], isLoading } = useRecruiterJobs();

  React.useEffect(() => {
    const loadApplications = async () => {
      if (jobs.length === 0) return;
      
      const { api } = await import('../../services/api');
      const allApps = [];
      
      for (const job of jobs) {
        try {
          const response = await api.getJobApplications(job.id);
          allApps.push(...response.applications);
        } catch (error) {
          console.error(`Failed to load applications for job ${job.id}`);
        }
      }
      
      useAppStore.setState({ applications: allApps });
    };

    loadApplications();
  }, [jobs]);

  const stats = [
    {
      label: "Active Jobs",
      value: jobs.length,
      icon: Briefcase,
      color: "text-indigo-600",
      bg: "bg-indigo-100",
    },
    {
      label: "Total Candidates",
      value: applications.length,
      icon: Users,
      color: "text-violet-600",
      bg: "bg-violet-100",
    },
    {
      label: "Interviews Completed",
      value: applications.filter((a) => a.status === "completed").length,
      icon: CheckCircle,
      color: "text-emerald-600",
      bg: "bg-emerald-100",
    },
    {
      label: "Avg. Match Score",
      value: "78%",
      icon: TrendingUp,
      color: "text-amber-600",
      bg: "bg-amber-100",
    },
  ];

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-slate-600">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Dashboard</h1>
          <p className="text-slate-500">Welcome back, {user?.name}</p>
        </div>
        <Button
          onClick={() => setIsCreateModalOpen(true)}
          className="flex items-center gap-2"
        >
          <Plus className="w-5 h-5" />
          Post New Job
        </Button>
      </div>

      <CreateJobModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
      />

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat) => (
          <Card key={stat.label}>
            <CardContent className="flex items-center p-6">
              <div className={`${stat.bg} p-3 rounded-lg mr-4`}>
                <stat.icon className={`w-6 h-6 ${stat.color}`} />
              </div>
              <div>
                <p className="text-sm font-medium text-slate-500">
                  {stat.label}
                </p>
                <h3 className="text-2xl font-bold text-slate-900">
                  {stat.value}
                </h3>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Recent Applications</CardTitle>
          </CardHeader>
          <CardContent>
            {applications.length === 0 ? (
              <p className="text-slate-500 text-sm">No applications yet.</p>
            ) : (
              <div className="space-y-4">
                {applications.slice(0, 5).map((app) => (
                  <div
                    key={app.id}
                    className="flex items-center justify-between border-b border-slate-100 pb-4 last:border-0 last:pb-0"
                  >
                    <div className="flex items-center">
                      <div className="w-10 h-10 rounded-full bg-slate-200 flex items-center justify-center text-slate-600 font-bold">
                        {app.candidateName.charAt(0)}
                      </div>
                      <div className="ml-3">
                        <p className="text-sm font-medium text-slate-900">
                          {app.candidateName}
                        </p>
                        <p className="text-xs text-slate-500">
                          Applied for{" "}
                          {jobs.find((j) => j.id === app.jobId)?.title}
                        </p>
                      </div>
                    </div>
                    <span
                      className={`text-xs px-2 py-1 rounded-full capitalize ${
                        app.status === "completed"
                          ? "bg-emerald-100 text-emerald-700"
                          : "bg-amber-100 text-amber-700"
                      }`}
                    >
                      {app.status}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Recent Jobs</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {jobs.slice(0, 5).map((job) => (
                <div
                  key={job.id}
                  className="flex items-center justify-between border-b border-slate-100 pb-4 last:border-0 last:pb-0"
                >
                  <div>
                    <p className="text-sm font-medium text-slate-900">
                      {job.title}
                    </p>
                    <p className="text-xs text-slate-500">
                      {job.department} • {job.location}
                    </p>
                  </div>
                  <div className="text-right">
                    <span className="text-sm font-bold text-slate-900">
                      {job.applicantsCount}
                    </span>
                    <p className="text-xs text-slate-500">Applicants</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
