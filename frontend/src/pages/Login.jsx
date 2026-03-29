import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { authService } from '../services/api';
import { Lock, Mail, RotateCcw, ArrowRight } from 'lucide-react';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const response = await authService.login({ email, password });
      localStorage.setItem('token', response.data.access);
      localStorage.setItem('user', JSON.stringify(response.data.user || { email }));
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.detail || 'INVALID_CREDENTIALS');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-black flex items-center justify-center p-6 font-mono">
      <div className="w-full max-w-md bg-[#111111] border border-[#262626] rounded-2xl p-10 shadow-2xl relative overflow-hidden">
        {/* Decorative elements */}
        <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 blur-[60px] -mr-16 -mt-16"></div>
        <div className="absolute bottom-0 left-0 w-32 h-32 bg-white/5 blur-[60px] -ml-16 -mb-16"></div>

        <div className="relative z-10">
          <div className="mb-10">
            <h1 className="text-3xl font-bold tracking-tighter text-white mb-2">SYSTEM_AUTH</h1>
            <p className="text-[10px] text-[#a1a1aa] tracking-[0.2em]">IDENTITY_VERIFICATION_REQUIRED</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <label className="text-[10px] text-[#404040] font-bold tracking-widest uppercase ml-1">USER_IDENTIFIER</label>
              <div className="relative group">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-[#404040] group-focus-within:text-white transition-colors" size={16} />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full bg-black border border-[#262626] rounded-xl py-3 pl-12 pr-4 text-sm text-white focus:border-white focus:outline-none transition-all placeholder:text-[#404040]"
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-[10px] text-[#404040] font-bold tracking-widest uppercase ml-1">ACCESS_KEY</label>
              <div className="relative group">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-[#404040] group-focus-within:text-white transition-colors" size={16} />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-black border border-[#262626] rounded-xl py-3 pl-12 pr-4 text-sm text-white focus:border-white focus:outline-none transition-all placeholder:text-[#404040]"
                  required
                />
              </div>
            </div>

            {error && (
              <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-4 text-[10px] text-red-500 font-bold flex items-center space-x-2">
                <span className="shrink-0 bg-red-500 w-1 h-1 rounded-full animate-pulse"></span>
                <span>ERROR: {error}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-white text-black py-4 rounded-xl text-xs font-bold tracking-[0.2em] uppercase hover:bg-[#e2e2e2] active:scale-[0.98] transition-all flex items-center justify-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed group"
            >
              {loading ? (
                <RotateCcw className="animate-spin" size={16} />
              ) : (
                <>
                  <span>INITIALIZE_SESSION</span>
                  <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
                </>
              )}
            </button>
          </form>

          <div className="mt-10 pt-6 border-t border-[#262626] flex justify-between items-center text-[9px] text-[#404040] font-bold uppercase tracking-widest">
            <p>v0.1.0_BETA</p>
            <p className="hover:text-white cursor-pointer transition-colors">FORGOT_CREDENTIALS?</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
