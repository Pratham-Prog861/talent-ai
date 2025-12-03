import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { LayoutDashboard, Briefcase, Users, FileText, LogOut, Settings, PlayCircle } from 'lucide-react';
import { useAppStore } from '../../store';

export const Sidebar: React.FC = () => {
  const { user, logout } = useAppStore();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const recruiterLinks = [
    { to: '/dashboard/recruiter', icon: LayoutDashboard, label: 'Dashboard' },
    { to: '/dashboard/jobs', icon: Briefcase, label: 'Jobs' },
    { to: '/dashboard/candidates', icon: Users, label: 'Candidates' },
  ];

  const candidateLinks = [
    { to: '/dashboard/candidate', icon: LayoutDashboard, label: 'Overview' },
    { to: '/dashboard/available-jobs', icon: Briefcase, label: 'Find Jobs' },
    { to: '/dashboard/my-applications', icon: FileText, label: 'My Applications' },
  ];

  const links = user?.role === 'recruiter' ? recruiterLinks : candidateLinks;

  return (
    <aside className="w-64 bg-white border-r border-slate-200 h-screen fixed left-0 top-0 flex flex-col z-20 hidden md:flex">
      <div className="p-6 border-b border-slate-100 flex items-center space-x-2">
        <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center">
          <PlayCircle className="text-white w-5 h-5" />
        </div>
        <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 to-violet-600">
          TalentAI
        </span>
      </div>

      <nav className="flex-1 p-4 space-y-1">
        {links.map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            end={link.to === '/dashboard/recruiter' || link.to === '/dashboard/candidate'}
            className={({ isActive }) =>
              `flex items-center px-4 py-3 text-sm font-medium rounded-lg transition-colors ${
                isActive
                  ? 'bg-indigo-50 text-indigo-700'
                  : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
              }`
            }
          >
            <link.icon className="w-5 h-5 mr-3" />
            {link.label}
          </NavLink>
        ))}
      </nav>

      <div className="p-4 border-t border-slate-100">
        <div className="flex items-center p-3 mb-2 bg-slate-50 rounded-lg">
          <img src={user?.avatar} alt="User" className="w-8 h-8 rounded-full" />
          <div className="ml-3 overflow-hidden">
            <p className="text-sm font-medium text-slate-900 truncate">{user?.name}</p>
            <p className="text-xs text-slate-500 truncate capitalize">{user?.role}</p>
          </div>
        </div>
        <button
          onClick={handleLogout}
          className="flex items-center w-full px-4 py-2 text-sm font-medium text-rose-600 rounded-lg hover:bg-rose-50 transition-colors"
        >
          <LogOut className="w-5 h-5 mr-3" />
          Sign Out
        </button>
      </div>
    </aside>
  );
};