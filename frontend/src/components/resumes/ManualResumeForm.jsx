import React, { useState } from 'react';
import { Plus, Trash2, Sparkles, X, Save, GraduationCap, Briefcase, Rocket, Link } from 'lucide-react';
import { resumeService } from '../../services/resumeService';

const ManualResumeForm = ({ resume, onSave, onClose }) => {
  const [formData, setFormData] = useState(resume || {
    name: '',
    is_manual: true,
    parsed_data: {
      summary: '',
      education: [],
      experience: [],
      projects: [],
      skills: [],
      links: [
        { label: 'GitHub', url: '' },
        { label: 'LinkedIn', url: '' }
      ]
    }
  });

  const [loading, setLoading] = useState(false);
  const [polishingField, setPolishingField] = useState(null);

  const handleChange = (path, value) => {
    const newFormData = { ...formData };
    let current = newFormData;
    const keys = path.split('.');
    for (let i = 0; i < keys.length - 1; i++) {
      current = current[keys[i]];
    }
    current[keys[keys.length - 1]] = value;
    setFormData(newFormData);
  };

  const addItem = (field) => {
    const newFormData = { ...formData };
    const newItem = field === 'education' ? { school: '', degree: '', year: '' } : 
                    field === 'experience' ? { company: '', role: '', duration: '', description: '' } :
                    field === 'projects' ? { name: '', description: '', link: '' } : 
                    field === 'links' ? { label: '', url: '' } : '';
    newFormData.parsed_data[field].push(newItem);
    setFormData(newFormData);
  };

  const removeItem = (field, index) => {
    const newFormData = { ...formData };
    newFormData.parsed_data[field].splice(index, 1);
    setFormData(newFormData);
  };

  const handleUpdateItem = (field, index, key, value) => {
    const newFormData = { ...formData };
    if (typeof newFormData.parsed_data[field][index] === 'object' && key !== null) {
      newFormData.parsed_data[field][index][key] = value;
    } else {
      newFormData.parsed_data[field][index] = value;
    }
    setFormData(newFormData);
  };

  const polishField = async (field, index = null) => {
    const polishId = index !== null ? `${field}-${index}` : field;
    setPolishingField(polishId);
    try {
      let content = '';
      if (index !== null) {
        content = formData.parsed_data[field][index].description || formData.parsed_data[field][index];
      } else {
        content = formData.parsed_data[field] || formData.parsed_data[field][field];
      }

      if (!content) return;

      const response = await resumeService.polishResumeField(field, content);
      
      const newFormData = { ...formData };
      if (index !== null) {
        if (typeof newFormData.parsed_data[field][index] === 'object') {
           newFormData.parsed_data[field][index].description = response.polished_content;
        } else {
           newFormData.parsed_data[field][index] = response.polished_content;
        }
      } else {
        newFormData.parsed_data[field] = response.polished_content;
      }
      setFormData(newFormData);
    } catch (error) {
      console.error("Polishing failed", error);
    } finally {
      setPolishingField(null);
    }
  };

  const handleSave = async () => {
    setLoading(true);
    try {
      const data = await resumeService.saveManualResume(formData);
      onSave(data.resume);
    } catch (error) {
      console.error("Save failed", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/95 backdrop-blur-2xl z-50 flex items-center justify-center p-4">
      <div className="bg-[#050505] border border-[#1a1a1a] w-full max-w-5xl max-h-[90vh] overflow-y-auto rounded-3xl shadow-[0_0_100px_rgba(255,255,255,0.05)] custom-scrollbar">
        <div className="sticky top-0 bg-[#050505]/90 backdrop-blur-xl border-b border-[#1a1a1a] p-8 flex justify-between items-center z-20">
          <div className="flex items-center space-x-4">
               <div className="w-10 h-10 bg-white flex items-center justify-center rounded-xl">
                    <Save size={20} className="text-black" />
               </div>
               <div>
                    <h2 className="text-xl font-bold tracking-tighter text-white">RESUME_CORE_ENGINE</h2>
                    <p className="text-[10px] text-[#404040] font-mono tracking-widest uppercase mt-1">Status: Operational // Manual_Input</p>
               </div>
          </div>
          <div className="flex items-center space-x-4">
            <button onClick={onClose} className="p-2 text-[#404040] hover:text-white transition-all hover:scale-110">
              <X size={24} />
            </button>
            <button 
              onClick={handleSave}
              disabled={loading}
              className="bg-white text-black px-10 py-3 text-[10px] font-black tracking-[0.2em] rounded-xl hover:bg-[#e5e7eb] transition-all flex items-center space-x-3 shadow-lg hover:shadow-white/10 disabled:opacity-50"
            >
              {loading ? 'SYNCING...' : (
                <>
                  <Save size={14} />
                  <span>COMMIT_CHANGES</span>
                </>
              )}
            </button>
          </div>
        </div>

        <div className="p-12 space-y-16">
          {/* Header Section */}
          <section className="space-y-4">
               <div className="flex items-center space-x-2 mb-2">
                    <span className="w-2 h-2 bg-white rounded-full animate-pulse"></span>
                    <label className="text-[10px] font-black text-[#404040] tracking-[0.3em] font-mono uppercase">VIRTUAL_PROFILE_IDENTITY</label>
               </div>
               <input 
                type="text" 
                value={formData.name}
                onChange={(e) => handleChange('name', e.target.value)}
                placeholder="PROMPT: Enter Resume Title..."
                className="w-full bg-black border border-[#1a1a1a] p-6 text-white text-lg font-bold tracking-tight focus:border-white/20 transition-all outline-none rounded-2xl shadow-inner placeholder:text-[#262626]"
               />
          </section>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-16">
            {/* Left Column: Summary and Experience */}
            <div className="lg:col-span-8 space-y-16">
                {/* Summary Section */}
                <section className="space-y-6">
                    <div className="flex justify-between items-center">
                        <div className="flex items-center space-x-3">
                            <span className="text-[#404040] font-mono text-[10px]">01_</span>
                            <h3 className="text-xs font-black tracking-[0.2em] text-[#a1a1aa] font-mono uppercase">NEURAL_SUMMARY</h3>
                        </div>
                        <button 
                            onClick={() => polishField('summary')}
                            disabled={polishingField === 'summary'}
                            className="group flex items-center space-x-2 text-[8px] font-black text-white bg-black border border-[#1a1a1a] px-4 py-2 rounded-xl hover:border-white transition-all disabled:opacity-50"
                        >
                            <Sparkles size={12} className={`text-white group-hover:animate-spin ${polishingField === 'summary' ? 'animate-spin' : ''}`} />
                            <span>{polishingField === 'summary' ? 'PROCESSING...' : 'AI_OPTIMIZE'}</span>
                        </button>
                    </div>
                    <textarea 
                        value={formData.parsed_data.summary}
                        onChange={(e) => handleChange('parsed_data.summary', e.target.value)}
                        className="w-full bg-[#0a0a0a] border border-[#1a1a1a] p-8 text-white text-xs min-h-[160px] focus:border-white/20 transition-all outline-none rounded-3xl resize-none leading-relaxed shadow-lg placeholder:text-[#262626]"
                        placeholder="Initialize professional overview protocol..."
                    />
                </section>

                {/* Experience Section */}
                <section className="space-y-8">
                    <div className="flex justify-between items-center">
                         <div className="flex items-center space-x-3">
                            <span className="text-[#404040] font-mono text-[10px]">02_</span>
                            <h3 className="text-xs font-black tracking-[0.2em] text-[#a1a1aa] font-mono uppercase">FIELD_EXPERIENCE</h3>
                        </div>
                        <button 
                            onClick={() => addItem('experience')}
                            className="bg-white/5 border border-white/10 text-white px-4 py-2 rounded-xl text-[9px] font-bold tracking-widest hover:bg-white hover:text-black transition-all flex items-center space-x-2"
                        >
                            <Plus size={12} />
                            <span>DEPLOY_ENTITY</span>
                        </button>
                    </div>
                    <div className="space-y-8">
                    {formData.parsed_data.experience.map((exp, idx) => (
                        <div key={idx} className="bg-black border border-[#1a1a1a] p-8 rounded-3xl space-y-6 relative group hover:border-white/10 transition-all">
                        <div className="grid grid-cols-2 gap-6">
                            <div className="space-y-2">
                                <label className="text-[8px] font-mono text-[#404040] tracking-widest uppercase">CORP_NODE</label>
                                <input 
                                    placeholder="Entity Name"
                                    value={exp.company}
                                    onChange={(e) => handleUpdateItem('experience', idx, 'company', e.target.value)}
                                    className="w-full bg-[#080808] border border-[#1a1a1a] p-4 text-white text-xs rounded-xl outline-none focus:border-white/20"
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-[8px] font-mono text-[#404040] tracking-widest uppercase">DESIGNATION</label>
                                <input 
                                    placeholder="Role / Title"
                                    value={exp.role}
                                    onChange={(e) => handleUpdateItem('experience', idx, 'role', e.target.value)}
                                    className="w-full bg-[#080808] border border-[#1a1a1a] p-4 text-white text-xs rounded-xl outline-none focus:border-white/20"
                                />
                            </div>
                        </div>
                        <div className="flex justify-between items-end gap-6">
                            <div className="flex-1 space-y-2">
                                <label className="text-[8px] font-mono text-[#404040] tracking-widest uppercase">TIMELINE</label>
                                <input 
                                    placeholder="Jan 2020 - Present"
                                    value={exp.duration}
                                    onChange={(e) => handleUpdateItem('experience', idx, 'duration', e.target.value)}
                                    className="w-full bg-[#080808] border border-[#1a1a1a] p-4 text-white text-[10px] rounded-xl outline-none focus:border-white/20"
                                />
                            </div>
                            <button 
                                onClick={() => polishField('experience', idx)}
                                disabled={polishingField === `experience-${idx}`}
                                className="flex items-center space-x-2 text-[8px] font-black text-white bg-[#111] px-5 py-4 rounded-xl border border-white/5 hover:border-white transition-all disabled:opacity-50"
                            >
                                <Sparkles size={12} className={polishingField === `experience-${idx}` ? 'animate-pulse' : ''} />
                                <span>{polishingField === `experience-${idx}` ? 'POLISHING...' : 'AI_REFINE'}</span>
                            </button>
                        </div>
                        <textarea 
                            placeholder="Detail your contributions and impact milestones..."
                            value={exp.description}
                            onChange={(e) => handleUpdateItem('experience', idx, 'description', e.target.value)}
                            className="w-full bg-[#080808] border border-[#1a1a1a] p-6 text-white text-[11px] min-h-[120px] rounded-2xl outline-none resize-none leading-relaxed focus:border-white/20"
                        />
                        <button 
                            onClick={() => removeItem('experience', idx)} 
                            className="absolute -top-3 -right-3 w-8 h-8 bg-black border border-red-900/50 text-red-500 rounded-lg flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all hover:bg-red-500 hover:text-white"
                        >
                            <Trash2 size={14} />
                        </button>
                        </div>
                    ))}
                    </div>
                </section>
            </div>

            {/* Right Column: Skills, Links, Education, Projects */}
            <div className="lg:col-span-4 space-y-16">
                 {/* Links Section */}
                 <section className="space-y-6">
                    <div className="flex justify-between items-center bg-[#0a0a0a] p-4 rounded-2xl border border-[#1a1a1a]">
                        <h3 className="text-[10px] font-black tracking-widest text-[#a1a1aa] font-mono uppercase">HYPERLINKS</h3>
                        <button 
                            onClick={() => addItem('links')}
                            className="text-[#404040] hover:text-white transition-colors"
                        >
                            <Plus size={16} />
                        </button>
                    </div>
                    <div className="space-y-3">
                    {formData.parsed_data.links.map((link, idx) => (
                        <div key={idx} className="flex flex-col space-y-2 bg-[#080808] p-4 border border-[#1a1a1a] rounded-2xl">
                             <div className="flex justify-between items-center">
                                <input 
                                    type="text" 
                                    value={link.label}
                                    onChange={(e) => handleUpdateItem('links', idx, 'label', e.target.value)}
                                    placeholder="Label"
                                    className="bg-transparent border-none text-[10px] font-bold text-white outline-none w-1/2"
                                />
                                <button onClick={() => removeItem('links', idx)} className="text-[#262626] hover:text-red-500 transition-colors">
                                    <X size={12} />
                                </button>
                             </div>
                            <input 
                                type="text" 
                                value={link.url}
                                onChange={(e) => handleUpdateItem('links', idx, 'url', e.target.value)}
                                placeholder="URL"
                                className="w-full bg-black/40 border border-[#1a1a1a] p-3 text-white text-[10px] rounded-xl outline-none focus:border-white/10"
                            />
                        </div>
                    ))}
                    </div>
                </section>

                {/* Skills Section */}
                <section className="space-y-6">
                    <div className="flex justify-between items-center bg-[#0a0a0a] p-4 rounded-2xl border border-[#1a1a1a]">
                        <h3 className="text-[10px] font-black tracking-widest text-[#a1a1aa] font-mono uppercase">TECH_STACK</h3>
                        <button 
                            onClick={() => addItem('skills')}
                            className="text-[#404040] hover:text-white transition-colors"
                        >
                            <Plus size={16} />
                        </button>
                    </div>
                    <div className="flex flex-wrap gap-2">
                    {formData.parsed_data.skills.map((skill, idx) => (
                        <div key={idx} className="flex items-center bg-[#080808] border border-[#1a1a1a] px-4 py-2.5 rounded-xl hover:border-white/20 transition-all">
                        <input 
                            type="text" 
                            value={skill}
                            onChange={(e) => handleUpdateItem('skills', idx, null, e.target.value)}
                            className="bg-transparent border-none text-white text-[10px] font-medium outline-none min-w-[60px]"
                            placeholder="Skill"
                        />
                        <button onClick={() => removeItem('skills', idx)} className="ml-2 text-[#262626] hover:text-white transition-colors">
                            <X size={12} />
                        </button>
                        </div>
                    ))}
                    </div>
                </section>

                {/* Education Section */}
                <section className="space-y-6">
                    <div className="flex justify-between items-center bg-[#0a0a0a] p-4 rounded-2xl border border-[#1a1a1a]">
                        <h3 className="text-[10px] font-black tracking-widest text-[#a1a1aa] font-mono uppercase">ACADEMIA</h3>
                        <button 
                            onClick={() => addItem('education')}
                            className="text-[#404040] hover:text-white transition-colors"
                        >
                            <Plus size={16} />
                        </button>
                    </div>
                    <div className="space-y-4">
                        {formData.parsed_data.education.map((edu, idx) => (
                            <div key={idx} className="bg-[#080808] border border-[#1a1a1a] p-5 rounded-2xl space-y-3 relative group shadow-sm">
                                <input 
                                    placeholder="Institution"
                                    value={edu.school}
                                    onChange={(e) => handleUpdateItem('education', idx, 'school', e.target.value)}
                                    className="w-full bg-black/40 border-none text-white text-[11px] font-bold outline-none"
                                />
                                <div className="grid grid-cols-2 gap-3">
                                    <input 
                                        placeholder="Degree"
                                        value={edu.degree}
                                        onChange={(e) => handleUpdateItem('education', idx, 'degree', e.target.value)}
                                        className="w-full bg-black/40 border border-[#1a1a1a] p-2 text-white text-[9px] rounded-lg outline-none"
                                    />
                                    <input 
                                        placeholder="Year"
                                        value={edu.year}
                                        onChange={(e) => handleUpdateItem('education', idx, 'year', e.target.value)}
                                        className="w-full bg-black/40 border border-[#1a1a1a] p-2 text-white text-[9px] rounded-lg outline-none"
                                    />
                                </div>
                                <button onClick={() => removeItem('education', idx)} className="absolute top-2 right-2 text-[#1a1a1a] group-hover:text-red-500 transition-colors">
                                    <Trash2 size={12} />
                                </button>
                            </div>
                        ))}
                    </div>
                </section>

                {/* Projects Section */}
                <section className="space-y-6">
                    <div className="flex justify-between items-center bg-[#0a0a0a] p-4 rounded-2xl border border-[#1a1a1a]">
                        <h3 className="text-[10px] font-black tracking-widest text-[#a1a1aa] font-mono uppercase">SPECIAL_OPS_PROJECTS</h3>
                        <button 
                            onClick={() => addItem('projects')}
                            className="text-[#404040] hover:text-white transition-colors"
                        >
                            <Plus size={16} />
                        </button>
                    </div>
                    <div className="space-y-4">
                        {formData.parsed_data.projects.map((proj, idx) => (
                            <div key={idx} className="bg-[#080808] border border-[#1a1a1a] p-5 rounded-2xl space-y-3 group transition-all hover:border-white/10 shadow-md">
                                <input 
                                    placeholder="Operation Name"
                                    value={proj.name}
                                    onChange={(e) => handleUpdateItem('projects', idx, 'name', e.target.value)}
                                    className="w-full bg-transparent border-none text-white text-[11px] font-bold outline-none"
                                />
                                <input 
                                    placeholder="Deployment Link"
                                    value={proj.link}
                                    onChange={(e) => handleUpdateItem('projects', idx, 'link', e.target.value)}
                                    className="w-full bg-black/40 border border-[#1a1a1a] p-2 text-white text-[9px] rounded-lg outline-none"
                                />
                                <textarea 
                                    placeholder="Objective description..."
                                    value={proj.description}
                                    onChange={(e) => handleUpdateItem('projects', idx, 'description', e.target.value)}
                                    className="w-full bg-black/40 border border-[#1a1a1a] p-3 text-white text-[10px] min-h-[60px] rounded-xl outline-none resize-none"
                                />
                                <div className="flex justify-between items-center">
                                    <button 
                                        onClick={() => polishField('projects', idx)}
                                        disabled={polishingField === `projects-${idx}`}
                                        className="text-[8px] font-bold text-white flex items-center space-x-2 bg-black px-3 py-1.5 rounded-lg border border-[#1a1a1a] hover:border-white transition-all disabled:opacity-50"
                                    >
                                        <Sparkles size={10} className={polishingField === `projects-${idx}` ? 'animate-pulse' : ''} />
                                        <span>AI_POLISH</span>
                                    </button>
                                    <button onClick={() => removeItem('projects', idx)} className="text-[#1a1a1a] group-hover:text-red-500 transition-colors">
                                        <Trash2 size={12} />
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                </section>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ManualResumeForm;
