import React, { useState, useEffect, useRef } from 'react';
import { Send, FileText, Trash2, RotateCcw, ShieldCheck, Briefcase, Rocket, Pencil } from 'lucide-react';
import { resumeService } from '../services/api';
import ResumeMetaModal from '../components/resumes/ResumeMetaModal';

const Calendar = (props) => (
  <svg {...props} width={props.size} height={props.size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
);

const ATSBadge = ({ score }) => {
  if (score == null) return (
    <span className="text-[8px] font-mono text-[#333] border border-[#1a1a1a] px-2 py-0.5 rounded-lg">ATS_PENDING</span>
  );
  const color = score >= 80 ? 'text-green-400 border-green-900/50 bg-green-900/10'
    : score >= 60 ? 'text-yellow-400 border-yellow-900/50 bg-yellow-900/10'
    : 'text-red-400 border-red-900/50 bg-red-900/10';
  return (
    <span className={`text-[9px] font-black font-mono px-3 py-1 rounded-xl border ${color}`}>
      ATS:{score}%
    </span>
  );
};

const ResumeManager = () => {
  const [resumes, setResumes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [selectedResume, setSelectedResume] = useState(null);
  const fileInputRef = useRef(null);

  useEffect(() => { fetchResumes(); }, []);

  const fetchResumes = async () => {
    setLoading(true);
    try {
      const res = await resumeService.getResumes(false); // PDF only
      setResumes(res.data);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  const handleUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setUploading(true);
    const fd = new FormData();
    fd.append('original_file_path', file);
    fd.append('name', file.name.replace(/\.[^/.]+$/, '').toUpperCase());
    try {
      await resumeService.uploadResume(fd);
      await fetchResumes();
    } catch (e) { console.error(e); }
    finally { setUploading(false); if (fileInputRef.current) fileInputRef.current.value = ''; }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this resume from the vault?')) return;
    try {
      await resumeService.deleteResume(id);
      setResumes(r => r.filter(x => x.id !== id));
    } catch (e) { console.error(e); }
  };

  const handleMetaSaved = (updated) => {
    setResumes(r => r.map(x => x.id === updated.id ? updated : x));
    setSelectedResume(null);
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      {/* Header */}
      <div className="flex justify-between items-center bg-[#050505] p-8 border border-[#1a1a1a] rounded-3xl shadow-2xl">
        <div>
          <h1 className="text-3xl font-black tracking-tighter text-white">RESUME_VAULT</h1>
          <div className="flex items-center space-x-2 mt-2">
            <span className="w-1.5 h-1.5 bg-blue-400 rounded-full animate-pulse" />
            <p className="text-[10px] text-[#404040] font-mono tracking-widest">
              PHYSICAL_PDF_STORAGE // {resumes.length}_NODES_INDEXED
            </p>
          </div>
        </div>
        <div className="flex items-center space-x-4">
          <p className="text-[9px] font-mono text-[#333] text-right max-w-[180px] leading-relaxed">
            PDFs stored here are attached to job applications.
          </p>
          <input type="file" ref={fileInputRef} onChange={handleUpload} className="hidden" accept=".pdf,.doc,.docx" />
          <button
            onClick={() => fileInputRef.current?.click()}
            disabled={uploading}
            className="flex items-center space-x-3 bg-white text-black px-8 py-3 text-[10px] font-black tracking-[0.2em] rounded-xl hover:bg-[#e5e7eb] transition-all shadow-[0_0_30px_rgba(255,255,255,0.1)] disabled:opacity-50 group"
          >
            {uploading ? <RotateCcw size={14} className="animate-spin" /> : <Send size={14} className="group-hover:-translate-y-1 transition-transform" />}
            <span>{uploading ? 'UPLOADING...' : 'UPLOAD_PDF'}</span>
          </button>
        </div>
      </div>

      {/* Grid */}
      {loading ? (
        <div className="flex flex-col items-center justify-center py-24 space-y-4">
          <RotateCcw size={48} className="text-white/10 animate-spin" />
          <p className="text-[10px] font-mono text-[#333] animate-pulse">SYNCING_VAULT...</p>
        </div>
      ) : resumes.length === 0 ? (
        <div
          onClick={() => fileInputRef.current?.click()}
          className="border-2 border-dashed border-[#1a1a1a] rounded-3xl p-20 flex flex-col items-center justify-center space-y-6 cursor-pointer hover:border-white/20 hover:bg-white/[0.01] transition-all group"
        >
          <div className="w-20 h-20 border-2 border-[#1a1a1a] rounded-3xl flex items-center justify-center group-hover:border-white/30 group-hover:scale-110 transition-all">
            <Send size={36} className="text-[#1a1a1a] group-hover:text-white transition-colors" />
          </div>
          <div className="text-center space-y-2">
            <p className="text-[11px] font-black tracking-[0.4em] text-[#262626] group-hover:text-white transition-colors">VAULT_EMPTY</p>
            <p className="text-[9px] font-mono text-[#1a1a1a]">UPLOAD_YOUR_FIRST_PDF_TO_BEGIN</p>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {resumes.map(resume => {
            const filename = resume.original_file_path?.split('/').pop() || resume.name;
            return (
              <div
                key={resume.id}
                className="bg-[#080808] border border-[#1a1a1a] p-8 rounded-3xl relative group hover:border-white/15 transition-all flex flex-col shadow-lg hover:shadow-[0_20px_50px_rgba(0,0,0,0.6)]"
              >
                <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-white/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />

                <div className="flex justify-between items-start mb-6">
                  <div className="p-5 bg-black border border-[#1a1a1a] rounded-2xl group-hover:border-white/20 transition-all">
                    <FileText size={24} className="text-blue-400" />
                  </div>
                  <div className="flex space-x-1">
                    <button
                      onClick={() => setSelectedResume(resume)}
                      className="p-2.5 text-[#262626] hover:text-white hover:bg-[#111] transition-all rounded-xl"
                      title="Edit Metadata"
                    >
                      <Pencil size={15} />
                    </button>
                    <button
                      onClick={() => handleDelete(resume.id)}
                      className="p-2.5 text-[#262626] hover:text-red-500 hover:bg-red-950/20 transition-all rounded-xl"
                      title="Delete"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>

                <h3 className="text-sm font-black tracking-tight text-white mb-1 font-mono truncate">{resume.name || filename}</h3>
                <p className="text-[9px] font-mono text-[#404040] truncate mb-4">{filename}</p>

                {/* ATS Score */}
                <div className="flex items-center justify-between mb-4">
                  <ATSBadge score={resume.ats_score} />
                  {resume.application_count > 0 && (
                    <span className="text-[9px] font-mono text-[#505050] flex items-center space-x-1">
                      <Briefcase size={10} />
                      <span>Used in {resume.application_count} job{resume.application_count !== 1 ? 's' : ''}</span>
                    </span>
                  )}
                </div>

                {/* ATS Bar */}
                {resume.ats_score != null && (
                  <div className="mb-4">
                    <div className="bg-[#111] rounded-full h-1.5 overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-700 ${
                          resume.ats_score >= 80 ? 'bg-green-500' : resume.ats_score >= 60 ? 'bg-yellow-500' : 'bg-red-500'
                        }`}
                        style={{ width: `${resume.ats_score}%` }}
                      />
                    </div>
                  </div>
                )}

                {/* Tags row */}
                <div className="space-y-2 flex-1">
                  {resume.resume_projects?.length > 0 && (
                    <div className="flex items-center space-x-2">
                      <Rocket size={10} className="text-[#333] shrink-0" />
                      <p className="text-[9px] font-mono text-[#404040] truncate">{resume.resume_projects.slice(0, 3).join(' · ')}{resume.resume_projects.length > 3 && ` +${resume.resume_projects.length - 3}`}</p>
                    </div>
                  )}
                  {resume.resume_skills?.length > 0 && (
                    <div className="flex items-center space-x-2">
                      <Rocket size={10} className="text-[#333] shrink-0" />
                      <p className="text-[9px] font-mono text-[#404040] truncate">{resume.resume_skills.slice(0, 4).join(' · ')}{resume.resume_skills.length > 4 && ` +${resume.resume_skills.length - 4}`}</p>
                    </div>
                  )}
                  <div className="flex items-center space-x-2">
                    <Calendar size={10} className="text-[#333] shrink-0" />
                    <p className="text-[9px] font-mono text-[#333]">{new Date(resume.created_at).toLocaleDateString()}</p>
                  </div>
                </div>

                <button
                  onClick={() => setSelectedResume(resume)}
                  className="mt-6 w-full border border-[#1a1a1a] py-3.5 text-[9px] font-black tracking-[0.25em] hover:bg-white hover:text-black hover:border-white transition-all rounded-xl uppercase"
                >
                  EDIT_METADATA
                </button>
              </div>
            );
          })}
        </div>
      )}

      {selectedResume && (
        <ResumeMetaModal
          resume={selectedResume}
          onSave={handleMetaSaved}
          onClose={() => setSelectedResume(null)}
        />
      )}
    </div>
  );
};

export default ResumeManager;
