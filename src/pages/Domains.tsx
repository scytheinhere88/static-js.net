import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import type { Domain } from '../lib/supabase';
import { Plus, Settings, Code, Trash2, CheckCircle, XCircle } from 'lucide-react';
import GenerateCodeModal from '../components/GenerateCodeModal';

interface DomainsProps {
  onManage: (domainId: string) => void;
}

export default function Domains({ onManage }: DomainsProps) {
  const [domains, setDomains] = useState<Domain[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newDomain, setNewDomain] = useState('');
  const [selectedDomain, setSelectedDomain] = useState<Domain | null>(null);
  const [showCodeModal, setShowCodeModal] = useState(false);

  useEffect(() => {
    loadDomains();
  }, []);

  const loadDomains = async () => {
    try {
      const { data, error } = await supabase
        .from('domains')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setDomains(data || []);
    } catch (error) {
      console.error('Error loading domains:', error);
    } finally {
      setLoading(false);
    }
  };

  const generateApiKey = () => {
    const array = new Uint8Array(16);
    crypto.getRandomValues(array);
    return Array.from(array, byte => byte.toString(16).padStart(2, '0')).join('');
  };

  const handleAddDomain = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDomain.trim()) return;

    try {
      const apiKey = generateApiKey();
      const { error } = await supabase.from('domains').insert({
        original_domain: newDomain.trim(),
        api_key: apiKey,
        status: true,
      });

      if (error) throw error;

      setNewDomain('');
      setShowAddForm(false);
      loadDomains();
    } catch (error: any) {
      alert(error.message);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this domain?')) return;

    try {
      const { error } = await supabase.from('domains').delete().eq('id', id);
      if (error) throw error;
      loadDomains();
    } catch (error: any) {
      alert(error.message);
    }
  };

  const toggleStatus = async (id: string, currentStatus: boolean) => {
    try {
      const { error } = await supabase
        .from('domains')
        .update({ status: !currentStatus })
        .eq('id', id);

      if (error) throw error;
      loadDomains();
    } catch (error: any) {
      alert(error.message);
    }
  };

  const handleGenerateCode = (domain: Domain) => {
    setSelectedDomain(domain);
    setShowCodeModal(true);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-cyan-400 text-lg">Loading...</div>
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">Domain Management</h1>
          <p className="text-gray-400">Manage your protected domains and API keys</p>
        </div>
        <button onClick={() => setShowAddForm(true)} className="btn-primary">
          <Plus className="w-5 h-5 mr-2" />
          Add Domain
        </button>
      </div>

      {showAddForm && (
        <div className="glass-card p-6 rounded-xl border border-cyan-500/20 mb-6">
          <h2 className="text-xl font-bold text-white mb-4">Add New Domain</h2>
          <form onSubmit={handleAddDomain} className="flex gap-4">
            <input
              type="text"
              value={newDomain}
              onChange={(e) => setNewDomain(e.target.value)}
              placeholder="example.com"
              className="input-field flex-1"
              required
            />
            <button type="submit" className="btn-primary">
              Add
            </button>
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="btn-secondary"
            >
              Cancel
            </button>
          </form>
        </div>
      )}

      <div className="space-y-4">
        {domains.map((domain) => (
          <div
            key={domain.id}
            className="glass-card p-6 rounded-xl border border-cyan-500/20 hover:border-cyan-500/40 transition-all"
          >
            <div className="flex items-center justify-between">
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2">
                  <h3 className="text-xl font-bold text-white">{domain.original_domain}</h3>
                  <button
                    onClick={() => toggleStatus(domain.id, domain.status)}
                    className={`flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium ${
                      domain.status
                        ? 'bg-green-500/10 text-green-400 border border-green-500/30'
                        : 'bg-red-500/10 text-red-400 border border-red-500/30'
                    }`}
                  >
                    {domain.status ? (
                      <>
                        <CheckCircle className="w-3 h-3" />
                        Active
                      </>
                    ) : (
                      <>
                        <XCircle className="w-3 h-3" />
                        Inactive
                      </>
                    )}
                  </button>
                </div>
                <div className="space-y-1">
                  <p className="text-sm text-gray-400">
                    API Key:{' '}
                    <code className="text-cyan-400 bg-black/30 px-2 py-1 rounded font-mono text-xs">
                      {domain.api_key}
                    </code>
                  </p>
                  <p className="text-xs text-gray-500">
                    Created: {new Date(domain.created_at).toLocaleString()}
                  </p>
                </div>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => onManage(domain.id)}
                  className="btn-secondary flex items-center gap-2"
                >
                  <Settings className="w-4 h-4" />
                  Manage Modules
                </button>
                <button
                  onClick={() => handleGenerateCode(domain)}
                  className="btn-primary flex items-center gap-2"
                >
                  <Code className="w-4 h-4" />
                  Generate Code
                </button>
                <button
                  onClick={() => handleDelete(domain.id)}
                  className="p-2 rounded-lg bg-red-500/10 text-red-400 hover:bg-red-500/20 transition-colors"
                >
                  <Trash2 className="w-5 h-5" />
                </button>
              </div>
            </div>
          </div>
        ))}

        {domains.length === 0 && (
          <div className="glass-card p-12 rounded-xl border border-cyan-500/20 text-center">
            <p className="text-gray-400 text-lg">No domains yet. Click "Add Domain" to get started.</p>
          </div>
        )}
      </div>

      {showCodeModal && selectedDomain && (
        <GenerateCodeModal
          domain={selectedDomain}
          onClose={() => {
            setShowCodeModal(false);
            setSelectedDomain(null);
          }}
        />
      )}
    </div>
  );
}
