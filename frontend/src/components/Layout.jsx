import React from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Sidebar from './Sidebar';
import Navbar from './Navbar';

const Layout = () => {
  const location = useLocation();
  
  const titles = {
    '/': 'DASHBOARD_OVERVIEW',
    '/jobs': 'JOB_POSTINGS_DATABASE',
    '/applications': 'APPLICATION_FUNNEL',
    '/resumes': 'RESUME_REPOSITORY',
    '/messages': 'AI_MESSAGE_HISTORY',
    '/analytics': 'SYSTEM_ANALYTICS',
  };

  return (
    <div className="flex min-h-screen bg-[#000000] text-white selection:bg-white selection:text-black">
      <Sidebar />
      <div className="flex-1 ml-72 flex flex-col">
        <Navbar title={titles[location.pathname]} />
        <main className="flex-1 p-8 overflow-y-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default Layout;
