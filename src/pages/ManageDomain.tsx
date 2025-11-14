import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import type { Domain, Module } from '../lib/supabase';
import { ArrowLeft, Save } from 'lucide-react';

interface ManageDomainProps {
  domainId: string;
  onBack: () => void;
}

interface ModuleConfig {
  moduleId: string;
  enabled: boolean;
  config: Record<string, any>;
}

export default function ManageDomain({ domainId, onBack }: ManageDomainProps) {
  const [domain, setDomain] = useState<Domain | null>(null);
  const [modules, setModules] = useState<Module[]>([]);
  const [moduleConfigs, setModuleConfigs] = useState<Map<string, ModuleConfig>>(new Map());
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    loadData();
  }, [domainId]);

  const loadData = async () => {
    try {
      const [domainRes, modulesRes, domainModulesRes] = await Promise.all([
        supabase.from('domains').select('*').eq('id', domainId).single(),
        supabase.from('modules').select('*').order('module_name'),
        supabase.from('domain_modules').select('*').eq('domain_id', domainId),
      ]);

      if (domainRes.error) throw domainRes.error;
      if (modulesRes.error) throw modulesRes.error;

      setDomain(domainRes.data);
      setModules(modulesRes.data || []);

      const configMap = new Map<string, ModuleConfig>();
      modulesRes.data?.forEach((module) => {
        const existing = domainModulesRes.data?.find((dm) => dm.module_id === module.id);
        configMap.set(module.id, {
          moduleId: module.id,
          enabled: !!existing,
          config: existing?.config || {},
        });
      });
      setModuleConfigs(configMap);
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleToggleModule = (moduleId: string, enabled: boolean) => {
    const config = moduleConfigs.get(moduleId);
    if (config) {
      setModuleConfigs(
        new Map(moduleConfigs.set(moduleId, { ...config, enabled }))
      );
    }
  };

  const handleConfigChange = (moduleId: string, key: string, value: any) => {
    const config = moduleConfigs.get(moduleId);
    if (config) {
      setModuleConfigs(
        new Map(
          moduleConfigs.set(moduleId, {
            ...config,
            config: { ...config.config, [key]: value },
          })
        )
      );
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await supabase.from('domain_modules').delete().eq('domain_id', domainId);

      const enabledModules = Array.from(moduleConfigs.values())
        .filter((config) => config.enabled)
        .map((config) => ({
          domain_id: domainId,
          module_id: config.moduleId,
          config: config.config,
        }));

      if (enabledModules.length > 0) {
        const { error } = await supabase.from('domain_modules').insert(enabledModules);
        if (error) throw error;
      }

      alert('Modules saved successfully!');
    } catch (error: any) {
      alert('Error saving modules: ' + error.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-cyan-400 text-lg">Loading...</div>
      </div>
    );
  }

  if (!domain) {
    return (
      <div className="text-center py-12">
        <p className="text-red-400">Domain not found</p>
        <button onClick={onBack} className="btn-secondary mt-4">
          Go Back
        </button>
      </div>
    );
  }

  return (
    <div>
      <button onClick={onBack} className="btn-secondary mb-6 flex items-center gap-2">
        <ArrowLeft className="w-4 h-4" />
        Back to Domains
      </button>

      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white mb-2">Manage Modules</h1>
        <p className="text-gray-400">
          Configure protection modules for{' '}
          <span className="text-cyan-400 font-mono">{domain.original_domain}</span>
        </p>
      </div>

      <div className="space-y-4 mb-6">
        {modules.map((module) => {
          const config = moduleConfigs.get(module.id);
          const isEnabled = config?.enabled || false;

          return (
            <div
              key={module.id}
              className="glass-card p-6 rounded-xl border border-cyan-500/20"
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <h3 className="text-lg font-bold text-white">{module.module_name}</h3>
                    <code className="text-xs text-gray-400 bg-black/30 px-2 py-1 rounded font-mono">
                      {module.file_path}
                    </code>
                  </div>
                  <p className="text-sm text-gray-400">{module.description}</p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isEnabled}
                    onChange={(e) => handleToggleModule(module.id, e.target.checked)}
                    className="sr-only peer"
                  />
                  <div className="w-14 h-7 bg-gray-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-0.5 after:left-[4px] after:bg-white after:rounded-full after:h-6 after:w-6 after:transition-all peer-checked:bg-cyan-500"></div>
                </label>
              </div>

              {isEnabled && module.module_name === 'UI Optimizer' && (
                <div className="mt-4 pt-4 border-t border-gray-700">
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    CSS Selectors (comma-separated)
                  </label>
                  <input
                    type="text"
                    value={config?.config.selectors?.join(', ') || ''}
                    onChange={(e) =>
                      handleConfigChange(
                        module.id,
                        'selectors',
                        e.target.value.split(',').map((s) => s.trim()).filter(Boolean)
                      )
                    }
                    placeholder=".login-btn, #header, .navbar"
                    className="input-field w-full"
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    Example: .login-btn, #checkout-form, .payment-section
                  </p>
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div className="flex justify-end gap-4">
        <button onClick={onBack} className="btn-secondary">
          Cancel
        </button>
        <button onClick={handleSave} disabled={saving} className="btn-primary flex items-center gap-2">
          <Save className="w-4 h-4" />
          {saving ? 'Saving...' : 'Save Modules'}
        </button>
      </div>
    </div>
  );
}
