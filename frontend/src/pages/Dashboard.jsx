import React, { useState, useEffect } from 'react';
import { Activity, Briefcase, FileText, Send, Bell, Terminal, Clock, Zap } from 'lucide-react';
import { jobService, applicationService } from '../services/api';

const Dashboard = () => {
  const [stats, setStats] = useState({
    jobsVisible: 0,
    appsActive: 0,
    messagesSent: 0
  });

  useEffect(() => {
    // In a real app, these would be separate count endpoints
    const fetchStats = async () => {
      try {
        const [jobs, apps] = await Promise.all([
          jobService.getJobs(),
          applicationService.getApplications()
        ]);
        setStats({
          jobsVisible: jobs.data.length,
          appsActive: apps.data.filter(a => a.status !== 'REJECTED').length,
          messagesSent: 42 // Mocked for now
        });
      } catch (error) {
        setStats({ jobsVisible: 12, appsActive: 4, messagesSent: 42 });
      }
    };
    fetchStats();
  }, []);

  return (
    <div className="space-y-8 animate-in fade-in duration-700">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[
          { label: 'JOBS_IN_QUEUE', value: stats.jobsVisible, icon: Briefcase },
          { label: 'ACTIVE_PROCESSES', value: stats.appsActive, icon: Activity },
          { label: 'NEURAL_OUTREACH', value: stats.messagesSent, icon: Zap }
        ].map((item, i) => {
          const Icon = item.icon;
          return (
            <div key={i} className="bg-[#111111] border border-[#262626] p-8 hover:border-white transition-all group rounded-2xl shadow-lg hover:shadow-[0_0_20px_rgba(255,255,255,0.05)]">
              <div className="flex justify-between items-center mb-6">
                <p className="text-[10px] text-[#a1a1aa] tracking-[0.3em] font-bold">{item.label}</p>
                <div className="p-2 bg-black border border-[#262626] rounded-lg group-hover:border-white transition-colors">
                  <Icon size={16} className="text-[#404040] group-hover:text-white transition-colors" />
                </div>
              </div>
              <p className="text-5xl font-bold tracking-tighter text-[#e2e2e2]">{item.value.toString().padStart(2, '0')}</p>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Activity */}
        <div className="bg-[#111111] border border-[#262626] flex flex-col pt-8 rounded-2xl overflow-hidden shadow-lg">
          <div className="px-8 pb-4 mb-4 border-b border-[#262626] flex justify-between items-center">
            <div className="flex items-center space-x-3">
              <Terminal size={14} className="text-[#e2e2e2]" />
              <h3 className="text-xs font-bold tracking-[0.2em] text-[#e2e2e2]">SYSTEM_LOGS</h3>
            </div>
            <button className="text-[8px] text-[#404040] hover:text-white underline">DOWNLOAD_FULL_LOG</button>
          </div>
          
          <div className="px-8 pb-8 space-y-4 font-mono text-[10px] text-[#a1a1aa] overflow-hidden">
            <div className="flex space-x-4">
              <span className="text-[#404040] shrink-0 font-bold">[14:23:01]</span>
              <p><span className="text-white">EVENT:</span> NEW_JOB_INGESTED (Source: Chrome_Ext)</p>
            </div>
            <div className="flex space-x-4">
              <span className="text-[#404040] shrink-0 font-bold">[14:15:22]</span>
              <p><span className="text-white">STATUS:</span> AI_PARSING_COMPLETE (Res: Success)</p>
            </div>
            <div className="flex space-x-4">
              <span className="text-[#404040] shrink-0 font-bold">[13:45:10]</span>
              <p><span className="text-white">ALERT:</span> FOLLOW_UP_REMINDER_TRIGGERED (AppID: 402)</p>
            </div>
            <div className="flex space-x-4">
              <span className="text-[#404040] shrink-0 font-bold">[12:10:05]</span>
              <p><span className="text-white">EVENT:</span> RESUME_GEN_INITIATED (Profile: Core)</p>
            </div>
            <p className="text-white animate-pulse mt-4 bg-black p-3 border-l-2 border-white rounded-r-lg">_TERMINAL_READY_FOR_COMMAND...</p>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="bg-[#111111] border border-[#262626] p-8 flex flex-col justify-between rounded-2xl shadow-lg">
          <div>
            <h3 className="text-xs font-bold tracking-[0.2em] text-[#e2e2e2] mb-8">RAPID_ACCESS</h3>
            <div className="grid grid-cols-2 gap-4">
              {[
                { label: 'GENERATE_MSG', icon: Send },
                { label: 'UPLOADER', icon: FileText },
                { label: 'CONFIG', icon: Terminal },
                { label: 'ALERTS', icon: Bell }
              ].map((btn, i) => (
                <button key={i} className="flex items-center justify-between p-4 border border-[#262626] hover:bg-white hover:text-black transition-all group rounded-xl">
                  <span className="text-[9px] font-bold tracking-widest">{btn.label}</span>
                  <btn.icon size={14} className="text-[#404040] group-hover:text-black" />
                </button>
              ))}
            </div>
          </div>
          
          <div className="mt-8 p-4 bg-black border border-[#262626] flex items-center justify-between rounded-xl">
            <div className="flex items-center space-x-3">
              <Clock size={16} className="text-[#404040]" />
              <p className="text-[10px] text-[#a1a1aa] font-medium tracking-widest uppercase">Last Sync: 2 min ago</p>
            </div>
            <span className="text-[10px] text-green-500 font-bold px-2 py-0.5 border border-green-500/20 rounded-md">STABLE</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
