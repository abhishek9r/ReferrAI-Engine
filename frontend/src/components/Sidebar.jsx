import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import {
  BarChart3, Briefcase, LayoutDashboard, MessageSquare,
  FileText, Settings, LogOut, UserCircle, FolderArchive
} from 'lucide-react';
import { authService } from '../services/api';

const Sidebar = () => {
  const location = useLocation();

  const navItems = [
    { icon: LayoutDashboard, label: 'DASHBOARD', path: '/' },
    { icon: Briefcase, label: 'JOBS', path: '/jobs' },
    { icon: Target, label: 'APPLY_FUNNEL', path: '/applications' },
    { icon: UserCircle, label: 'MY_PROFILE', path: '/profile' },
    { icon: FolderArchive, label: 'RESUME_VAULT', path: '/resumes' },
    { icon: MessageSquare, label: 'MAILS', path: '/mails' },
    { icon: BarChart3, label: 'ANALYTICS', path: '/analytics' },
  ];

  return (
    <div className="w-72 h-screen bg-[#000000] border-r border-[#262626] flex flex-col p-6 fixed transition-all">
      <div className="mb-12 px-2">
        <h1 className="text-xl font-bold tracking-[0.3em] text-[#e2e2e2]">REFERR_AI</h1>
        <p className="text-[9px] text-[#404040] mt-1 tracking-widest uppercase font-mono">BETA_RELEASE_v1.0</p>
      </div>

      <nav className="flex-1 space-y-1.5">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === '/'}
              className={({ isActive }) => `
                flex items-center space-x-4 px-4 py-3 rounded-xl transition-all duration-300 group
                ${isActive
                  ? 'bg-[#e2e2e2] text-black shadow-[0_0_20px_rgba(226,226,226,0.15)]'
                  : 'text-[#a1a1aa] hover:text-[#e2e2e2] hover:bg-white/5'
                }
              `}
            >
              <Icon size={18} className="group-hover:scale-110 transition-transform" />
              <span className="text-[10px] font-bold tracking-widest">{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      <div className="mt-auto space-y-4">
        <button className="w-full flex items-center space-x-4 px-4 py-3 rounded-xl text-[#404040] hover:text-white hover:bg-white/5 transition-all text-left">
          <Settings size={18} />
          <span className="text-[10px] font-bold tracking-widest">SETTINGS</span>
        </button>
        <button
          onClick={() => authService.logout()}
          className="w-full flex items-center space-x-4 px-4 py-3 rounded-xl text-red-500/50 hover:text-red-500 hover:bg-red-500/10 transition-all text-left"
        >
          <LogOut size={18} />
          <span className="text-[10px] font-bold tracking-widest">SYSTEM_EXIT</span>
        </button>
      </div>
    </div>
  );
};

const Target = ({ size, className }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <circle cx="12" cy="12" r="10" />
    <circle cx="12" cy="12" r="6" />
    <circle cx="12" cy="12" r="2" />
  </svg>
);

export default Sidebar;
