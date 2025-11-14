import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export type Domain = {
  id: string;
  original_domain: string;
  api_key: string;
  status: boolean;
  created_at: string;
  updated_at: string;
};

export type Module = {
  id: string;
  module_name: string;
  file_path: string;
  description: string;
  created_at: string;
};

export type DomainModule = {
  id: string;
  domain_id: string;
  module_id: string;
  config: Record<string, any>;
  created_at: string;
};

export type ActivityLog = {
  id: string;
  domain_id: string;
  thief_domain: string;
  module_triggered: string;
  user_agent: string | null;
  ip_address: string | null;
  created_at: string;
};
