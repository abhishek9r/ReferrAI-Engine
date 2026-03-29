import React, { useState, useEffect } from 'react';
import { applicationService, resumeService } from '../services/api';
import Modal from '../components/Modal';
import { Pencil, Trash2, Calendar, FileText, ChevronRight, GripVertical, Link as LinkIcon, Globe, Mail } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const Applications = () => {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentApp, setCurrentApp] = useState(null);
  const [formData, setFormData] = useState({
    status: '',
    date_applied: '',
    follow_up_date: '',
    notes: '',
    resume_profile: ''
  });
  const [resumes, setResumes] = useState([]);

  const stages = ['saved', 'applied', 'oa', 'interview', 'rejected', 'offer'];

  const fetchApps = async () => {
    try {
      const [appsRes, resumesRes] = await Promise.all([
        applicationService.getApplications(),
        resumeService.getResumes()
      ]);
      setApplications(appsRes.data);
      setResumes(resumesRes.data);
    } catch (error) {
      console.error("FAILED_TO_FETCH_DATA", error);
      setApplications([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApps();
  }, []);

  const handleDragStart = (e, appId) => {
    e.dataTransfer.setData('applicationId', appId);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
  };

  const handleDrop = async (e, stage) => {
    e.preventDefault();
    const appId = e.dataTransfer.getData('applicationId');
    if (!appId) return;

    // Optimistic Update
    const originalApps = [...applications];
    setApplications(apps => apps.map(a => a.id === appId ? { ...a, status: stage } : a));

    try {
      await applicationService.updateApplication(appId, { status: stage });
      fetchApps();
    } catch (error) {
      console.error("DRAG_DROP_FAILED", error);
      setApplications(originalApps);
    }
  };

  const handleOpenEdit = (app) => {
    setCurrentApp(app);
    setFormData({
      status: app.status,
      date_applied: app.date_applied || '',
      follow_up_date: app.follow_up_date || '',
      notes: app.notes || '',
      resume_profile: app.resume_profile || ''
    });
    setIsModalOpen(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm("ARE_YOU_SURE?")) {
      try {
        await applicationService.deleteApplication(id);
        fetchApps();
      } catch (error) {
        console.error("DELETE_FAILED", error);
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await applicationService.updateApplication(currentApp.id, formData);
      setIsModalOpen(false);
      fetchApps();
    } catch (error) {
      console.error("UPDATE_FAILED", error);
    }
  };

  const getSourceIcon = (source) => {
    switch (source?.toLowerCase()) {
      case 'linkedin': return <LinkIcon size={10} />;
      case 'mail': return <Mail size={10} />;
      default: return <Globe size={10} />;
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-black tracking-tighter uppercase font-mono italic text-[#e2e2e2]">APPLICATION_FUNNEL</h1>
          <p className="text-[10px] text-[#404040] mt-1 font-mono tracking-widest uppercase italic">ACTIVE_PROCESSES // {applications.length}_TOTAL</p>
        </div>
      </div>

      <div className="flex gap-6 h-[calc(100vh-220px)] overflow-x-auto pb-6 custom-scrollbar">
        {stages.map((stage) => (
          <div 
            key={stage} 
            className="flex flex-col space-y-4 min-w-[300px]"
            onDragOver={handleDragOver}
            onDrop={(e) => handleDrop(e, stage)}
          >
            <div className="border-b border-[#1a1a1a] pb-3 flex justify-between items-end px-2">
              <h3 className="text-[10px] font-bold tracking-[0.2em] text-[#404040] uppercase font-mono italic">{stage}</h3>
              <span className="text-[8px] bg-[#e2e2e2] text-black px-2 py-0.5 rounded-full font-mono font-bold">
                {applications.filter(a => a.status === stage).length}
              </span>
            </div>
            
            <div className={`flex-1 bg-[#050505] border border-[#111111] p-3 space-y-4 overflow-y-auto rounded-3xl transition-colors duration-300 ${stage === 'rejected' ? 'hover:bg-red-950/5' : stage === 'offer' ? 'hover:bg-green-950/5' : 'hover:bg-white/[0.01]'}`}>
              <AnimatePresence mode="popLayout">
                {applications.filter(a => a.status === stage).map(app => (
                  <motion.div 
                    layout
                    key={app.id}
                    draggable
                    onDragStart={(e) => handleDragStart(e, app.id)}
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    className="bg-[#0a0a0a] border border-[#1a1a1a] p-5 group hover:border-white/20 transition-all cursor-grab active:cursor-grabbing rounded-2xl relative overflow-hidden shadow-xl"
                  >
                    <div className="absolute top-0 right-0 p-3 opacity-0 group-hover:opacity-100 transition-opacity flex space-x-1 z-10">
                      <button onClick={(e) => { e.stopPropagation(); handleOpenEdit(app); }} className="p-1.5 hover:bg-white/10 rounded-lg text-[#404040] hover:text-white transition-colors bg-black border border-white/5">
                        <Pencil size={12} />
                      </button>
                      <button onClick={(e) => { e.stopPropagation(); handleDelete(app.id); }} className="p-1.5 hover:bg-red-950/30 rounded-lg text-[#404040] hover:text-red-500 transition-colors bg-black border border-white/5">
                        <Trash2 size={12} />
                      </button>
                    </div>

                    <div className="space-y-4 border-l-2 border-[#1a1a1a] pl-4 group-hover:border-white/20 transition-colors relative">
                      <div className="space-y-1 pr-12">
                        <p className="text-[11px] font-black text-[#e2e2e2] leading-tight uppercase font-mono tracking-tighter italic">
                          {app.job_posting_details?.role_title || "UNKNOWN_ROLE"}
                        </p>
                        <p className="text-[8px] text-[#404040] uppercase font-mono font-black tracking-widest italic">
                          {app.job_posting_details?.company_name || "UNKNOWN_ENTITY"}
                        </p>
                      </div>

                      <div className="flex flex-wrap gap-2">
                        <div className="flex items-center space-x-1.5 bg-[#111111] px-2 py-1 rounded-lg border border-[#1a1a1a]">
                          <span className="text-[#262626]">{getSourceIcon(app.source)}</span>
                          <span className="text-[7px] font-bold text-[#404040] uppercase tracking-tighter">{app.source || 'MANUAL'}</span>
                        </div>
                        <div className="flex items-center space-x-1.5 bg-[#111111] px-2 py-1 rounded-lg border border-[#1a1a1a]">
                          <FileText size={10} className="text-[#262626]" />
                          <span className="text-[7px] font-bold text-[#404040] uppercase tracking-tighter truncate max-w-[80px]">
                            {app.resume_name || 'STANDARD'}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex justify-between items-center mt-6 pt-4 border-t border-[#111111]">
                      <div className="flex items-center space-x-2">
                        <Calendar size={10} className="text-[#262626]" />
                        <span className="text-[8px] text-[#262626] font-mono tracking-widest uppercase italic">
                          {app.date_applied ? new Date(app.date_applied).toLocaleDateString() : 'AWAITING_DATE'}
                        </span>
                      </div>
                      <div className="w-1.5 h-1.5 bg-[#1a1a1a] group-hover:bg-[#e2e2e2] rounded-full shadow-[0_0_10px_rgba(226,226,226,0)] group-hover:shadow-[0_0_10px_rgba(226,226,226,0.3)] transition-all"></div>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
              
              {applications.filter(a => a.status === stage).length === 0 && (
                <div className="h-28 flex items-center justify-center border border-dashed border-[#111111] rounded-3xl group/empty hover:border-[#1a1a1a] transition-colors">
                  <p className="text-[8px] text-[#111111] group-hover/empty:text-[#262626] uppercase font-mono tracking-[0.4em] transition-colors italic">NULL_SECTOR</p>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      <Modal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        title="UPDATE_APPLICATION_RECORD"
      >
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <label className="text-[9px] font-bold text-[#404040] uppercase tracking-widest font-mono italic">APPLICATION_STATUS</label>
            <select 
              className="w-full bg-black border border-[#1a1a1a] rounded-xl px-4 py-3 text-xs text-white focus:border-white outline-none transition-all font-mono appearance-none uppercase"
              value={formData.status}
              onChange={(e) => setFormData({...formData, status: e.target.value})}
            >
              {stages.map(s => <option key={s} value={s}>{s.toUpperCase()}</option>)}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-5">
            <div className="space-y-2">
              <label className="text-[9px] font-bold text-[#404040] uppercase tracking-widest font-mono italic">DATE_APPLIED</label>
              <div className="relative">
                <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 text-[#262626]" size={14} />
                <input 
                  type="date" 
                  className="w-full bg-black border border-[#1a1a1a] rounded-xl px-12 py-3 text-xs text-white focus:border-white outline-none transition-all font-mono"
                  value={formData.date_applied}
                  onChange={(e) => setFormData({...formData, date_applied: e.target.value})}
                />
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-[9px] font-bold text-[#404040] uppercase tracking-widest font-mono italic">FOLLOW_UP</label>
              <div className="relative">
                <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 text-[#262626]" size={14} />
                <input 
                  type="date" 
                  className="w-full bg-black border border-[#1a1a1a] rounded-xl px-12 py-3 text-xs text-white focus:border-white outline-none transition-all font-mono"
                  value={formData.follow_up_date}
                  onChange={(e) => setFormData({...formData, follow_up_date: e.target.value})}
                />
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-[9px] font-bold text-[#404040] uppercase tracking-widest font-mono italic">RESUME_REFERENCE</label>
            <select 
              className="w-full bg-black border border-[#1a1a1a] rounded-xl px-4 py-3 text-xs text-white focus:border-white outline-none transition-all font-mono appearance-none uppercase"
              value={formData.resume_profile}
              onChange={(e) => setFormData({...formData, resume_profile: e.target.value})}
            >
              <option value="">-- SELECT RESUME --</option>
              {resumes.map(r => (
                <option key={r.id} value={r.id}>{r.name.toUpperCase()} ({r.is_manual ? 'PROFILE' : 'PDF'})</option>
              ))}
            </select>
          </div>

          <div className="space-y-2">
            <label className="text-[9px] font-bold text-[#404040] uppercase tracking-widest font-mono italic">NOTES_ARCHIVE</label>
            <textarea 
              className="w-full bg-black border border-[#1a1a1a] rounded-xl px-4 py-4 text-xs text-white focus:border-white outline-none transition-all font-mono h-32 resize-none custom-scrollbar italic leading-relaxed"
              placeholder="Internal tracking notes..."
              value={formData.notes}
              onChange={(e) => setFormData({...formData, notes: e.target.value})}
            />
          </div>

          <div className="pt-4 flex space-x-4">
            <button 
              type="button" 
              onClick={() => setIsModalOpen(false)}
              className="flex-1 bg-transparent border border-[#1a1a1a] text-[#404040] py-4 rounded-xl text-[10px] font-bold tracking-widest transition-all hover:text-white hover:border-white uppercase italic"
            >
              CANCEL
            </button>
            <button 
              type="submit" 
              className="flex-1 bg-[#e2e2e2] text-black py-4 rounded-xl text-[10px] font-black tracking-widest transition-all hover:bg-white uppercase shadow-[0_0_30px_rgba(255,255,255,0.1)] italic"
            >
              UPDATE_APPLICATION
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default Applications;
