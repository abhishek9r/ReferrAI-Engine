import React, { useState, useEffect } from 'react';
import { Briefcase, FileText, CheckCircle, Clock, Trash2, ExternalLink, Pencil, Plus, Search, Building2, MapPin, Link as LinkIcon, Calendar, Info } from 'lucide-react';
import { jobService, applicationService, resumeService } from '../services/api';
import Modal from '../components/Modal';

const Jobs = () => {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState('create'); // 'create', 'edit', 'view'
  const [currentJob, setCurrentJob] = useState(null);
  const [resumes, setResumes] = useState([]);
  
  const [formData, setFormData] = useState({
    role_title: '',
    company_name: '',
    location: '',
    job_link: '',
    description: '',
    source: 'manual',
    status: '',
    resume_profile: ''
  });

  const [filters, setFilters] = useState({
    search: '',
    status: '',
    dateLimit: ''
  });

  const fetchJobs = async () => {
    setLoading(true);
    try {
      const [jobsRes, resumesRes] = await Promise.all([
        jobService.getJobs(),
        resumeService.getResumes()
      ]);
      setJobs(jobsRes.data);
      setResumes(resumesRes.data);
    } catch (error) {
      console.error("FAILED_TO_FETCH_DATA", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJobs();
  }, []);

  const handleOpenCreate = () => {
    setModalMode('create');
    setFormData({
      role_title: '',
      company_name: '',
      location: '',
      job_link: '',
      description: '',
      source: 'manual',
      status: 'saved',
      resume_profile: ''
    });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (job) => {
    setModalMode('edit');
    setCurrentJob(job);
    setFormData({
      role_title: job.role_title,
      company_name: job.company_name,
      location: job.location || '',
      job_link: job.job_link || '',
      description: job.description || '',
      source: job.source || 'manual',
      status: job.application_info?.status || 'saved',
      resume_profile: job.application_info?.resume_id || ''
    });
    setIsModalOpen(true);
  };

  const handleOpenView = (job) => {
    setModalMode('view');
    setCurrentJob(job);
    setIsModalOpen(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm("ARE_YOU_SURE?_THIS_ACTION_IS_IRREVERSIBLE")) {
      try {
        await jobService.deleteJob(id);
        fetchJobs();
      } catch (error) {
        console.error("DELETE_FAILED", error);
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const payload = {
      ...formData,
      company_name_input: formData.company_name
    };
    delete payload.company_name;

    try {
      let jobResponse;
      if (modalMode === 'create') {
        jobResponse = await jobService.createJob(payload);
      } else {
        jobResponse = await jobService.updateJob(currentJob.id, payload);
      }

      // Handle Application Status/Resume Update
      const jobId = modalMode === 'create' ? jobResponse.data.id : currentJob.id;
      
      // We need to find or create an application to set status/resume
      const appsRes = await applicationService.getApplications();
      const existingApp = appsRes.data.find(a => a.job === jobId);

      const appPayload = {
        status: formData.status,
        resume_profile: formData.resume_profile || null,
        job: jobId
      };

      if (existingApp) {
        await applicationService.updateApplication(existingApp.id, appPayload);
      } else if (formData.status) {
        await applicationService.createApplication(appPayload);
      }

      setIsModalOpen(false);
      fetchJobs();
    } catch (error) {
      console.error("SUBMIT_FAILED", error);
    }
  };

  const filteredJobs = jobs.filter(job => {
    const matchesSearch = 
      job.role_title?.toLowerCase().includes(filters.search.toLowerCase()) ||
      job.company_name?.toLowerCase().includes(filters.search.toLowerCase());
    
    const matchesStatus = 
      !filters.status || job.application_info?.status === filters.status;
    
    let matchesDate = true;
    if (filters.dateLimit) {
      const jobDate = new Date(job.created_at);
      const now = new Date();
      const diffDays = (now - jobDate) / (1000 * 60 * 60 * 24);
      if (filters.dateLimit === '7d') matchesDate = diffDays <= 7;
      if (filters.dateLimit === '30d') matchesDate = diffDays <= 30;
    }

    return matchesSearch && matchesStatus && matchesDate;
  });

  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case 'offer': return 'text-green-500 bg-green-500/10 border-green-500/20';
      case 'rejected': return 'text-red-500 bg-red-500/10 border-red-500/20';
      case 'interview': return 'text-blue-500 bg-blue-500/10 border-blue-500/20';
      case 'applied': return 'text-[#e2e2e2] bg-[#e2e2e2]/10 border-[#e2e2e2]/20';
      default: return 'text-[#404040] bg-[#111111] border-[#1a1a1a]';
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-2xl font-black tracking-tighter uppercase font-mono italic text-[#e2e2e2]">JOB_DATABASE</h1>
          <p className="text-[10px] text-[#404040] mt-1 font-mono tracking-widest uppercase">RECORDS_SYSTEM_ONLINE // {filteredJobs.length}_MATCHES</p>
        </div>
        <div className="flex items-center space-x-4">
          <div className="flex items-center bg-[#0a0a0a] border border-[#1a1a1a] rounded-xl px-4 py-1.5 focus-within:border-white/20 transition-all">
            <Search size={14} className="text-[#404040]" />
            <input 
              type="text" 
              placeholder="SEARCH_RECORDS..." 
              className="bg-transparent border-none outline-none text-[10px] text-white font-mono ml-3 w-48 placeholder:text-[#262626] uppercase"
              value={filters.search}
              onChange={(e) => setFilters({...filters, search: e.target.value})}
            />
          </div>
          
          <select 
            className="bg-[#0a0a0a] border border-[#1a1a1a] rounded-xl px-4 py-2 text-[10px] text-[#404040] font-mono outline-none focus:border-white/20 uppercase appearance-none"
            value={filters.status}
            onChange={(e) => setFilters({...filters, status: e.target.value})}
          >
            <option value="">ALL_STATUS</option>
            <option value="saved">SAVED</option>
            <option value="applied">APPLIED</option>
            <option value="oa">OA</option>
            <option value="interview">INTERVIEW</option>
          </select>

          <select 
            className="bg-[#0a0a0a] border border-[#1a1a1a] rounded-xl px-4 py-2 text-[10px] text-[#404040] font-mono outline-none focus:border-white/20 uppercase appearance-none"
            value={filters.dateLimit}
            onChange={(e) => setFilters({...filters, dateLimit: e.target.value})}
          >
            <option value="">ALL_TIME</option>
            <option value="7d">LAST_7_DAYS</option>
            <option value="30d">LAST_30_DAYS</option>
          </select>

          <button 
            onClick={handleOpenCreate}
            className="bg-[#e2e2e2] text-black px-6 py-2.5 text-[10px] font-black tracking-[0.2em] hover:bg-white transition-all rounded-xl flex items-center space-x-2 shadow-[0_0_20px_rgba(255,255,255,0.1)] active:scale-95 uppercase"
          >
            <Plus size={14} />
            <span>MANUAL_ENTRY</span>
          </button>
        </div>
      </div>

      <div className="border border-[#1a1a1a] bg-[#050505] overflow-hidden rounded-3xl shadow-2xl relative">
        <div className="overflow-x-auto custom-scrollbar">
          <table className="w-full text-left text-[10px] tracking-widest border-collapse">
            <thead className="bg-[#0a0a0a] text-[#404040] border-b border-[#111111]">
              <tr>
                <th className="px-6 py-5 font-bold uppercase font-mono italic">ID</th>
                <th className="px-6 py-5 font-bold uppercase font-mono italic">POSITION</th>
                <th className="px-6 py-5 font-bold uppercase font-mono italic">ENTITY</th>
                <th className="px-6 py-5 font-bold uppercase font-mono italic">STATUS</th>
                <th className="px-6 py-5 font-bold uppercase font-mono italic">APPLIED_ON</th>
                <th className="px-6 py-5 font-bold uppercase font-mono italic">SOURCE</th>
                <th className="px-6 py-5 font-bold text-right uppercase font-mono italic">ACTIONS</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#111111]">
              {filteredJobs.map((job) => (
                <tr key={job.id} className="hover:bg-white/[0.01] transition-colors group">
                  <td className="px-6 py-6 font-mono text-[#262626] text-[8px]">{job.id.substring(0, 8)}</td>
                  <td className="px-6 py-6 border-l border-transparent group-hover:border-white/10">
                    <span className="font-bold text-[#e2e2e2] uppercase group-hover:text-white transition-colors">{job.role_title}</span>
                    <p className="text-[7px] text-[#404040] mt-1 uppercase">{job.location || 'REMOTE'}</p>
                  </td>
                  <td className="px-6 py-6 text-[#a1a1aa] uppercase font-mono italic font-bold">{job.company_name || 'NULL'}</td>
                  <td className="px-6 py-6 font-mono">
                    <span className={`px-2 py-0.5 rounded-full border text-[8px] font-black tracking-widest uppercase ${getStatusColor(job.application_info?.status)}`}>
                      {job.application_info?.status || 'SAVED'}
                    </span>
                  </td>
                  <td className="px-6 py-6 text-[#404040] font-mono italic">
                    {job.application_info?.date_applied ? new Date(job.application_info.date_applied).toLocaleDateString() : 'AWAITING_ACTION'}
                  </td>
                  <td className="px-6 py-6 text-[#262626] uppercase font-mono text-[8px] font-black italic">
                    {job.source || 'MANUAL'}
                  </td>
                  <td className="px-6 py-6 text-right">
                    <div className="flex items-center justify-end space-x-2 opacity-30 group-hover:opacity-100 transition-opacity">
                      {job.job_link && (
                        <button 
                          onClick={() => window.open(job.job_link, '_blank')}
                          className="p-2 hover:bg-white/10 text-[#a1a1aa] hover:text-white transition-all rounded-lg border border-transparent hover:border-white/10"
                        >
                          <ExternalLink size={14} />
                        </button>
                      )}
                      <button 
                        onClick={() => handleOpenView(job)}
                        className="p-2 hover:bg-white/10 text-[#a1a1aa] hover:text-white transition-all rounded-lg border border-transparent hover:border-white/10"
                      >
                        <FileText size={14} />
                      </button>
                      <button 
                        onClick={() => handleOpenEdit(job)}
                        className="p-2 hover:bg-white/10 text-[#a1a1aa] hover:text-white transition-all rounded-lg border border-transparent hover:border-white/10"
                      >
                        <Pencil size={14} />
                      </button>
                      <button 
                        onClick={() => handleDelete(job.id)}
                        className="p-2 hover:bg-red-950/30 text-[#404040] hover:text-red-500 transition-all rounded-lg border border-transparent hover:border-red-500/20"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Modal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        title={modalMode === 'create' ? 'INITIATE_ENTRY' : modalMode === 'edit' ? 'MODIFY_ENTRY' : 'RECORDS_OVERVIEW'}
      >
        {modalMode === 'view' ? (
          <div className="space-y-6">
            <div className="grid grid-cols-2 gap-8">
              <div className="space-y-1">
                <p className="text-[8px] font-bold text-[#404040] uppercase tracking-widest font-mono italic">POSITION</p>
                <p className="text-sm font-black text-white uppercase italic">{currentJob?.role_title}</p>
              </div>
              <div className="space-y-1">
                <p className="text-[8px] font-bold text-[#404040] uppercase tracking-widest font-mono italic">ENTITY</p>
                <p className="text-sm font-black text-white uppercase italic">{currentJob?.company_name}</p>
              </div>
            </div>

            <div className="p-5 border border-[#1a1a1a] bg-black rounded-2xl grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <p className="text-[7px] font-bold text-[#404040] uppercase tracking-widest font-mono">STATUS</p>
                <p className="text-[10px] text-white font-black uppercase tracking-widest italic">{currentJob?.application_info?.status || 'SAVED'}</p>
              </div>
              <div className="space-y-1">
                <p className="text-[7px] font-bold text-[#404040] uppercase tracking-widest font-mono">APPLIED_ON</p>
                <p className="text-[10px] text-white font-black uppercase tracking-widest italic">{currentJob?.application_info?.date_applied || 'N/A'}</p>
              </div>
              <div className="col-span-2 mt-4 space-y-1 border-t border-[#111111] pt-4">
                <p className="text-[7px] font-bold text-[#404040] uppercase tracking-widest font-mono">RESUME_USED</p>
                <div className="flex items-center space-x-2 text-white">
                  <FileText size={12} className="text-[#262626]" />
                  <p className="text-[10px] font-black uppercase italic tracking-widest">{currentJob?.application_info?.resume_name || 'NULL_REFERENCE'}</p>
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-[8px] font-bold text-[#404040] uppercase tracking-widest font-mono italic">DOCUMENT_DESCRIPTION</p>
              <div className="bg-black border border-[#1a1a1a] p-4 rounded-xl text-[10px] font-mono text-[#a1a1aa] leading-relaxed max-h-40 overflow-y-auto custom-scrollbar italic">
                {currentJob?.description || 'NO_DESCRIPTION_LOGGED'}
              </div>
            </div>

            <div className="pt-4 flex space-x-3">
              <button 
                onClick={() => handleOpenEdit(currentJob)}
                className="flex-1 bg-[#e2e2e2] text-black py-3.5 rounded-xl text-[10px] font-black tracking-widest transition-all hover:bg-white uppercase italic shadow-[0_0_20px_rgba(255,255,255,0.05)]"
              >
                EDIT_ENTRY
              </button>
              <button 
                onClick={() => setIsModalOpen(false)}
                className="flex-1 bg-transparent border border-[#1a1a1a] text-[#404040] py-3.5 rounded-xl text-[10px] font-bold tracking-widest transition-all hover:text-white hover:border-white uppercase italic"
              >
                CLOSE_OVERVIEW
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-[9px] font-bold text-[#404040] uppercase tracking-widest font-mono">POSITION_TITLE</label>
                <input 
                  type="text" 
                  className="w-full bg-black border border-[#1a1a1a] rounded-xl px-4 py-3 text-xs text-white focus:border-white outline-none transition-all font-mono"
                  placeholder="Manager / Developer"
                  value={formData.role_title}
                  onChange={(e) => setFormData({...formData, role_title: e.target.value})}
                  required
                />
              </div>
              <div className="space-y-2">
                <label className="text-[9px] font-bold text-[#404040] uppercase tracking-widest font-mono">COMPANY_NAME</label>
                <input 
                  type="text" 
                  className="w-full bg-black border border-[#1a1a1a] rounded-xl px-4 py-3 text-xs text-white focus:border-white outline-none transition-all font-mono"
                  placeholder="System X"
                  value={formData.company_name}
                  onChange={(e) => setFormData({...formData, company_name: e.target.value})}
                  required
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-[9px] font-bold text-[#404040] uppercase tracking-widest font-mono">LOCATION</label>
                <input 
                  type="text" 
                  className="w-full bg-black border border-[#1a1a1a] rounded-xl px-4 py-3 text-xs text-white focus:border-white outline-none transition-all font-mono"
                  placeholder="London / Remote"
                  value={formData.location}
                  onChange={(e) => setFormData({...formData, location: e.target.value})}
                />
              </div>
              <div className="space-y-2">
                <label className="text-[9px] font-bold text-[#404040] uppercase tracking-widest font-mono">JOBS_SOURCE</label>
                <select 
                  className="w-full bg-black border border-[#1a1a1a] rounded-xl px-4 py-3 text-xs text-white focus:border-white outline-none transition-all font-mono appearance-none"
                  value={formData.source}
                  onChange={(e) => setFormData({...formData, source: e.target.value})}
                >
                  <option value="manual">MANUAL</option>
                  <option value="linkedin">LINKEDIN</option>
                  <option value="career_site">CAREER_SITE</option>
                  <option value="mail">MAIL</option>
                </select>
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-[9px] font-bold text-[#404040] uppercase tracking-widest font-mono">EXTERNAL_RESOURCE</label>
              <input 
                type="url" 
                className="w-full bg-black border border-[#1a1a1a] rounded-xl px-4 py-3 text-xs text-white focus:border-white outline-none transition-all font-mono"
                placeholder="https://original-posting.com"
                value={formData.job_link}
                onChange={(e) => setFormData({...formData, job_link: e.target.value})}
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-[9px] font-bold text-[#404040] uppercase tracking-widest font-mono">TRACKING_STATUS</label>
                <select 
                  className="w-full bg-black border border-[#1a1a1a] rounded-xl px-4 py-3 text-xs text-white focus:border-white outline-none transition-all font-mono appearance-none"
                  value={formData.status}
                  onChange={(e) => setFormData({...formData, status: e.target.value})}
                >
                  <option value="saved">SAVED</option>
                  <option value="applied">APPLIED</option>
                  <option value="oa">OA</option>
                  <option value="interview">INTERVIEW</option>
                  <option value="rejected">REJECTED</option>
                  <option value="offer">OFFER</option>
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-[9px] font-bold text-[#404040] uppercase tracking-widest font-mono">RESUME_SELECTION</label>
                <select 
                  className="w-full bg-black border border-[#1a1a1a] rounded-xl px-4 py-3 text-xs text-white focus:border-white outline-none transition-all font-mono appearance-none"
                  value={formData.resume_profile}
                  onChange={(e) => setFormData({...formData, resume_profile: e.target.value})}
                >
                  <option value="">-- NO RESUME --</option>
                  {resumes.map(r => (
                    <option key={r.id} value={r.id}>{r.name.toUpperCase()}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-[9px] font-bold text-[#404040] uppercase tracking-widest font-mono">RAW_DESCRIPTION</label>
              <textarea 
                className="w-full bg-black border border-[#1a1a1a] rounded-xl px-4 py-3 text-xs text-white focus:border-white outline-none transition-all font-mono h-24 resize-none custom-scrollbar"
                value={formData.description}
                onChange={(e) => setFormData({...formData, description: e.target.value})}
              />
            </div>
            <div className="pt-4 flex space-x-4">
              <button 
                type="button" 
                onClick={() => setIsModalOpen(false)}
                className="flex-1 bg-transparent border border-[#1a1a1a] text-[#404040] py-4 rounded-xl text-[10px] font-bold tracking-widest transition-all hover:text-white hover:border-white uppercase"
              >
                CANCEL
              </button>
              <button 
                type="submit" 
                className="flex-1 bg-[#e2e2e2] text-black py-4 rounded-xl text-[10px] font-black tracking-widest transition-all hover:bg-white uppercase shadow-[0_0_30px_rgba(255,255,255,0.05)] italic"
              >
                {modalMode === 'create' ? 'SAVE_ENTRY' : 'UPDATE_ENTRY'}
              </button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
};

export default Jobs;
