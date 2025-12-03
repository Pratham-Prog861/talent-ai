import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, FileText, Video, ThumbsUp, ThumbsDown, Lightbulb, PlayCircle } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, Button, Badge } from '../../components/ui/Components';
import { useAppStore } from '../../store';
import { AnalysisCharts } from '../../components/charts/AnalysisCharts';

export const CandidateDetails: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const applications = useAppStore((state) => state.applications);
  const jobs = useAppStore((state) => state.jobs);
  const updateApplicationStatus = useAppStore((state) => state.updateApplicationStatus);
  const [application, setApplication] = React.useState<any>(null);
  const [isLoading, setIsLoading] = React.useState(true);
  const [isHiring, setIsHiring] = React.useState(false);

  React.useEffect(() => {
    const loadApplication = async () => {
      if (!id) return;
      
      // First check store
      const appFromStore = applications.find(a => a.id === id);
      if (appFromStore) {
        setApplication(appFromStore);
        setIsLoading(false);
        return;
      }

      // If not in store, fetch from API
      try {
        const { api } = await import('../../services/api');
        const response = await api.getApplicationById(id);
        setApplication(response.application);
      } catch (error) {
        console.error('Failed to load application:', error);
      } finally {
        setIsLoading(false);
      }
    };

    loadApplication();
  }, [id, applications]);
  
  const app = application;
  const job = jobs.find(j => j.id === app?.jobId);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-slate-600">Loading application...</p>
        </div>
      </div>
    );
  }

  if (!app) return (
    <div className="text-center py-12">
      <h2 className="text-xl font-bold text-slate-900 mb-2">Application not found</h2>
      <p className="text-slate-500 mb-4">The application you're looking for doesn't exist or you don't have access to it.</p>
      <Button onClick={() => navigate('/dashboard/my-applications')}>Go to My Applications</Button>
    </div>
  );

  return (
    <div className="space-y-6 pb-10">
      <Button variant="ghost" onClick={() => navigate(-1)} className="mb-2">
        <ArrowLeft className="w-4 h-4 mr-2" /> Back to Candidates
      </Button>

      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
        <div className="flex items-center">
          <div className="w-16 h-16 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-700 text-xl font-bold mr-4">
            {(app.candidateName || app.candidate?.name || 'U').charAt(0)}
          </div>
          <div>
            <h1 className="text-2xl font-bold text-slate-900">{app.candidateName || app.candidate?.name || 'Unknown'}</h1>
            <p className="text-slate-500">{app.candidateEmail || app.candidate?.email || ''} • Applied for <span className="text-indigo-600 font-medium">{job?.title}</span></p>
          </div>
        </div>
        <div className="flex gap-3">
          <Button variant="outline" icon={FileText} onClick={() => window.open(app.resumeUrl, '_blank')}>Resume</Button>
          <Button 
            variant="primary" 
            disabled={isHiring || app.status === 'hired'}
            onClick={async () => {
              if (!id) return;
              setIsHiring(true);
              try {
                await updateApplicationStatus(id, 'hired');
                setApplication({ ...app, status: 'hired' });
                alert('Candidate hired successfully! They will be notified.');
              } catch (error) {
                console.error('Failed to hire candidate:', error);
                alert('Failed to hire candidate. Please try again.');
              } finally {
                setIsHiring(false);
              }
            }}
          >
            {app.status === 'hired' ? 'Hired' : isHiring ? 'Hiring...' : 'Hire Candidate'}
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: AI Analysis & Charts */}
        <div className="lg:col-span-2 space-y-6">
          {app.interviewResult ? (
            <>
              {/* Score Cards */}
              <div className="grid grid-cols-3 gap-4">
                <Card className="bg-gradient-to-br from-indigo-50 to-violet-50 border-indigo-100">
                  <CardContent className="p-4 text-center">
                    <p className="text-sm font-medium text-indigo-600 mb-1">Overall Score</p>
                    <p className="text-3xl font-bold text-indigo-700">{app.interviewResult.score}</p>
                  </CardContent>
                </Card>
                 <Card>
                  <CardContent className="p-4 text-center">
                    <p className="text-sm font-medium text-slate-500 mb-1">Technical</p>
                    <p className="text-3xl font-bold text-slate-700">{app.interviewResult.technicalScore}</p>
                  </CardContent>
                </Card>
                 <Card>
                  <CardContent className="p-4 text-center">
                    <p className="text-sm font-medium text-slate-500 mb-1">Communication</p>
                    <p className="text-3xl font-bold text-slate-700">{app.interviewResult.communicationScore}</p>
                  </CardContent>
                </Card>
              </div>

              {/* Charts */}
              <Card>
                <CardHeader>
                  <CardTitle>AI Performance Analysis</CardTitle>
                </CardHeader>
                <CardContent>
                  <AnalysisCharts result={app.interviewResult} />
                </CardContent>
              </Card>

              {/* Insights */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Card className="border-emerald-100 bg-emerald-50/50">
                  <CardHeader><CardTitle className="text-emerald-800 flex items-center"><ThumbsUp className="w-4 h-4 mr-2" /> Strong Points</CardTitle></CardHeader>
                  <CardContent>
                    <ul className="space-y-2">
                      {app.interviewResult.strengths.map((point, i) => (
                        <li key={i} className="flex items-start text-sm text-emerald-700">
                          <span className="mr-2">•</span> {point}
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>

                <Card className="border-rose-100 bg-rose-50/50">
                  <CardHeader><CardTitle className="text-rose-800 flex items-center"><ThumbsDown className="w-4 h-4 mr-2" /> Areas for Improvement</CardTitle></CardHeader>
                  <CardContent>
                    <ul className="space-y-2">
                      {app.interviewResult.weaknesses.map((point, i) => (
                        <li key={i} className="flex items-start text-sm text-rose-700">
                          <span className="mr-2">•</span> {point}
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              </div>
              
               <Card className="bg-amber-50 border-amber-100">
                  <CardHeader><CardTitle className="text-amber-800 flex items-center"><Lightbulb className="w-4 h-4 mr-2" /> Suggestions</CardTitle></CardHeader>
                  <CardContent>
                     <ul className="space-y-2">
                      {app.interviewResult.suggestions.map((point, i) => (
                        <li key={i} className="flex items-start text-sm text-amber-800">
                          <span className="mr-2">•</span> {point}
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
            </>
          ) : (
            <Card className="p-12 text-center">
              <p className="text-slate-500">Interview pending or in progress.</p>
            </Card>
          )}
        </div>

        {/* Right Column: Assets */}
        <div className="space-y-6">
          <Card>
            <CardHeader><CardTitle>Video Interview</CardTitle></CardHeader>
            <CardContent>
              {app.videoUrl ? (
                <div className="aspect-video bg-slate-900 rounded-lg overflow-hidden">
                  <video 
                    controls 
                    className="w-full h-full"
                    src={app.videoUrl}
                  >
                    Your browser does not support the video tag.
                  </video>
                </div>
              ) : (
                <div className="aspect-video bg-slate-900 rounded-lg flex items-center justify-center relative overflow-hidden">
                  <div className="text-center text-slate-400">
                    <Video className="w-12 h-12 mx-auto mb-2" />
                    <p className="text-sm">Video not available</p>
                    <p className="text-xs mt-1">The candidate hasn't uploaded their interview video yet</p>
                  </div>
                </div>
              )}
              <div className="mt-4">
                <h4 className="font-medium text-slate-900 text-sm">Transcript Summary</h4>
                <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                  {app.interviewResult?.transcriptSummary || "Transcript not available yet."}
                </p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle>Resume</CardTitle></CardHeader>
            <CardContent>
              <div className="border border-slate-200 rounded-lg p-4 bg-slate-50 flex items-center justify-between">
                 <div className="flex items-center">
                    <FileText className="w-8 h-8 text-rose-500 mr-3" />
                    <div>
                        <p className="text-sm font-medium text-slate-900">resume.pdf</p>
                        <p className="text-xs text-slate-500">2.4 MB</p>
                    </div>
                 </div>
                 <Button size="sm" variant="outline">View</Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};