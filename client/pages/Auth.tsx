import React, { useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { Button, Input, Card, CardContent, CardHeader, CardTitle } from '../components/ui/Components';
import { useAppStore } from '../store';
import { UserRole } from '../types';

export const Auth: React.FC = () => {
  const [searchParams] = useSearchParams();
  const initialMode = searchParams.get('mode') === 'signup' ? 'signup' : 'login';
  const [mode, setMode] = useState<'login' | 'signup'>(initialMode);
  const [role, setRole] = useState<UserRole>('recruiter');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  
  const { login, register, isLoading, error } = useAppStore();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (mode === 'login') {
        await login(email, password);
      } else {
        await register(name, email, password, role);
      }
      navigate(role === 'recruiter' ? '/dashboard/recruiter' : '/dashboard/candidate');
    } catch (error) {
      console.error('Auth error:', error);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 p-4">
      <Card className="w-full max-w-md shadow-xl border-slate-200">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl font-bold text-indigo-600">
            {mode === 'login' ? 'Welcome Back' : 'Create Account'}
          </CardTitle>
          <p className="text-slate-500 mt-2">
            {mode === 'login' ? 'Enter your credentials to access your account' : 'Get started with TalentAI today'}
          </p>
        </CardHeader>
        <CardContent>
          {error && (
            <div className="mb-4 p-3 bg-rose-50 border border-rose-200 rounded-lg text-rose-700 text-sm">
              {error}
            </div>
          )}
          <div className="flex bg-slate-100 p-1 rounded-lg mb-6">
            <button
              className={`flex-1 py-1.5 text-sm font-medium rounded-md transition-all ${role === 'recruiter' ? 'bg-white shadow text-indigo-600' : 'text-slate-500'}`}
              onClick={() => setRole('recruiter')}
            >
              Recruiter
            </button>
            <button
              className={`flex-1 py-1.5 text-sm font-medium rounded-md transition-all ${role === 'candidate' ? 'bg-white shadow text-indigo-600' : 'text-slate-500'}`}
              onClick={() => setRole('candidate')}
            >
              Candidate
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'signup' && (
              <Input 
                label="Full Name" 
                type="text" 
                placeholder="John Doe"
                required 
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            )}
            <Input 
              label="Email Address" 
              type="email" 
              placeholder="you@company.com"
              required 
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            <Input 
              label="Password" 
              type="password" 
              placeholder="••••••••"
              required 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              minLength={6}
            />
            
            <Button type="submit" className="w-full" isLoading={isLoading}>
              {mode === 'login' ? 'Sign In' : 'Sign Up'}
            </Button>
          </form>

          <div className="mt-6 text-center text-sm">
            <span className="text-slate-500">
              {mode === 'login' ? "Don't have an account?" : "Already have an account?"}
            </span>
            <button 
              className="ml-2 font-medium text-indigo-600 hover:text-indigo-500"
              onClick={() => setMode(mode === 'login' ? 'signup' : 'login')}
            >
              {mode === 'login' ? 'Sign up' : 'Log in'}
            </button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};