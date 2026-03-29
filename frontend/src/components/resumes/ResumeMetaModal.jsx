import React, { useState } from 'react';
import { X, Save, RotateCcw, ShieldCheck, Rocket, Plus } from 'lucide-react';
import { resumeService } from '../../services/api';

const TagInput = ({ values, onChange, placeholder }) => {
  const [input, setInput] = useState('');
  const add = () => {
    const val = input.trim();
    if (val && !values.includes(val)) onChange([...values, val]);
    setInput('');
  };
  const remove = (i) => onChange(values.filter((_, idx) => idx !== i));
  return (
    <div className="flex flex-wrap gap-2 p-4 bg-black border border-[#1a1a1a] rounded-2xl min-h-[52px]">
      {values.map((v, i) => (
        <span key={i} className="flex items-center space-x-1.5 bg-[#111] border border-[#262626] text-white text-[10px] font-mono px-3 py-1.5 rounded-xl">
          <span>{v}</span>
          <button type="button" onClick={() => remove(i)} className="text-[#404040] hover:text-white transition-colors">
            <X size={10} />
          </button>
        </span>
      ))}
      <input
        value={input}
        onChange={e => setInput(e.target.value)}
        onKeyDown={e => (e.key === 'Enter' || e.key === ',') && (e.preventDefault(), add())}
        placeholder={placeholder || 'Type & press Enter…'}
        className="bg-transparent outline-none text-white text-[11px] min-w-[120px] placeholder-[#262626]"
      />
    </div>
  );
};

const ResumeMetaModal = ({ resume, onSave, onClose }) => {
  const [form, setForm] = useState({
    name: resume.name || '',
    ats_score: resume.ats_score ?? '',
    resume_projects: resume.resume_projects || [],
    resume_skills: resume.resume_skills || [],
  });
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    try {
      const res = await resumeService.updateResumeMeta(resume.id, form);
      onSave(res.data.resume);
    } catch (e) {
      console.error(e);
    } finally {
      setSaving(false);
    }
  };

  const atsScore = Number(form.ats_score);
  const atsColor = atsScore >= 80 ? 'text-green-400' : atsScore >= 60 ? 'text-yellow-400' : atsScore > 0 ? 'text-red-400' : 'text-[#404040]';
  const atsBg = atsScore >= 80 ? 'bg-green-500' : atsScore >= 60 ? 'bg-yellow-500' : atsScore > 0 ? 'bg-red-500' : 'bg-[#1a1a1a]';

  return (
    <div className="fixed inset-0 bg-black/90 backdrop-blur-xl z-50 flex items-center justify-center p-4">
      <div className="bg-[#050505] border border-[#1a1a1a] w-full max-w-2xl rounded-3xl shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex justify-between items-center border-b border-[#1a1a1a] p-8">
          <div>
            <h2 className="text-lg font-black tracking-tighter text-white">RESUME_METADATA_EDITOR</h2>
            <p className="text-[9px] font-mono text-[#404040] tracking-widest mt-1 truncate max-w-xs">{resume.original_file_path?.split('/').pop() || resume.name}</p>
          </div>
          <button onClick={onClose} className="text-[#404040] hover:text-white transition-colors"><X size={22} /></button>
        </div>

        <div className="p-10 space-y-8">
          {/* Display Name */}
          <div className="space-y-2">
            <label className="text-[9px] font-black text-[#404040] tracking-[0.2em] font-mono uppercase">DISPLAY_NAME</label>
            <input
              value={form.name}
              onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
              placeholder="Resume Label"
              className="w-full bg-black border border-[#1a1a1a] px-5 py-3.5 text-white text-xs rounded-xl outline-none focus:border-white/30 transition-all"
            />
          </div>

          {/* ATS Score */}
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <label className="text-[9px] font-black text-[#404040] tracking-[0.2em] font-mono uppercase flex items-center space-x-2">
                <ShieldCheck size={12} className="text-[#404040]" />
                <span>ATS_COMPATIBILITY_SCORE</span>
              </label>
              <span className={`text-2xl font-black font-mono ${atsColor}`}>
                {form.ats_score !== '' ? `${form.ats_score}%` : '--'}
              </span>
            </div>
            <input
              type="range"
              min="0"
              max="100"
              value={form.ats_score || 0}
              onChange={e => setForm(f => ({ ...f, ats_score: Number(e.target.value) }))}
              className="w-full accent-white h-1 rounded-full"
            />
            <div className="bg-black border border-[#1a1a1a] rounded-2xl overflow-hidden h-2">
              <div
                className={`h-full transition-all duration-500 rounded-2xl ${atsBg}`}
                style={{ width: `${form.ats_score || 0}%` }}
              />
            </div>
            <div className="flex justify-between text-[8px] font-mono text-[#333]">
              <span>LOW</span><span>MEDIUM</span><span>HIGH</span>
            </div>
          </div>

          {/* Projects in resume */}
          <div className="space-y-3">
            <label className="text-[9px] font-black text-[#404040] tracking-[0.2em] font-mono uppercase flex items-center space-x-2">
              <Rocket size={12} className="text-[#404040]" />
              <span>PROJECTS_IN_THIS_RESUME</span>
            </label>
            <p className="text-[8px] text-[#333] font-mono">List the project names featured in this physical PDF</p>
            <TagInput
              values={form.resume_projects}
              onChange={v => setForm(f => ({ ...f, resume_projects: v }))}
              placeholder="Project name, press Enter…"
            />
          </div>

          <div className="space-y-3">
            <label className="text-[9px] font-black text-[#404040] tracking-[0.2em] font-mono uppercase flex items-center space-x-2">
              <Rocket size={12} className="text-[#404040]" />
              <span>TECH_STACK_IN_THIS_RESUME</span>
            </label>
            <TagInput
              values={form.resume_skills}
              onChange={v => setForm(f => ({ ...f, resume_skills: v }))}
              placeholder="Skill / technology, press Enter…"
            />
          </div>
        </div>

        <div className="border-t border-[#1a1a1a] p-8 flex space-x-4">
          <button onClick={onClose} className="flex-1 bg-transparent border border-[#1a1a1a] text-[#404040] py-3.5 rounded-xl text-[10px] font-bold tracking-widest hover:text-white hover:border-white transition-all uppercase">
            ABORT
          </button>
          <button
            onClick={handleSave}
            disabled={saving}
            className="flex-1 bg-white text-black py-3.5 rounded-xl text-[10px] font-black tracking-widest hover:bg-[#e5e7eb] transition-all flex items-center justify-center space-x-2 shadow-lg disabled:opacity-50 uppercase"
          >
            {saving ? <RotateCcw size={14} className="animate-spin" /> : <Save size={14} />}
            <span>{saving ? 'SAVING...' : 'COMMIT_META'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default ResumeMetaModal;
