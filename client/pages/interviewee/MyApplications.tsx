import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Video, FileText, ChevronRight, PartyPopper } from 'lucide-react';
import { Card, CardContent, Button, Badge } from '../../components/ui/Components';
import { useAppStore } from '../../store';
import { useApplications, useJobs } from '../../hooks/useQueries';
import confetti from 'canvas-confetti';

export const MyApplications: React.FC = () => {
  const user = useAppStore((state) => state.user);
  const navigate = useNavigate();
  const [showHiredModal, setShowHiredModal] = React.useState(false);
  const [hiredJob, setHiredJob] = React.useState<any>(null);
  
  // Use react-query hooks for data fetching
  const { data: applications = [], isLoading: appsLoading } = useApplications();
  const { data: jobs = [], isLoading: jobsLoading } = useJobs('active');
  
  const isLoading = appsLoading || jobsLoading;

  // Filter applications for current user
  const myApps = applications.filter(app => app.candidateId === (user?.id || app.candidateId));

  // Check for newly hired applications and show celebration
  useEffect(() => {
    const hiredApp = myApps.find(app => app.status === 'hired' && !sessionStorage.getItem(`hired-${app.id}`));
    if (hiredApp) {
      const job = jobs.find(j => j.id === hiredApp.jobId);
      setHiredJob(job);
      setShowHiredModal(true);
      sessionStorage.setItem(`hired-${hiredApp.id}`, 'true');
      
      // Trigger confetti
      const duration = 3000;
      const animationEnd = Date.now() + duration;
      const colors = ['#10b981', '#3b82f6', '#f59e0b', '#ef4444', '#8b5cf6'];

      const frame = () => {
        confetti({
          particleCount: 5,
          angle: 60,
          spread: 55,
          origin: { x: 0 },
          colors: colors
        });
        confetti({
          particleCount: 5,
          angle: 120,
          spread: 55,
          origin: { x: 1 },
          colors: colors
        });

        if (Date.now() < animationEnd) {
          requestAnimationFrame(frame);
        }
      };
      frame();
    }
  }, [myApps, jobs]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-slate-600">Loading applications...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-slate-900">My Applications</h1>
      
      {/* Hired Celebration Modal */}
      {showHiredModal && hiredJob && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <Card className="max-w-md w-full animate-bounce-in">
            <CardContent className="p-8 text-center">
              <div className="w-20 h-20 bg-gradient-to-br from-emerald-400 to-emerald-600 rounded-full flex items-center justify-center mx-auto mb-4">
                <PartyPopper className="w-10 h-10 text-white" />
              </div>
              <h2 className="text-3xl font-bold text-slate-900 mb-2">🎉 Congratulations!</h2>
              <p className="text-lg text-slate-700 mb-4">
                You got the job at <span className="font-bold text-indigo-600">{hiredJob.title}</span>!
              </p>
              <p className="text-slate-600 mb-6">
                The recruiter will contact you soon with next steps. Check your email for details.
              </p>
              <Button onClick={() => setShowHiredModal(false)} className="w-full">
                Awesome! 🚀
              </Button>
            </CardContent>
          </Card>
        </div>
      )}
      
      {myApps.length === 0 ? (
        <Card className="p-12 text-center">
            <h3 className="text-lg font-medium text-slate-900">No applications yet</h3>
            <p className="text-slate-500 mb-6">Start applying to jobs to see them here.</p>
            <Button onClick={() => navigate('/dashboard/available-jobs')}>Browse Jobs</Button>
        </Card>
      ) : (
        <div className="space-y-4">
          {myApps.map(app => {
            const job = jobs.find(j => j.id === app.jobId);
            return (
              <Card key={app.id}>
                <CardContent className="p-6 flex flex-col md:flex-row items-center justify-between gap-4">
                  <div>
                    <h3 className="text-lg font-bold text-slate-900">{job?.title || 'Unknown Role'}</h3>
                    <p className="text-slate-500 text-sm">Applied on {app.appliedAt}</p>
                  </div>
                  
                  <div className="flex items-center gap-4">
                    <Badge variant={
                      app.status === 'completed' ? 'success' : 
                      app.status === 'hired' ? 'success' :
                      'warning'
                    }>
                      {app.status === 'hired' ? '🎉 Hired!' : app.status}
                    </Badge>
                    
                    {app.status === 'pending' && (
                      <Button onClick={() => navigate(`/interview/${app.id}`)} icon={Video}>
                        Start Interview
                      </Button>
                    )}
                    
                    {app.status === 'completed' && app.interviewResult && (
                       <Button variant="outline" onClick={() => navigate(`/dashboard/candidates/${app.id}`)} icon={FileText}>
                         View Results
                       </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
};