import React, { useState, useEffect } from 'react';
import {
  Plus, Trash2, Sparkles, X, Save, RotateCcw,
  User, Link, GraduationCap, Briefcase, Rocket
} from 'lucide-react';
import { resumeService, aiService } from '../services/api';

// ─── Tag Input (dynamic skills) ──────────────────────────────────────────────
const TagInput = ({ values, onChange }) => {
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
          <button onClick={() => remove(i)} className="text-[#404040] hover:text-white transition-colors"><X size={10} /></button>
        </span>
      ))}
      <input
        value={input}
        onChange={e => setInput(e.target.value)}
        onKeyDown={e => (e.key === 'Enter' || e.key === ',') && (e.preventDefault(), add())}
        placeholder="Type & press Enter…"
        className="bg-transparent outline-none text-white text-[11px] min-w-[120px] placeholder-[#262626]"
      />
    </div>
  );
};

// ─── AI Refine Button ─────────────────────────────────────────────────────────
const AIButton = ({ loading, onClick }) => (
  <button
    type="button"
    onClick={onClick}
    disabled={loading}
    className="flex items-center space-x-1.5 text-[8px] font-black tracking-[0.2em] text-white bg-black border border-[#1a1a1a] px-3 py-1.5 rounded-lg hover:border-white/40 transition-all disabled:opacity-40"
  >
    <Sparkles size={10} className={loading ? 'animate-pulse text-yellow-400' : ''} />
    <span>{loading ? 'AI...' : 'AI_REFINE'}</span>
  </button>
);

// ─── Section Header ───────────────────────────────────────────────────────────
const SectionHeader = ({ num, label, onAdd, addLabel }) => (
  <div className="flex justify-between items-center mb-6">
    <div className="flex items-center space-x-3">
      <span className="text-[#333] font-mono text-[10px]">{num}_</span>
      <h2 className="text-[11px] font-black tracking-[0.25em] text-[#707070] font-mono uppercase">{label}</h2>
    </div>
    {onAdd && (
      <button
        type="button"
        onClick={onAdd}
        className="flex items-center space-x-1.5 bg-white/5 border border-white/10 text-white px-4 py-2 rounded-xl text-[9px] font-bold tracking-widest hover:bg-white hover:text-black transition-all"
      >
        <Plus size={12} />
        <span>{addLabel || 'ADD'}</span>
      </button>
    )}
  </div>
);

// ─── Main Component ───────────────────────────────────────────────────────────
const MyProfile = () => {
  const empty = {
    name: 'My Profile',
    is_manual: true,
    parsed_data: {
      full_name: '',
      email: '',
      phone: '',
      summary: '',
      links: [
        { label: 'GitHub', url: '' },
        { label: 'LinkedIn', url: '' },
        { label: 'LeetCode', url: '' },
      ],
      education: [],
      experience: [],
      projects: [],
      skills: [],
    }
  };

  const [profile, setProfile] = useState(empty);
  const [profileId, setProfileId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [polishing, setPolishing] = useState({});

  useEffect(() => { fetchProfile(); }, []);

  const fetchProfile = async () => {
    setLoading(true);
    try {
      const res = await resumeService.getProfile();
      if (res.data) {
        setProfileId(res.data.id);
        setProfile({ ...res.data, parsed_data: { ...empty.parsed_data, ...res.data.parsed_data } });
      }
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  const update = (path, val) => {
    setProfile(prev => {
      const next = { ...prev, parsed_data: { ...prev.parsed_data } };
      if (path.startsWith('parsed_data.')) {
        next.parsed_data[path.split('.')[1]] = val;
      } else {
        next[path] = val;
      }
      return next;
    });
  };

  const updateItem = (section, idx, key, val) => {
    const arr = [...(profile.parsed_data[section] || [])];
    arr[idx] = key ? { ...arr[idx], [key]: val } : val;
    update(`parsed_data.${section}`, arr);
  };

  const addItem = (section, template) => {
    update(`parsed_data.${section}`, [...(profile.parsed_data[section] || []), template]);
  };

  const removeItem = (section, idx) => {
    update(`parsed_data.${section}`, profile.parsed_data[section].filter((_, i) => i !== idx));
  };

  const polish = async (fieldKey, idx = null, subKey = null) => {
    const pid = idx !== null ? `${fieldKey}-${idx}` : fieldKey;
    setPolishing(p => ({ ...p, [pid]: true }));
    try {
      const raw = idx !== null
        ? (subKey ? profile.parsed_data[fieldKey][idx][subKey] : profile.parsed_data[fieldKey][idx])
        : (typeof profile.parsed_data[fieldKey] === 'string' ? profile.parsed_data[fieldKey] : '');
      if (!raw) return;
      const res = await aiService.polishResumeField({ field_name: fieldKey, content: raw });
      if (idx !== null) {
        updateItem(fieldKey, idx, subKey, res.data.polished_content);
      } else {
        update(`parsed_data.${fieldKey}`, res.data.polished_content);
      }
    } catch (e) { console.error(e); }
    finally { setPolishing(p => ({ ...p, [pid]: false })); }
  };

  const save = async () => {
    setSaving(true);
    try {
      const payload = { ...profile };
      if (profileId) payload.id = profileId;
      const res = await resumeService.saveManualResume(payload);
      const saved = res.data.resume;
      setProfileId(saved.id);
      setProfile({ ...saved, parsed_data: { ...empty.parsed_data, ...saved.parsed_data } });
    } catch (e) { console.error(e); }
    finally { setSaving(false); }
  };

  const pd = profile.parsed_data;

  if (loading) return (
    <div className="flex flex-col items-center justify-center h-80 space-y-4">
      <RotateCcw size={40} className="text-white/20 animate-spin" />
      <p className="text-[10px] font-mono text-[#404040] animate-pulse">LOADING_PROFILE_NODE...</p>
    </div>
  );

  return (
    <div className="space-y-10 animate-in fade-in duration-500 max-w-6xl">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-black tracking-tighter text-white">MY_PROFILE</h1>
          <p className="text-[10px] text-[#404040] font-mono tracking-widest mt-1">
            STRUCTURED_DATA_NODE // Used_as_AI_Context
          </p>
        </div>
        <button
          onClick={save}
          disabled={saving}
          className="flex items-center space-x-3 bg-white text-black px-8 py-3 text-[10px] font-black tracking-[0.2em] rounded-xl hover:bg-[#e5e7eb] transition-all shadow-[0_0_30px_rgba(255,255,255,0.1)] disabled:opacity-50"
        >
          {saving ? <RotateCcw size={14} className="animate-spin" /> : <Save size={14} />}
          <span>{saving ? 'SYNCING...' : 'COMMIT_PROFILE'}</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">

        {/* ── LEFT COLUMN (Contact + Links + Skills) ── */}
        <div className="lg:col-span-4 space-y-8">

          {/* Identity */}
          <div className="bg-[#080808] border border-[#1a1a1a] p-8 rounded-3xl shadow-xl space-y-5">
            <div className="flex items-center space-x-2 mb-4">
              <User size={14} className="text-[#404040]" />
              <span className="text-[10px] font-black tracking-[0.25em] text-[#505050] font-mono">IDENTITY_NODE</span>
            </div>
            {[
              { key: 'full_name', placeholder: 'Full Name', icon: <User size={12} /> },
              { key: 'email', placeholder: 'Email Address', icon: <User size={12} /> },
              { key: 'phone', placeholder: 'Phone Number', icon: <User size={12} /> },
            ].map(({ key, placeholder, icon }) => (
              <div key={key} className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-[#333]">{icon}</span>
                <input
                  type="text"
                  value={pd[key] || ''}
                  onChange={e => update(`parsed_data.${key}`, e.target.value)}
                  placeholder={placeholder}
                  className="w-full bg-black border border-[#1a1a1a] pl-10 pr-4 py-3 text-white text-xs rounded-xl outline-none focus:border-white/30 transition-all placeholder-[#262626]"
                />
              </div>
            ))}
          </div>

          {/* Links */}
          <div className="bg-[#080808] border border-[#1a1a1a] p-8 rounded-3xl shadow-xl">
            <SectionHeader
              num="01"
              label="HYPERLINKS"
              onAdd={() => addItem('links', { label: '', url: '' })}
              addLabel="ADD_LINK"
            />
            <div className="space-y-3">
              {(pd.links || []).map((link, idx) => (
                <div key={idx} className="flex items-center space-x-2">
                  <Link size={12} className="text-[#333] shrink-0" />
                  <input
                    type="text"
                    value={link.label}
                    onChange={e => updateItem('links', idx, 'label', e.target.value)}
                    placeholder="Label"
                    className="w-1/3 bg-black border border-[#1a1a1a] px-3 py-2 text-white text-[10px] rounded-xl outline-none focus:border-white/30"
                  />
                  <input
                    type="text"
                    value={link.url}
                    onChange={e => updateItem('links', idx, 'url', e.target.value)}
                    placeholder="URL"
                    className="flex-1 bg-black border border-[#1a1a1a] px-3 py-2 text-white text-[10px] rounded-xl outline-none focus:border-white/30"
                  />
                  <button onClick={() => removeItem('links', idx)} className="text-[#262626] hover:text-red-500 transition-colors shrink-0">
                    <X size={12} />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Skills */}
          <div className="bg-[#080808] border border-[#1a1a1a] p-8 rounded-3xl shadow-xl">
            <SectionHeader num="02" label="TECH_STACK" />
            <TagInput values={pd.skills || []} onChange={v => update('parsed_data.skills', v)} />
          </div>

          {/* Education */}
          <div className="bg-[#080808] border border-[#1a1a1a] p-8 rounded-3xl shadow-xl">
            <SectionHeader
              num="03"
              label="EDUCATION"
              onAdd={() => addItem('education', { school: '', degree: '', year: '', grade: '' })}
              addLabel="ADD_DEGREE"
            />
            <div className="space-y-4">
              {(pd.education || []).map((edu, idx) => (
                <div key={idx} className="bg-black border border-[#1a1a1a] p-5 rounded-2xl space-y-3 relative group">
                  <input
                    value={edu.school}
                    onChange={e => updateItem('education', idx, 'school', e.target.value)}
                    placeholder="Institution"
                    className="w-full bg-transparent border-none text-white text-[11px] font-bold outline-none"
                  />
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { k: 'degree', ph: 'Degree' },
                      { k: 'year', ph: 'Year' },
                      { k: 'grade', ph: 'CGPA / %' },
                    ].map(({ k, ph }) => (
                      <input
                        key={k}
                        value={edu[k] || ''}
                        onChange={e => updateItem('education', idx, k, e.target.value)}
                        placeholder={ph}
                        className="bg-[#0a0a0a] border border-[#1a1a1a] px-3 py-2 text-white text-[9px] rounded-xl outline-none"
                      />
                    ))}
                  </div>
                  <button
                    onClick={() => removeItem('education', idx)}
                    className="absolute top-2 right-2 text-[#1a1a1a] group-hover:text-red-500 transition-colors"
                  >
                    <Trash2 size={12} />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* ── RIGHT COLUMN (Summary + Experience + Projects) ── */}
        <div className="lg:col-span-8 space-y-8">

          {/* Summary */}
          <div className="bg-[#080808] border border-[#1a1a1a] p-10 rounded-3xl shadow-xl">
            <div className="flex justify-between items-center mb-6">
              <div className="flex items-center space-x-3">
                <span className="text-[#333] font-mono text-[10px]">04_</span>
                <h2 className="text-[11px] font-black tracking-[0.25em] text-[#707070] font-mono uppercase">PROFESSIONAL_SUMMARY</h2>
              </div>
              <AIButton loading={!!polishing['summary']} onClick={() => polish('summary')} />
            </div>
            <textarea
              value={pd.summary || ''}
              onChange={e => update('parsed_data.summary', e.target.value)}
              placeholder="Your one-paragraph professional story…"
              className="w-full bg-black border border-[#1a1a1a] p-6 text-white text-xs min-h-[140px] rounded-2xl outline-none resize-none leading-relaxed focus:border-white/20 transition-all placeholder-[#262626]"
            />
          </div>

          {/* Experience */}
          <div className="bg-[#080808] border border-[#1a1a1a] p-10 rounded-3xl shadow-xl">
            <SectionHeader
              num="05"
              label="EXPERIENCE_LOG"
              onAdd={() => addItem('experience', { company: '', role: '', duration: '', description: '' })}
              addLabel="DEPLOY_ENTITY"
            />
            <div className="space-y-6">
              {(pd.experience || []).map((exp, idx) => (
                <div key={idx} className="bg-black border border-[#1a1a1a] p-8 rounded-3xl space-y-4 relative group hover:border-white/10 transition-all">
                  <div className="grid grid-cols-2 gap-4">
                    {[
                      { k: 'company', ph: 'Company / Entity' },
                      { k: 'role', ph: 'Role / Designation' },
                    ].map(({ k, ph }) => (
                      <div key={k} className="space-y-1">
                        <label className="text-[8px] font-mono text-[#333] tracking-widest uppercase">{k.toUpperCase()}</label>
                        <input
                          value={exp[k] || ''}
                          onChange={e => updateItem('experience', idx, k, e.target.value)}
                          placeholder={ph}
                          className="w-full bg-[#090909] border border-[#1a1a1a] px-4 py-3 text-white text-xs rounded-xl outline-none focus:border-white/20"
                        />
                      </div>
                    ))}
                  </div>
                  <div className="space-y-1">
                    <label className="text-[8px] font-mono text-[#333] tracking-widest uppercase">TIMELINE</label>
                    <input
                      value={exp.duration || ''}
                      onChange={e => updateItem('experience', idx, 'duration', e.target.value)}
                      placeholder="Jan 2023 – Present"
                      className="w-full bg-[#090909] border border-[#1a1a1a] px-4 py-3 text-white text-[10px] rounded-xl outline-none focus:border-white/20"
                    />
                  </div>
                  <div className="flex justify-between items-end gap-3">
                    <div className="flex-1 space-y-1">
                      <label className="text-[8px] font-mono text-[#333] tracking-widest uppercase">DESCRIPTION</label>
                      <textarea
                        value={exp.description || ''}
                        onChange={e => updateItem('experience', idx, 'description', e.target.value)}
                        placeholder="Describe impact and responsibilities…"
                        className="w-full bg-[#090909] border border-[#1a1a1a] px-4 py-3 text-white text-[11px] min-h-[80px] rounded-xl outline-none resize-none leading-relaxed focus:border-white/20"
                      />
                    </div>
                    <AIButton
                      loading={!!polishing[`experience-${idx}`]}
                      onClick={() => polish('experience', idx, 'description')}
                    />
                  </div>
                  <button
                    onClick={() => removeItem('experience', idx)}
                    className="absolute -top-3 -right-3 w-7 h-7 bg-black border border-red-900/30 text-red-500 rounded-lg flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all hover:bg-red-500 hover:text-white"
                  >
                    <Trash2 size={12} />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-[#080808] border border-[#1a1a1a] p-10 rounded-3xl shadow-xl">
            <SectionHeader
              num="06"
              label="SPECIAL_OPS_PROJECTS"
              onAdd={() => addItem('projects', { name: '', description: '', link: '', tech: [] })}
              addLabel="INIT_PROJECT"
            />
            <div className="space-y-6">
              {(pd.projects || []).map((proj, idx) => (
                <div key={idx} className="bg-black border border-[#1a1a1a] p-8 rounded-3xl space-y-4 relative group hover:border-white/10 transition-all">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-[8px] font-mono text-[#333] tracking-widest uppercase">PROJECT_NAME</label>
                      <input
                        value={proj.name || ''}
                        onChange={e => updateItem('projects', idx, 'name', e.target.value)}
                        placeholder="Operation Codename"
                        className="w-full bg-[#090909] border border-[#1a1a1a] px-4 py-3 text-white text-xs rounded-xl outline-none focus:border-white/20"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[8px] font-mono text-[#333] tracking-widest uppercase">DEPLOYMENT_URL</label>
                      <input
                        value={proj.link || ''}
                        onChange={e => updateItem('projects', idx, 'link', e.target.value)}
                        placeholder="https://…"
                        className="w-full bg-[#090909] border border-[#1a1a1a] px-4 py-3 text-white text-[10px] rounded-xl outline-none focus:border-white/20"
                      />
                    </div>
                  </div>
                  <div className="space-y-1">
                    <label className="text-[8px] font-mono text-[#333] tracking-widest uppercase">TECH_STACK</label>
                    <TagInput
                      values={proj.tech || []}
                      onChange={v => updateItem('projects', idx, 'tech', v)}
                    />
                  </div>
                  <div className="flex justify-between items-end gap-3">
                    <div className="flex-1 space-y-1">
                      <label className="text-[8px] font-mono text-[#333] tracking-widest uppercase">DESCRIPTION</label>
                      <textarea
                        value={proj.description || ''}
                        onChange={e => updateItem('projects', idx, 'description', e.target.value)}
                        placeholder="What it does, impact, architecture…"
                        className="w-full bg-[#090909] border border-[#1a1a1a] px-4 py-3 text-white text-[11px] min-h-[80px] rounded-xl outline-none resize-none leading-relaxed focus:border-white/20"
                      />
                    </div>
                    <AIButton
                      loading={!!polishing[`projects-${idx}`]}
                      onClick={() => polish('projects', idx, 'description')}
                    />
                  </div>
                  <button
                    onClick={() => removeItem('projects', idx)}
                    className="absolute -top-3 -right-3 w-7 h-7 bg-black border border-red-900/30 text-red-500 rounded-lg flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all hover:bg-red-500 hover:text-white"
                  >
                    <Trash2 size={12} />
                  </button>
                </div>
              ))}
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};

export default MyProfile;
