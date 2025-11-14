import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import type { ActivityLog } from '../lib/supabase';
import { Activity, RefreshCw } from 'lucide-react';

interface ActivityLogWithDomain extends ActivityLog {
  domains?: { original_domain: string };
}

export default function Monitoring() {
  const [logs, setLogs] = useState<ActivityLogWithDomain[]>([]);
  const [loading, setLoading] = useState(true);
  const [autoRefresh, setAutoRefresh] = useState(true);

  useEffect(() => {
    loadLogs();

    if (autoRefresh) {
      const interval = setInterval(loadLogs, 5000);
      return () => clearInterval(interval);
    }
  }, [autoRefresh]);

  const loadLogs = async () => {
    try {
      const { data, error } = await supabase
        .from('activity_logs')
        .select('*, domains(original_domain)')
        .order('created_at', { ascending: false })
        .limit(100);

      if (error) throw error;
      setLogs(data || []);
    } catch (error) {
      console.error('Error loading logs:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatTimestamp = (timestamp: string) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const seconds = Math.floor(diff / 1000);
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);

    if (seconds < 60) return `${seconds}s ago`;
    if (minutes < 60) return `${minutes}m ago`;
    if (hours < 24) return `${hours}h ago`;
    return date.toLocaleString();
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-cyan-400 text-lg">Loading logs...</div>
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">Activity Monitoring</h1>
          <p className="text-gray-400">Real-time protection events and threat detection</p>
        </div>
        <div className="flex gap-3">
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={autoRefresh}
              onChange={(e) => setAutoRefresh(e.target.checked)}
              className="w-4 h-4 rounded bg-gray-700 border-gray-600 text-cyan-500 focus:ring-cyan-500"
            />
            <span className="text-sm text-gray-300">Auto-refresh</span>
          </label>
          <button onClick={loadLogs} className="btn-secondary flex items-center gap-2">
            <RefreshCw className="w-4 h-4" />
            Refresh
          </button>
        </div>
      </div>

      <div className="glass-card rounded-xl border border-cyan-500/20 overflow-hidden">
        <div className="bg-black/80 border-b border-cyan-500/20 p-4">
          <div className="flex items-center gap-2">
            <Activity className="w-5 h-5 text-cyan-400" />
            <h2 className="text-lg font-bold text-white">Live Activity Feed</h2>
            <div className="ml-auto flex items-center gap-2">
              <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></span>
              <span className="text-sm text-green-400">Live</span>
            </div>
          </div>
        </div>

        <div className="bg-black/50 p-6 font-mono text-sm max-h-[600px] overflow-y-auto terminal-scroll">
          {logs.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-gray-500">No activity logs yet. Protection events will appear here.</p>
            </div>
          ) : (
            <div className="space-y-2">
              {logs.map((log) => (
                <div
                  key={log.id}
                  className="bg-cyan-500/5 border border-cyan-500/20 rounded p-3 hover:border-cyan-500/40 transition-colors"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 space-y-1">
                      <div className="flex items-center gap-3">
                        <span className="text-cyan-400 font-bold">
                          [{formatTimestamp(log.created_at)}]
                        </span>
                        <span className="text-yellow-400">PROTECTION_TRIGGERED</span>
                      </div>
                      <div className="text-gray-300 pl-4">
                        <span className="text-gray-500">Protected:</span>{' '}
                        <span className="text-cyan-400">{log.domains?.original_domain || 'Unknown'}</span>
                      </div>
                      <div className="text-gray-300 pl-4">
                        <span className="text-gray-500">Thief Domain:</span>{' '}
                        <span className="text-red-400">{log.thief_domain}</span>
                      </div>
                      <div className="text-gray-300 pl-4">
                        <span className="text-gray-500">Modules:</span>{' '}
                        <span className="text-purple-400">{log.module_triggered}</span>
                      </div>
                      {log.ip_address && (
                        <div className="text-gray-300 pl-4">
                          <span className="text-gray-500">IP:</span>{' '}
                          <span className="text-orange-400">{log.ip_address}</span>
                        </div>
                      )}
                      {log.user_agent && (
                        <div className="text-gray-300 pl-4 text-xs truncate">
                          <span className="text-gray-500">User Agent:</span>{' '}
                          <span className="text-gray-400">{log.user_agent}</span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="glass-card p-4 rounded-xl border border-cyan-500/20">
          <p className="text-sm text-gray-400 mb-1">Total Events</p>
          <p className="text-2xl font-bold text-white">{logs.length}</p>
        </div>
        <div className="glass-card p-4 rounded-xl border border-cyan-500/20">
          <p className="text-sm text-gray-400 mb-1">Unique Threats</p>
          <p className="text-2xl font-bold text-white">
            {new Set(logs.map((log) => log.thief_domain)).size}
          </p>
        </div>
        <div className="glass-card p-4 rounded-xl border border-cyan-500/20">
          <p className="text-sm text-gray-400 mb-1">Last 24 Hours</p>
          <p className="text-2xl font-bold text-white">
            {
              logs.filter(
                (log) =>
                  new Date(log.created_at).getTime() >
                  Date.now() - 24 * 60 * 60 * 1000
              ).length
            }
          </p>
        </div>
      </div>
    </div>
  );
}
