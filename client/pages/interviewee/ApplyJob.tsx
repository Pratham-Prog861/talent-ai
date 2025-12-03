import React, { useState, useRef, useEffect } from 'react';
import { useNavigate, useParams, useLocation } from 'react-router-dom';
import { Upload, ArrowLeft, FileText, CheckCircle, Briefcase } from 'lucide-react';
import { Card, CardContent, Button } from '../../components/ui/Components';
import { useApplyToJob } from '../../hooks/useQueries';
import { api } from '../../services/api';
import { Job } from '../../types';

export const ApplyJob: React.FC = () => {
  const { jobId } = useParams<{ jobId: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [job, setJob] = useState<Job | null>((location.state as any)?.job || null);
  const [resumeFile, setResumeFile] = useState<File | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(!job);
  
  const applyMutation = useApplyToJob();

  useEffect(() => {
    // If job not in location state, fetch from API
    console.log('ApplyJob mounted - jobId:', jobId, 'job from state:', job);
    if (!job && jobId) {
      const fetchJob = async () => {
        try {
          setIsLoading(true);
          console.log('Fetching job from API:', jobId);
          const response = await api.getJobById(jobId);
          console.log('Job fetched:', response.job);
          setJob(response.job);
        } catch (error) {
          console.error('Failed to fetch job:', error);
        } finally {
          setIsLoading(false);
        }
      };
      fetchJob();
    } else if (job) {
      console.log('Job loaded from location state:', job);
      setIsLoading(false);
    }
  }, [job, jobId]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-slate-600">Loading job details...</p>
        </div>
      </div>
    );
  }

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSubmitError(null);
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      // Validate file size (5MB max)
      if (file.size > 5 * 1024 * 1024) {
        setSubmitError('File size must be less than 5MB');
        return;
      }
      setResumeFile(file);
    }
  };

  const handleSubmit = async () => {
    if (!jobId || !resumeFile) return;

    setSubmitError(null);
    try {
      const result = await applyMutation.mutateAsync({ jobId, resumeFile });
      // Navigate to interview page with the application ID
      const applicationId = result?.application?.id;
      if (applicationId) {
        navigate(`/interview/${applicationId}`);
      } else {
        navigate('/dashboard/my-applications');
      }
    } catch (error: any) {
      console.error('Failed to apply:', error);
      setSubmitError(error?.message || 'Failed to submit application. Please try again.');
    }
  };

  if (!job) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
        <Card className="p-6 max-w-md">
          <div className="text-center">
            <p className="text-slate-600">Job not found</p>
            <Button onClick={() => navigate('/dashboard/available-jobs')} className="mt-4">
              Back to Jobs
            </Button>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 p-6">
      <div className="max-w-2xl mx-auto">
        <Button
          variant="ghost"
          onClick={() => navigate('/dashboard/available-jobs')}
          className="mb-6"
          icon={ArrowLeft}
        >
          Back to Jobs
        </Button>

        <Card>
          <CardContent className="p-8">
            <div className="text-center mb-8">
              <div className="w-16 h-16 bg-indigo-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Briefcase className="w-8 h-8 text-indigo-600" />
              </div>
              <h1 className="text-2xl font-bold text-slate-900 mb-2">
                Apply for {job.title}
              </h1>
              <p className="text-slate-600">
                {job.department} • {job.location}
              </p>
            </div>

            <div className="space-y-6">
              {/* Job Details */}
              <div className="border-b border-slate-200 pb-6">
                <h3 className="font-semibold text-slate-900 mb-3">About the Role</h3>
                <p className="text-slate-600 text-sm mb-4">{job.description || 'No description available'}</p>
                
                <div className="space-y-2">
                  <div className="flex items-center text-sm">
                    <span className="font-medium text-slate-700 w-32">Job Type:</span>
                    <span className="text-slate-600">{job.type}</span>
                  </div>
                  <div className="flex items-center text-sm">
                    <span className="font-medium text-slate-700 w-32">Salary Range:</span>
                    <span className="text-slate-600">{job.salaryRange}</span>
                  </div>
                </div>
              </div>

              {/* Resume Upload */}
              <div>
                <h3 className="font-semibold text-slate-900 mb-4">Upload Your Resume</h3>
                
                <div className="border-2 border-dashed border-slate-300 rounded-lg p-8 text-center bg-slate-50 hover:bg-slate-100 transition-colors">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".pdf,.doc,.docx"
                    onChange={handleFileSelect}
                    className="hidden"
                  />
                  
                  {resumeFile ? (
                    <div className="space-y-3">
                      <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto">
                        <CheckCircle className="w-6 h-6 text-green-600" />
                      </div>
                      <div>
                        <p className="text-sm font-medium text-slate-900">
                          {resumeFile.name}
                        </p>
                        <p className="text-xs text-slate-500 mt-1">
                          {(resumeFile.size / 1024).toFixed(2)} KB
                        </p>
                      </div>
                      <Button
                        variant="outline"
                        onClick={() => fileInputRef.current?.click()}
                        size="sm"
                      >
                        Change File
                      </Button>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      <div className="w-12 h-12 bg-slate-200 rounded-full flex items-center justify-center mx-auto">
                        <Upload className="w-6 h-6 text-slate-400" />
                      </div>
                      <div>
                        <p className="text-sm font-medium text-slate-900 mb-1">
                          Click to upload your resume
                        </p>
                        <p className="text-xs text-slate-500">
                          PDF, DOC, or DOCX (max 5MB)
                        </p>
                      </div>
                      <Button
                        variant="outline"
                        onClick={() => fileInputRef.current?.click()}
                      >
                        Select File
                      </Button>
                    </div>
                  )}
                </div>
              </div>

              {/* Error Message */}
              {submitError && (
                <div className="p-4 bg-rose-50 border border-rose-200 rounded-lg">
                  <p className="text-sm text-rose-600">{submitError}</p>
                </div>
              )}

              {/* Next Steps Info */}
              <div className="bg-indigo-50 border border-indigo-200 rounded-lg p-4">
                <h4 className="font-semibold text-indigo-900 text-sm mb-2">
                  What happens next?
                </h4>
                <ol className="text-sm text-indigo-700 space-y-1 list-decimal list-inside">
                  <li>Submit your application with your resume</li>
                  <li>Start the AI-powered video interview</li>
                  <li>Answer questions about your experience</li>
                  <li>Get instant feedback and results</li>
                </ol>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-3 pt-4">
                <Button
                  onClick={handleSubmit}
                  className="flex-1"
                  disabled={!resumeFile || applyMutation.isPending}
                  isLoading={applyMutation.isPending}
                >
                  Submit & Start Interview
                </Button>
                <Button
                  variant="secondary"
                  onClick={() => navigate('/dashboard/available-jobs')}
                  className="flex-1"
                  disabled={applyMutation.isPending}
                >
                  Cancel
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
