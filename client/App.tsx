import React, { useEffect, useState } from 'react';
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Layout } from './components/layout/Layout';
import { Landing } from './pages/Landing';
import { Auth } from './pages/Auth';
import { RecruiterDashboard } from './pages/recruiter/Dashboard';
import { Candidates } from './pages/recruiter/Candidates';
import { CandidateDetails } from './pages/recruiter/CandidateDetails';
import { JobMarket } from './pages/interviewee/JobMarket';
import { ApplyJob } from './pages/interviewee/ApplyJob';
import { InterviewRoom } from './pages/interviewee/InterviewRoom';
import { MyApplications } from './pages/interviewee/MyApplications';
import { useAppStore } from './store';

// Protected Route Wrapper
const ProtectedRoute: React.FC<{ children: React.ReactNode; allowedRole?: 'recruiter' | 'candidate' }> = ({ children, allowedRole }) => {
  const { user, isLoading } = useAppStore();
  
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-slate-600">Loading...</p>
        </div>
      </div>
    );
  }
  
  if (!user) {
    return <Navigate to="/auth" replace />;
  }

  if (allowedRole && user.role !== allowedRole) {
    // Redirect to appropriate dashboard if role doesn't match
    return <Navigate to={user.role === 'recruiter' ? '/dashboard/recruiter' : '/dashboard/candidate'} replace />;
  }

  return <>{children}</>;
};

// Create a client
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
});

const App: React.FC = () => {
  const { loadProfile } = useAppStore();
  const [isInitialized, setIsInitialized] = useState(false);

  useEffect(() => {
    const initializeAuth = async () => {
      const token = localStorage.getItem('accessToken');
      if (token) {
        try {
          await loadProfile();
        } catch (error) {
          console.error('Failed to load profile:', error);
        }
      }
      setIsInitialized(true);
    };

    initializeAuth();
  }, []);

  if (!isInitialized) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-slate-600">Initializing...</p>
        </div>
      </div>
    );
  }

  return (
    <QueryClientProvider client={queryClient}>
      <HashRouter>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/auth" element={<Auth />} />
        
        {/* Full Screen Interview Room */}
        <Route path="/interview/:appId" element={
          <ProtectedRoute allowedRole="candidate">
             <div className="min-h-screen bg-slate-50 p-6">
                <InterviewRoom />
             </div>
          </ProtectedRoute>
        } />

        {/* Full Screen Apply Job Page */}
        <Route path="/apply/:jobId" element={
          <ProtectedRoute allowedRole="candidate">
            <ApplyJob />
          </ProtectedRoute>
        } />

        {/* Dashboard Layout Routes */}
        <Route path="/dashboard" element={<Layout />}>
          {/* Recruiter Routes */}
          <Route path="recruiter" element={
            <ProtectedRoute allowedRole="recruiter"><RecruiterDashboard /></ProtectedRoute>
          } />
          <Route path="candidates" element={
            <ProtectedRoute allowedRole="recruiter"><Candidates /></ProtectedRoute>
          } />
          <Route path="candidates/:id" element={
            <ProtectedRoute><CandidateDetails /></ProtectedRoute> // Both can view details (one edit, one view own)
          } />
          <Route path="jobs" element={
             <ProtectedRoute allowedRole="recruiter">
                <div className="p-4 text-slate-500">Job Management Placeholder</div>
             </ProtectedRoute>
          } />

          {/* Candidate Routes */}
          <Route path="candidate" element={<Navigate to="/dashboard/available-jobs" replace />} />
          <Route path="available-jobs" element={
            <ProtectedRoute allowedRole="candidate"><JobMarket /></ProtectedRoute>
          } />
          <Route path="my-applications" element={
             <ProtectedRoute allowedRole="candidate"><MyApplications /></ProtectedRoute>
          } />
        </Route>
      </Routes>
    </HashRouter>
    </QueryClientProvider>
  );
};

export default App;