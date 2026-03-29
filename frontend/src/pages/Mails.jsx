import React, { useState, useEffect } from 'react';
import { 
  ChevronRight, FileText, User, Building2, Briefcase, Sparkles,
  ArrowRight, Trash2, Pencil, ShieldCheck, Rocket
} from 'lucide-react';
import { aiService, communicationService, resumeService, applicationService } from '../services/api';
import Modal from '../components/Modal';

const Send = (props) => (
  <svg {...props} width={props.size} height={props.size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>
);
const History = (props) => (
  <svg {...props} width={props.size} height={props.size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/><path d="M12 7v5l4 2"/></svg>
);
const RotateCcw = (props) => (
  <svg {...props} width={props.size} height={props.size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M1 4v6h6"/><path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10"/></svg>
);
const Plus = (props) => (
  <svg {...props} width={props.size} height={props.size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
);
const Copy = (props) => (
  <svg {...props} width={props.size} height={props.size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>
);
const Check = (props) => (
  <svg {...props} width={props.size} height={props.size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
);
const ChevronDown = (props) => (
  <svg {...props} width={props.size} height={props.size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="6 9 12 15 18 9"/></svg>
);
const ChevronUp = (props) => (
  <svg {...props} width={props.size} height={props.size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="18 15 12 9 6 15"/></svg>
);

const Calendar = (props) => (
  <svg {...props} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>
  </svg>
);

// ─── Checkbox group ───────────────────────────────────────────────────────────
const CheckList = ({ title, icon: Icon, items, selected, onToggle, emptyMsg }) => {
  const [open, setOpen] = useState(true);
  return (
    <div className="bg-black border border-[#1a1a1a] rounded-2xl overflow-hidden">
      <button
        type="button"
        onClick={() => setOpen(o => !o)}
        className="w-full flex justify-between items-center px-5 py-3.5 text-left hover:bg-white/[0.02] transition-colors"
      >
        <div className="flex items-center space-x-2">
          <Icon size={12} className="text-[#404040]" />
          <span className="text-[9px] font-black tracking-[0.2em] text-[#505050] font-mono uppercase">{title}</span>
        </div>
        {open ? <ChevronUp size={12} className="text-[#404040]" /> : <ChevronDown size={12} className="text-[#404040]" />}
      </button>
      {open && (
        <div className="px-5 pb-4 space-y-2 max-h-36 overflow-y-auto">
          {items.length === 0 ? (
            <p className="text-[9px] font-mono text-[#262626] py-2">{emptyMsg}</p>
          ) : items.map((item, i) => (
            <label key={i} className="flex items-center space-x-3 cursor-pointer group">
              <div className={`w-4 h-4 rounded border flex items-center justify-center transition-all ${selected.includes(item) ? 'bg-white border-white' : 'border-[#262626] group-hover:border-[#404040]'}`} onClick={() => onToggle(item)}>
                {selected.includes(item) && <Check size={10} className="text-black" />}
              </div>
              <span className="text-[10px] font-mono text-[#a1a1aa] group-hover:text-white transition-colors">{item}</span>
            </label>
          ))}
        </div>
      )}
    </div>
  );
};

const Mails = () => {
  const [view, setView] = useState('new');
  const [history, setHistory] = useState([]);
  const [pdfResumes, setPdfResumes] = useState([]);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [draft, setDraft] = useState('');
  const [customPrompt, setCustomPrompt] = useState('');
  const [copied, setCopied] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentAppId, setCurrentAppId] = useState(null);

  // Profile context selections
  const [selectedProjects, setSelectedProjects] = useState([]);
  const [selectedSkills, setSelectedSkills] = useState([]);

  const [formData, setFormData] = useState({
    recipient: '',
    role: '',
    company: '',
    resume_id: ''
  });

  const [statusFormData, setStatusFormData] = useState({ status: '' });
  const stages = ['saved', 'applied', 'oa', 'interview', 'rejected', 'offer'];

  useEffect(() => {
    fetchHistory();
    fetchResumes();
    fetchProfile();
  }, []);

  const fetchHistory = async () => {
    try { const r = await communicationService.getMails(); setHistory(r.data); }
    catch (e) { console.error(e); }
  };

  const fetchResumes = async () => {
    try { const r = await resumeService.getResumes(false); setPdfResumes(r.data); }
    catch (e) { console.error(e); }
  };

  const fetchProfile = async () => {
    try {
      const r = await resumeService.getProfile();
      if (r.data) setProfile(r.data);
    } catch (e) { console.error(e); }
  };

  // Derived profile data
  const pd = profile?.parsed_data || {};
  const profileProjects = (pd.projects || []).map(p => p.name).filter(Boolean);
  const profileSkills = pd.skills || [];
  const profileName = pd.full_name || '';
  const profileEmail = pd.email || '';
  const profileGithub = (pd.links || []).find(l => l.label?.toLowerCase().includes('github'))?.url || '';
  const profileLinkedin = (pd.links || []).find(l => l.label?.toLowerCase().includes('linkedin'))?.url || '';

  const toggleProject = (item) => setSelectedProjects(p => p.includes(item) ? p.filter(x => x !== item) : [...p, item]);
  const toggleSkill = (item) => setSelectedSkills(p => p.includes(item) ? p.filter(x => x !== item) : [...p, item]);

  const buildContext = (isRegen) => {
    const projectsContext = selectedProjects.length > 0 ? `\nKey Projects to highlight: ${selectedProjects.join(', ')}` : '';
    const skillsContext = selectedSkills.length > 0 ? `\nTech Stack / Skills: ${selectedSkills.join(', ')}` : '';
    const contactContext = profileName ? `\nSender Name: ${profileName}` : '';
    const githubContext = profileGithub ? `\nGitHub: ${profileGithub}` : '';
    const linkedinContext = profileLinkedin ? `\nLinkedIn: ${profileLinkedin}` : '';
    return `
      Recipient: ${formData.recipient}
      Role: ${formData.role}
      Company: ${formData.company}${contactContext}${githubContext}${linkedinContext}${projectsContext}${skillsContext}
      ${isRegen && customPrompt ? `\nRefinement instruction: ${customPrompt}` : ''}
    `;
  };

  const handleGenerate = async (e, isRegen = false) => {
    if (e) e.preventDefault();
    setLoading(true);
    try {
      const r = await aiService.generateMessage({ context: buildContext(isRegen) });
      setDraft(r.data.message);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  const handleSend = async () => {
    if (!draft) return;
    setSaving(true);
    try {
      await communicationService.saveMail({
        ...formData,
        content: draft,
        resume: formData.resume_id || null,
        is_sent: true,
        message_type: 'referral'
      });
      fetchHistory();
      setView('history');
    } catch (e) { console.error(e); }
    finally { setSaving(false); }
  };

  const handleDeleteMail = async (id) => {
    if (!window.confirm('ARE_YOU_SURE?')) return;
    try { await communicationService.deleteMail(id); fetchHistory(); }
    catch (e) { console.error(e); }
  };

  const handleOpenStatusModal = (appId, currentStatus) => {
    setCurrentAppId(appId);
    setStatusFormData({ status: currentStatus });
    setIsModalOpen(true);
  };

  const handleUpdateStatus = async (e) => {
    e.preventDefault();
    try {
      await applicationService.updateApplication(currentAppId, statusFormData);
      setIsModalOpen(false);
      fetchHistory();
    } catch (e) { console.error(e); }
  };

  const copyToClipboard = (content) => {
    navigator.clipboard.writeText(content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case 'offer': return 'text-green-500';
      case 'applied': return 'text-[#e2e2e2]';
      case 'rejected': return 'text-red-500';
      default: return 'text-[#404040]';
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      {/* Title bar */}
      <div className="flex justify-between items-end border-b border-[#1a1a1a] pb-6">
        <div>
          <h1 className="text-3xl font-black tracking-tighter text-[#e2e2e2] italic uppercase font-mono">COMM_CENTER</h1>
          <p className="text-[10px] text-[#404040] mt-1 font-mono tracking-[0.2em] uppercase italic">
            AI_ASSISTED_OUTREACH // {view.toUpperCase()}_VIEW
          </p>
        </div>
        <div className="flex bg-[#050505] p-1.5 rounded-2xl border border-[#1a1a1a] shadow-2xl">
          {[['new', Plus, 'NEW_DRAFT'], ['history', History, 'LOG_HISTORY']].map(([v, Icon, label]) => (
            <button
              key={v}
              onClick={() => setView(v)}
              className={`flex items-center space-x-2 px-6 py-2.5 rounded-xl text-[10px] font-bold tracking-widest transition-all ${view === v ? 'bg-[#e2e2e2] text-black shadow-lg scale-105' : 'text-[#404040] hover:text-[#e2e2e2]'}`}
            >
              <Icon size={14} />
              <span>{label}</span>
            </button>
          ))}
        </div>
      </div>

      {view === 'new' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">

          {/* ─── LEFT: Form ─────────────────────────────────────────────── */}
          <div className="lg:col-span-5 space-y-6">

            {/* Target info */}
            <div className="bg-[#050505] border border-[#1a1a1a] p-8 rounded-3xl shadow-2xl relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 blur-3xl -mr-16 -mt-16" />
              <form onSubmit={e => handleGenerate(e)} className="space-y-6 relative z-10">
                <div className="space-y-4">
                  {/* Recipient */}
                  <div className="space-y-2">
                    <label className="text-[9px] font-bold text-[#404040] tracking-widest uppercase font-mono italic">RECIPIENT_ENTITY</label>
                    <div className="relative">
                      <User className="absolute left-4 top-1/2 -translate-y-1/2 text-[#262626]" size={14} />
                      <input
                        type="text"
                        placeholder="Hiring Manager / Recruiter"
                        className="w-full bg-black border border-[#1a1a1a] rounded-xl px-12 py-3.5 text-xs text-white placeholder-[#262626] focus:border-white transition-all outline-none font-mono italic"
                        value={formData.recipient}
                        onChange={e => setFormData({ ...formData, recipient: e.target.value })}
                        required
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    {/* Role */}
                    <div className="space-y-2">
                      <label className="text-[9px] font-bold text-[#404040] tracking-widest uppercase font-mono italic">ROLE_SPEC</label>
                      <div className="relative">
                        <Briefcase className="absolute left-4 top-1/2 -translate-y-1/2 text-[#262626]" size={14} />
                        <input
                          type="text"
                          placeholder="SWE"
                          className="w-full bg-black border border-[#1a1a1a] rounded-xl px-12 py-3.5 text-xs text-white placeholder-[#262626] focus:border-white transition-all outline-none font-mono italic"
                          value={formData.role}
                          onChange={e => setFormData({ ...formData, role: e.target.value })}
                          required
                        />
                      </div>
                    </div>
                    {/* Company */}
                    <div className="space-y-2">
                      <label className="text-[9px] font-bold text-[#404040] tracking-widest uppercase font-mono italic">COMPANY_ID</label>
                      <div className="relative">
                        <Building2 className="absolute left-4 top-1/2 -translate-y-1/2 text-[#262626]" size={14} />
                        <input
                          type="text"
                          placeholder="Google"
                          className="w-full bg-black border border-[#1a1a1a] rounded-xl px-12 py-3.5 text-xs text-white placeholder-[#262626] focus:border-white transition-all outline-none font-mono italic"
                          value={formData.company}
                          onChange={e => setFormData({ ...formData, company: e.target.value })}
                          required
                        />
                      </div>
                    </div>
                  </div>

                  {/* Attach PDF resume */}
                  <div className="space-y-2">
                    <label className="text-[9px] font-bold text-[#404040] tracking-widest uppercase font-mono italic">ATTACH_RESUME_PDF</label>
                    <div className="relative">
                      <FileText className="absolute left-4 top-1/2 -translate-y-1/2 text-[#262626]" size={14} />
                      <select
                        className="w-full bg-black border border-[#1a1a1a] rounded-xl px-12 py-3.5 text-xs text-white focus:border-white transition-all outline-none font-mono appearance-none italic"
                        value={formData.resume_id}
                        onChange={e => setFormData({ ...formData, resume_id: e.target.value })}
                      >
                        <option value="">NONE_SELECTED</option>
                        {pdfResumes.map(r => (
                          <option key={r.id} value={r.id}>{r.name || r.original_file_path?.split('/').pop()}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-[#e2e2e2] text-black py-4 rounded-2xl text-[10px] font-black tracking-[0.3em] uppercase hover:bg-white transition-all flex items-center justify-center space-x-3 disabled:opacity-50 shadow-[0_0_30px_rgba(255,255,255,0.05)] active:scale-95 italic"
                >
                  {loading ? <RotateCcw className="animate-spin" size={16} /> : <><Sparkles size={16} /><span>GENERATE_DRAFT</span></>}
                </button>
              </form>
            </div>

            {/* ─── Profile Context Panel ─────────────────────────────────── */}
            <div className="bg-[#050505] border border-[#1a1a1a] p-6 rounded-3xl shadow-xl space-y-4">
              <div className="flex items-center space-x-2 mb-2">
                <div className="w-1.5 h-1.5 bg-purple-500 rounded-full animate-pulse" />
                <span className="text-[9px] font-black tracking-[0.25em] text-[#505050] font-mono uppercase">PROFILE_CONTEXT_INJECTOR</span>
              </div>

              {!profile ? (
                <div className="text-center py-6 space-y-2">
                  <p className="text-[9px] font-mono text-[#262626]">NO_PROFILE_NODE_DETECTED</p>
                  <a href="/profile" className="text-[9px] font-bold text-white underline underline-offset-2 hover:text-[#a1a1aa]">
                    → Build your Profile first
                  </a>
                </div>
              ) : (
                <>
                  {/* Auto-filled contact */}
                  {(profileName || profileEmail) && (
                    <div className="bg-black border border-[#1a1a1a] rounded-xl px-5 py-3 space-y-1">
                      <p className="text-[8px] font-mono text-[#333] tracking-widest uppercase">AUTO_FILLED_FROM_PROFILE</p>
                      {profileName && <p className="text-[10px] font-mono text-white">{profileName}</p>}
                      {profileEmail && <p className="text-[9px] font-mono text-[#404040]">{profileEmail}</p>}
                      {profileLinkedin && <p className="text-[9px] font-mono text-[#404040] truncate">{profileLinkedin}</p>}
                    </div>
                  )}

                  <CheckList
                    title="SELECT_PROJECTS"
                    icon={Rocket}
                    items={profileProjects}
                    selected={selectedProjects}
                    onToggle={toggleProject}
                    emptyMsg="No projects in profile yet"
                  />
                  <CheckList
                    title="SELECT_SKILLS"
                    icon={Rocket}
                    items={profileSkills}
                    selected={selectedSkills}
                    onToggle={toggleSkill}
                    emptyMsg="No skills in profile yet"
                  />
                  {(selectedProjects.length > 0 || selectedSkills.length > 0) && (
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {[...selectedProjects, ...selectedSkills].map((tag, i) => (
                        <span key={i} className="text-[8px] bg-white/5 border border-white/10 text-white px-2 py-1 rounded-lg font-mono">{tag}</span>
                      ))}
                    </div>
                  )}
                </>
              )}
            </div>
          </div>

          {/* ─── RIGHT: AI Draft Output (editable) ───────────────────────── */}
          <div className="lg:col-span-7 space-y-6">
            <div className="bg-[#050505] border border-[#1a1a1a] p-8 rounded-3xl flex flex-col shadow-2xl">
              <div className="flex justify-between items-center mb-6">
                <div className="flex items-center space-x-3">
                  <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse shadow-[0_0_10px_rgba(34,197,94,0.5)]" />
                  <span className="text-[10px] font-bold text-[#e2e2e2] tracking-widest font-mono italic uppercase">AI_OUTPUT_STREAM</span>
                </div>
                <div className="flex space-x-2">
                  {draft && (
                    <button
                      onClick={() => copyToClipboard(draft)}
                      className="p-2.5 border border-[#1a1a1a] text-[#404040] hover:text-white hover:border-white transition-all rounded-xl bg-black"
                    >
                      {copied ? <Check size={14} /> : <Copy size={14} />}
                    </button>
                  )}
                </div>
              </div>

              {/* Editable textarea or placeholder */}
              <div className="flex-1 relative">
                {draft ? (
                  <textarea
                    value={draft}
                    onChange={e => setDraft(e.target.value)}
                    className="w-full h-full min-h-[320px] bg-black border border-[#111] rounded-2xl p-8 font-mono text-xs text-[#a1a1aa] leading-relaxed resize-none outline-none focus:border-white/10 transition-all italic"
                  />
                ) : (
                  <div className="min-h-[320px] bg-black border border-[#111] rounded-2xl p-8 flex flex-col items-center justify-center space-y-8 text-[#111111] relative overflow-hidden">
                    <Sparkles size={80} className="opacity-10" />
                    <div className="text-center space-y-3">
                      <p className="text-[11px] tracking-[0.4em] uppercase font-black text-[#1a1a1a]">AWAITING_PARAMETERS</p>
                      <p className="text-[9px] tracking-[0.2em] font-mono text-[#111111] uppercase italic">CORE_NEURAL_READY</p>
                    </div>
                    {loading && (
                      <div className="absolute inset-0 bg-black/85 backdrop-blur-sm flex items-center justify-center">
                        <div className="flex flex-col items-center space-y-6">
                          <div className="w-16 h-0.5 bg-white/10 overflow-hidden rounded-full">
                            <div className="w-full h-full bg-white animate-pulse" />
                          </div>
                          <p className="text-[10px] font-black tracking-[0.5em] animate-pulse text-white uppercase font-mono italic">PROCESSING_DATA</p>
                        </div>
                      </div>
                    )}
                  </div>
                )}
                {loading && draft && (
                  <div className="absolute inset-0 bg-black/85 backdrop-blur-sm flex items-center justify-center rounded-2xl">
                    <p className="text-[10px] font-black tracking-[0.5em] animate-pulse text-white uppercase font-mono italic">REGENERATING...</p>
                  </div>
                )}
              </div>

              {draft && (
                <div className="mt-8 space-y-6 border-t border-[#1a1a1a] pt-8 animate-in slide-in-from-bottom duration-300">
                  <div className="flex space-x-4">
                    <input
                      type="text"
                      placeholder="Refine: make it shorter, add more projects…"
                      className="flex-1 bg-black border border-[#1a1a1a] rounded-xl px-6 py-4 text-xs text-white placeholder-[#262626] focus:border-white transition-all outline-none font-mono italic"
                      value={customPrompt}
                      onChange={e => setCustomPrompt(e.target.value)}
                    />
                    <button
                      onClick={() => handleGenerate(null, true)}
                      className="bg-black border border-[#1a1a1a] text-white px-8 py-4 rounded-xl text-[10px] font-bold tracking-widest hover:border-white transition-all flex items-center space-x-2 active:scale-95 uppercase font-mono italic"
                    >
                      <RotateCcw size={14} />
                      <span>REGEN</span>
                    </button>
                  </div>
                  <button
                    onClick={handleSend}
                    disabled={saving}
                    className="w-full bg-[#e2e2e2] text-black py-5 rounded-2xl text-[11px] font-black tracking-[0.3em] uppercase hover:bg-white transition-all flex items-center justify-center space-x-3 shadow-[0_0_50px_rgba(255,255,255,0.05)] active:scale-95 italic"
                  >
                    {saving ? <RotateCcw className="animate-spin" size={16} /> : (
                      <><span>COMMIT_AND_LOG</span><ArrowRight size={18} /></>
                    )}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      ) : (
        /* History view — unchanged in structure */
        <div className="space-y-6 max-w-5xl mx-auto pb-12">
          {history.length > 0 ? (
            history.map((msg) => (
              <div key={msg.id} className="bg-[#050505] border border-[#1a1a1a] p-10 rounded-[2.5rem] transition-all group relative overflow-hidden hover:border-white/10 shadow-2xl">
                <div className="flex justify-between items-start mb-8">
                  <div className="space-y-4">
                    <div className="flex items-center space-x-5">
                      <span className="bg-[#e2e2e2] text-black text-[9px] font-black px-4 py-1.5 tracking-[0.2em] rounded-full uppercase italic">{msg.message_type}</span>
                      <p className="text-[13px] font-black text-white uppercase tracking-[0.2em] font-mono italic">{msg.recipient} @ {msg.company}</p>
                    </div>
                    <div className="flex flex-wrap items-center gap-6 text-[10px] text-[#404040] font-mono tracking-widest uppercase italic">
                      <div className="flex items-center space-x-2.5">
                        <Briefcase size={14} className="text-[#262626]" />
                        <span className="text-[#a1a1aa] font-bold">{msg.role}</span>
                      </div>
                      <div className="flex items-center space-x-2.5">
                        <Calendar size={14} className="text-[#262626]" />
                        <span>{new Date(msg.created_at).toLocaleString()}</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center space-x-4">
                    {msg.application && (
                      <div className="flex items-center bg-white/[0.02] border border-white/5 rounded-2xl px-6 py-2.5 space-x-5">
                        <div className="flex flex-col">
                          <span className="text-[8px] text-[#404040] font-black tracking-widest uppercase italic mb-0.5 font-mono">APP_STATUS</span>
                          <span className={`text-[10px] font-black tracking-[0.2em] uppercase font-mono ${getStatusColor(msg.application_status)}`}>
                            {msg.application_status}
                          </span>
                        </div>
                        <button onClick={() => handleOpenStatusModal(msg.application, msg.application_status)} className="p-2 hover:bg-white/10 text-[#404040] hover:text-white transition-all rounded-xl">
                          <Pencil size={14} />
                        </button>
                      </div>
                    )}
                    <button onClick={() => copyToClipboard(msg.content)} className="p-3.5 bg-black border border-[#1a1a1a] text-[#404040] hover:text-white hover:border-white transition-all rounded-2xl">
                      <Copy size={18} />
                    </button>
                    <button onClick={() => handleDeleteMail(msg.id)} className="p-3.5 bg-black border border-[#1a1a1a] text-[#404040] hover:text-red-500 hover:border-red-500/50 transition-all rounded-2xl">
                      <Trash2 size={18} />
                    </button>
                  </div>
                </div>
                <div className="bg-black border border-[#111111] p-10 font-mono text-[11px] text-[#a1a1aa] leading-relaxed whitespace-pre-wrap rounded-[1.5rem] relative overflow-hidden italic shadow-inner">
                  <div className="absolute top-0 right-0 p-6 opacity-[0.03]"><ShieldCheck size={80} /></div>
                  {msg.content}
                </div>
              </div>
            ))
          ) : (
            <div className="py-24 flex flex-col items-center justify-center text-[#111111] space-y-10">
              <div className="relative">
                <History size={100} className="opacity-10" />
                <Sparkles size={32} className="absolute -top-4 -right-4 opacity-20 animate-pulse text-white" />
              </div>
              <div className="text-center space-y-4">
                <p className="text-sm font-black tracking-[0.6em] uppercase text-white/5 italic">ARCHIVE_NULL_DATA</p>
                <p className="text-[11px] tracking-[0.3em] font-mono text-[#1a1a1a] uppercase italic">REINITIATE_PROTOCOL_FOR_HISTORY_LOGGING</p>
              </div>
              <button onClick={() => setView('new')} className="bg-[#e2e2e2] text-black px-12 py-4 rounded-[1.25rem] text-[11px] font-black tracking-[0.3em] uppercase hover:bg-white transition-all flex items-center space-x-4 shadow-[0_0_30px_rgba(255,255,255,0.05)] active:scale-95 italic">
                <Plus size={16} /><span>START_FIRST_SESSION</span>
              </button>
            </div>
          )}
        </div>
      )}

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="SYNCHRONIZE_APPLICATION_STAGE">
        <form onSubmit={handleUpdateStatus} className="space-y-6 p-2">
          <div className="space-y-3">
            <label className="text-[10px] font-black text-[#404040] uppercase tracking-[0.3em] font-mono italic">TARGET_STAGE</label>
            <div className="relative">
              <select
                className="w-full bg-black border border-[#1a1a1a] rounded-2xl px-6 py-4 text-xs text-white focus:border-white outline-none transition-all font-mono appearance-none uppercase italic font-bold"
                value={statusFormData.status}
                onChange={e => setStatusFormData({ status: e.target.value })}
              >
                {stages.map(s => <option key={s} value={s}>{s.toUpperCase()}</option>)}
              </select>
              <ChevronRight size={16} className="absolute right-6 top-1/2 -translate-y-1/2 text-[#404040] rotate-90" />
            </div>
          </div>
          <div className="pt-6 flex space-x-5">
            <button type="button" onClick={() => setIsModalOpen(false)} className="flex-1 bg-transparent border border-[#1a1a1a] text-[#404040] py-4 rounded-2xl text-[10px] font-bold tracking-[0.2em] transition-all hover:text-white hover:border-white uppercase italic">
              ABORT
            </button>
            <button type="submit" className="flex-1 bg-[#e2e2e2] text-black py-4 rounded-2xl text-[10px] font-black tracking-[0.2em] transition-all hover:bg-white uppercase shadow-[0_0_40px_rgba(255,255,255,0.05)] italic">
              CONFIRM_UPDATE
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default Mails;
