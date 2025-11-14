import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import type { Domain, Module } from '../lib/supabase';
import { X, Copy, CheckCircle } from 'lucide-react';

interface GenerateCodeModalProps {
  domain: Domain;
  onClose: () => void;
}

export default function GenerateCodeModal({ domain, onClose }: GenerateCodeModalProps) {
  const [modules, setModules] = useState<Module[]>([]);
  const [copied, setCopied] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadModules();
  }, []);

  const loadModules = async () => {
    try {
      const { data, error } = await supabase
        .from('domain_modules')
        .select('modules(*)')
        .eq('domain_id', domain.id);

      if (error) throw error;
      setModules(data?.map((dm: any) => dm.modules) || []);
    } catch (error) {
      console.error('Error loading modules:', error);
    } finally {
      setLoading(false);
    }
  };

  const generateCode = () => {
    const cdnBase = 'https://cdn.static-js.net/v1.1.0';
    const lines = ['<!-- Static-JS Protection Suite v1.1.0 -->'];

    if (modules.length === 0) {
      return '<!-- No modules configured for this domain -->';
    }

    modules.forEach((module) => {
      if (module.module_name === 'App Init') {
        lines.push(
          `<script src="${cdnBase}${module.file_path}?apikey=${domain.api_key}" async defer></script>`
        );
      } else {
        lines.push(`<script src="${cdnBase}${module.file_path}" async defer></script>`);
      }
    });

    return lines.join('\n');
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(generateCode());
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const code = generateCode();

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 z-50">
      <div className="glass-card w-full max-w-3xl rounded-2xl border border-cyan-500/20 p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl font-bold text-white">Generate Protection Code</h2>
            <p className="text-gray-400 text-sm mt-1">
              Copy and paste this code into your HTML &lt;head&gt; section
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg hover:bg-white/5 text-gray-400 hover:text-white transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="mb-4">
          <div className="flex items-center justify-between mb-2">
            <p className="text-sm text-gray-400">
              Domain: <span className="text-cyan-400 font-mono">{domain.original_domain}</span>
            </p>
            <p className="text-sm text-gray-400">
              Modules: <span className="text-cyan-400">{modules.length}</span>
            </p>
          </div>
        </div>

        {loading ? (
          <div className="bg-black/50 rounded-xl p-8 text-center">
            <p className="text-gray-400">Loading...</p>
          </div>
        ) : (
          <div className="relative">
            <pre className="bg-black/50 rounded-xl p-6 overflow-x-auto border border-cyan-500/20">
              <code className="text-cyan-400 text-sm font-mono">{code}</code>
            </pre>
            <button
              onClick={handleCopy}
              className={`absolute top-4 right-4 px-4 py-2 rounded-lg flex items-center gap-2 transition-all ${
                copied
                  ? 'bg-green-500/20 text-green-400 border border-green-500/30'
                  : 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/30 hover:bg-cyan-500/30'
              }`}
            >
              {copied ? (
                <>
                  <CheckCircle className="w-4 h-4" />
                  Copied!
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" />
                  Copy Code
                </>
              )}
            </button>
          </div>
        )}

        <div className="mt-6 bg-blue-500/10 border border-blue-500/30 rounded-lg p-4">
          <p className="text-sm text-blue-400">
            <strong>Note:</strong> Make sure the CDN files are hosted at{' '}
            <code className="bg-black/30 px-2 py-1 rounded">cdn.static-js.net</code> before deploying this code.
          </p>
        </div>

        <div className="mt-6 flex justify-end">
          <button onClick={onClose} className="btn-secondary">
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
