import React, { useState, useEffect } from 'react';
import { Activity, Users, Send, Target, BarChart3 } from 'lucide-react';
import { analyticsService } from '../services/api';

const Analytics = () => {
  const [summary, setSummary] = useState(null);
  const [timeline, setTimeline] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const [summaryRes, timelineRes] = await Promise.all([
          analyticsService.getSummary(),
          analyticsService.getTimeline()
        ]);
        setSummary(summaryRes.data);
        setTimeline(timelineRes.data);
      } catch (error) {
        console.error("FAILED_TO_FETCH_ANALYTICS", error);
      } finally {
        setLoading(false);
      }
    };
    fetchAnalytics();
  }, []);

  const metrics = [
    { label: 'CONVERSION_RATE', value: summary ? `${summary.metrics.conversion_rate}%` : '--.--', change: '+2.1%', icon: Target },
    { label: 'TOTAL_OUTREACH', value: summary ? `${summary.metrics.total_apps}` : '--.--', change: '+18', icon: Send },
    { label: 'RESP_LATENCY', value: summary ? `${summary.metrics.avg_response_days}d` : '--.--', change: '-0.5d', icon: Activity },
    { label: 'ENTITY_REACH', value: '48', change: '+4', icon: Users },
  ];

  const statuses = ['saved', 'applied', 'oa', 'interview', 'offer', 'rejected'];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tighter">SYSTEM_ANALYTICS</h1>
        <p className="text-[10px] text-[#a1a1aa] mt-1">REAL_TIME_STREAM_ACTIVE</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {metrics.map((m, i) => {
          const Icon = m.icon;
          return (
            <div key={i} className="bg-[#111111] border border-[#262626] p-8 group hover:border-white transition-all rounded-2xl shadow-lg">
              <div className="flex justify-between items-start mb-6">
                <div className="p-3 bg-black border border-[#262626] group-hover:border-white transition-colors rounded-xl">
                  <Icon size={18} className="text-white" />
                </div>
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${m.change.startsWith('+') ? 'bg-green-500/10 text-green-500' : 'bg-red-500/10 text-red-500'}`}>
                  {m.change}
                </span>
              </div>
              <p className="text-[10px] text-[#a1a1aa] tracking-[0.3em] mb-2 font-mono">{m.label}</p>
              <p className="text-3xl font-bold text-white tracking-tighter">{m.value}</p>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-[#111111] border border-[#262626] p-10 h-96 flex flex-col rounded-2xl shadow-lg relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 blur-[100px] -mr-32 -mt-32"></div>
          
          <div className="flex justify-between items-center mb-10 relative z-10">
            <h3 className="text-xs font-bold tracking-[0.2em] text-[#a1a1aa]">FUNNEL_VELOCITY</h3>
            <BarChart3 size={18} className="text-[#a1a1aa]" />
          </div>
          <div className="flex-1 flex items-end justify-between space-x-3 relative z-10">
            {statuses.map((status, i) => {
              const count = summary?.funnel[status] || 0;
              const maxCount = Math.max(...Object.values(summary?.funnel || {a:1}));
              const height = (count / (maxCount || 1)) * 100;
              return (
                <div key={i} className="flex-1 bg-[#262626] hover:bg-white transition-all rounded-t-lg cursor-pointer group/bar relative" style={{ height: `${Math.max(height, 5)}%` }}>
                  <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-white text-black text-[8px] px-1 font-bold opacity-0 group-hover/bar:opacity-100 transition-opacity rounded">
                    {count}
                  </div>
                </div>
              );
            })}
          </div>
          <div className="flex justify-between mt-6 text-[9px] text-[#404040] font-mono relative z-10">
            {statuses.map(s => <span key={s}>{s.toUpperCase()}</span>)}
          </div>
        </div>

        <div className="bg-[#111111] border border-[#262626] p-10 h-96 flex flex-col rounded-2xl shadow-lg">
          <h3 className="text-xs font-bold tracking-[0.2em] text-[#a1a1aa] mb-10">TELEMETRY_STREAM</h3>
          <div className="flex-1 font-mono text-[10px] text-[#404040] space-y-3 overflow-hidden">
            {summary?.recent_activity.map((act, i) => (
              <div key={i} className="flex space-x-4 border-l border-[#262626] pl-4">
                <span className="text-blue-500/50">[INF]</span>
                <p className="text-[#a1a1aa] truncate">{act.event} @ {new Date(act.timestamp).toLocaleTimeString()}</p>
              </div>
            ))}
            <p className="text-white animate-pulse mt-6 bg-black p-3 rounded-xl border border-[#262626]">_LISTENING_FOR_EVENTS...</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Analytics;
