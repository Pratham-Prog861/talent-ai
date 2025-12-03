import React from "react";
import { useNavigate } from "react-router-dom";
import { MapPin, DollarSign, Clock } from "lucide-react";
import {
  Card,
  CardContent,
  Button,
  Badge,
} from "../../components/ui/Components";
import { useAppStore } from "../../store";
import { useJobs, useApplications } from "../../hooks/useQueries";

export const JobMarket: React.FC = () => {
  const user = useAppStore((state) => state.user);
  const navigate = useNavigate();
  
  // Use react-query hooks for data fetching
  const { data: jobs = [], isLoading: jobsLoading, error: jobsError } = useJobs('active');
  const { data: applications = [], isLoading: appsLoading, error: appsError } = useApplications();

  const handleApplyClick = (jobId: string) => {
    console.log('Apply button clicked for job:', jobId);
    console.log('All jobs:', jobs);
    console.log('Looking for job with id:', jobId);
    const job = jobs.find(j => j.id === jobId);
    console.log('Found job:', job);
    if (!job) {
      console.error('Job not found in jobs array!');
      alert('Error: Job not found. Please refresh the page and try again.');
      return;
    }
    navigate(`/apply/${jobId}`, { state: { job } });
  };

  const hasApplied = (jobId: string) =>
    applications.some((a) => a.jobId === jobId && a.candidateId === user?.id);

  const isLoading = jobsLoading || appsLoading;

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-slate-600">Loading jobs...</p>
        </div>
      </div>
    );
  }

  if (jobsError || appsError) {
    return (
      <div className="flex items-center justify-center py-12">
        <Card className="p-6 max-w-md">
          <div className="text-center">
            <p className="text-rose-600 font-medium mb-2">Error loading data</p>
            <p className="text-slate-600 text-sm">
              {(jobsError as Error)?.message || (appsError as Error)?.message || 'Please try refreshing the page'}
            </p>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-slate-900">
        Available Opportunities
      </h1>

      {jobs.length === 0 ? (
        <Card>
          <CardContent className="p-12 text-center">
            <p className="text-slate-500">
              No jobs available at the moment. Check back later!
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {jobs.map((job) => (
            <Card key={job.id} className="hover:shadow-md transition-shadow">
              <CardContent className="p-6">
                <div className="flex flex-col md:flex-row justify-between md:items-center gap-4">
                  <div>
                    <h3 className="text-lg font-bold text-slate-900">
                      {job.title}
                    </h3>
                    <p className="text-slate-500 mb-2">{job.department}</p>
                    <div className="flex flex-wrap gap-3 text-sm text-slate-600">
                      <span className="flex items-center">
                        <MapPin className="w-4 h-4 mr-1" /> {job.location}
                      </span>
                      <span className="flex items-center">
                        <DollarSign className="w-4 h-4 mr-1" />{" "}
                        {job.salaryRange}
                      </span>
                      <span className="flex items-center">
                        <Clock className="w-4 h-4 mr-1" /> {job.type}
                      </span>
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-2">
                    <Badge variant="neutral">{job.status}</Badge>
                    {hasApplied(job.id) ? (
                      <Button disabled variant="outline">
                        Applied
                      </Button>
                    ) : (
                      <Button onClick={() => handleApplyClick(job.id)}>
                        Apply Now
                      </Button>
                    )}
                  </div>
                </div>
                <div className="mt-4 pt-4 border-t border-slate-100">
                  <h4 className="text-sm font-semibold text-slate-700 mb-2">
                    Requirements:
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {job.requirements.map((req, i) => (
                      <span
                        key={`${job.id}-req-${i}`}
                        className="text-xs bg-slate-100 text-slate-600 px-2 py-1 rounded"
                      >
                        {req}
                      </span>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};
