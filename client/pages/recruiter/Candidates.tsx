import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Filter, Eye } from 'lucide-react';
import { Card, CardContent, Input, Button, Badge } from '../../components/ui/Components';
import { useAppStore } from '../../store';
import { useRecruiterJobs } from '../../hooks/useQueries';

export const Candidates: React.FC = () => {
  const applications = useAppStore((state) => state.applications);
  const { data: jobs = [] } = useRecruiterJobs();
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = React.useState('');
  const [isLoading, setIsLoading] = React.useState(true);

  React.useEffect(() => {
    const loadApplications = async () => {
      if (jobs.length === 0) return;
      
      try {
        const { api } = await import('../../services/api');
        const allApps = [];
        
        // Load applications for each job
        for (const job of jobs) {
          try {
            const response = await api.getJobApplications(job.id);
            allApps.push(...response.applications);
          } catch (error) {
            console.error(`Failed to load applications for job ${job.id}:`, error);
          }
        }
        
        // Update store with all applications
        useAppStore.setState({ applications: allApps });
      } catch (error) {
        console.error('Failed to load applications:', error);
      } finally {
        setIsLoading(false);
      }
    };

    loadApplications();
  }, [jobs]);

  const filteredApps = applications.filter(app => 
    app.candidateName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    app.candidateEmail.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
       <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h1 className="text-2xl font-bold text-slate-900">Candidates</h1>
        <div className="flex gap-2 w-full sm:w-auto">
          <div className="relative flex-1 sm:w-64">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <Input 
              placeholder="Search candidates..." 
              className="pl-9" 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <Button variant="outline" icon={Filter}>Filter</Button>
        </div>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-12">
          <div className="text-center">
            <div className="w-12 h-12 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-slate-600">Loading candidates...</p>
          </div>
        </div>
      ) : (
        <Card>
          <CardContent className="p-0 overflow-x-auto">
            <table className="w-full text-sm text-left">
            <thead className="text-xs text-slate-500 uppercase bg-slate-50 border-b border-slate-200">
              <tr>
                <th className="px-6 py-3">Candidate</th>
                <th className="px-6 py-3">Job Role</th>
                <th className="px-6 py-3">Applied Date</th>
                <th className="px-6 py-3">Status</th>
                <th className="px-6 py-3">Score</th>
                <th className="px-6 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody>
              {filteredApps.map((app) => (
                <tr key={app.id} className="bg-white border-b border-slate-100 hover:bg-slate-50 transition-colors">
                  <td className="px-6 py-4 font-medium text-slate-900">
                    <div>{app.candidateName}</div>
                    <div className="text-xs text-slate-500">{app.candidateEmail}</div>
                  </td>
                  <td className="px-6 py-4 text-slate-600">
                    {jobs.find(j => j.id === app.jobId)?.title || 'Unknown Role'}
                  </td>
                  <td className="px-6 py-4 text-slate-500">{app.appliedAt}</td>
                  <td className="px-6 py-4">
                    <Badge variant={app.status === 'completed' ? 'success' : app.status === 'pending' ? 'warning' : 'neutral'}>
                      {app.status}
                    </Badge>
                  </td>
                  <td className="px-6 py-4 font-bold text-slate-700">
                    {app.interviewResult ? `${app.interviewResult.score}%` : '-'}
                  </td>
                  <td className="px-6 py-4 text-right">
                    <Button size="sm" variant="ghost" icon={Eye} onClick={() => navigate(`/dashboard/candidates/${app.id}`)}>
                      View
                    </Button>
                  </td>
                </tr>
              ))}
              {filteredApps.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-6 py-8 text-center text-slate-500">
                    No candidates found matching your search.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </CardContent>
      </Card>
      )}
    </div>
  );
};