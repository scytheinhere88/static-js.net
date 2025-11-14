import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { Shield, Globe, Activity, CheckCircle } from 'lucide-react';

export default function Dashboard() {
  const [stats, setStats] = useState({
    totalDomains: 0,
    activeDomains: 0,
    totalLogs: 0,
    todayLogs: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    try {
      const [domainsRes, activeRes, logsRes, todayRes] = await Promise.all([
        supabase.from('domains').select('id', { count: 'exact', head: true }),
        supabase.from('domains').select('id', { count: 'exact', head: true }).eq('status', true),
        supabase.from('activity_logs').select('id', { count: 'exact', head: true }),
        supabase
          .from('activity_logs')
          .select('id', { count: 'exact', head: true })
          .gte('created_at', new Date(new Date().setHours(0, 0, 0, 0)).toISOString()),
      ]);

      setStats({
        totalDomains: domainsRes.count || 0,
        activeDomains: activeRes.count || 0,
        totalLogs: logsRes.count || 0,
        todayLogs: todayRes.count || 0,
      });
    } catch (error) {
      console.error('Error loading stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const statCards = [
    {
      title: 'Total Domains',
      value: stats.totalDomains,
      icon: Globe,
      color: 'cyan',
    },
    {
      title: 'Active Domains',
      value: stats.activeDomains,
      icon: CheckCircle,
      color: 'green',
    },
    {
      title: 'Total Logs',
      value: stats.totalLogs,
      icon: Activity,
      color: 'blue',
    },
    {
      title: "Today's Logs",
      value: stats.todayLogs,
      icon: Shield,
      color: 'purple',
    },
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-cyan-400 text-lg">Loading...</div>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white mb-2">Dashboard</h1>
        <p className="text-gray-400">Welcome to Static-JS Protection Suite Control Panel</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <div key={card.title} className="glass-card p-6 rounded-xl border border-cyan-500/20">
              <div className="flex items-center justify-between mb-4">
                <div className={`p-3 rounded-lg bg-${card.color}-500/10`}>
                  <Icon className={`w-6 h-6 text-${card.color}-400`} />
                </div>
              </div>
              <div>
                <p className="text-gray-400 text-sm mb-1">{card.title}</p>
                <p className="text-3xl font-bold text-white">{card.value}</p>
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-8 glass-card p-6 rounded-xl border border-cyan-500/20">
        <h2 className="text-xl font-bold text-white mb-4">System Information</h2>
        <div className="space-y-3">
          <div className="flex justify-between items-center py-2 border-b border-gray-700">
            <span className="text-gray-400">Version</span>
            <span className="text-white font-mono">v1.1.0</span>
          </div>
          <div className="flex justify-between items-center py-2 border-b border-gray-700">
            <span className="text-gray-400">CDN Endpoint</span>
            <span className="text-cyan-400 font-mono text-sm">cdn.static-js.net</span>
          </div>
          <div className="flex justify-between items-center py-2 border-b border-gray-700">
            <span className="text-gray-400">API Endpoint</span>
            <span className="text-cyan-400 font-mono text-sm">{import.meta.env.VITE_SUPABASE_URL}/functions/v1/validate-api-key</span>
          </div>
          <div className="flex justify-between items-center py-2">
            <span className="text-gray-400">Status</span>
            <span className="text-green-400 flex items-center">
              <span className="w-2 h-2 bg-green-400 rounded-full mr-2 animate-pulse"></span>
              Online
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
