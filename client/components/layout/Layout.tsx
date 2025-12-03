import React from 'react';
import { Outlet } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { Menu } from 'lucide-react';
import { useAppStore } from '../../store';

export const Layout: React.FC = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);
  const { user } = useAppStore();

  return (
    <div className="min-h-screen bg-slate-50">
      <Sidebar />
      
      {/* Mobile Header */}
      <div className="md:hidden bg-white border-b border-slate-200 p-4 flex items-center justify-between sticky top-0 z-30">
        <span className="font-bold text-lg text-blue-600">TalentAI</span>
        <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
          <Menu className="w-6 h-6 text-slate-600" />
        </button>
      </div>

      <main className={`transition-all duration-200 ease-in-out md:ml-64 p-6 min-h-screen`}>
        <div className="max-w-7xl mx-auto">
          <Outlet />
        </div>
      </main>
    </div>
  );
};