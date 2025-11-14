/*
  # Static-JS Panel Database Schema
  
  1. New Tables
    - `domains`
      - `id` (uuid, primary key)
      - `original_domain` (text, unique)
      - `api_key` (text, unique, indexed)
      - `status` (boolean, default true)
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)
    
    - `modules`
      - `id` (uuid, primary key)
      - `module_name` (text)
      - `file_path` (text)
      - `description` (text)
      - `created_at` (timestamptz)
    
    - `domain_modules`
      - `id` (uuid, primary key)
      - `domain_id` (uuid, foreign key)
      - `module_id` (uuid, foreign key)
      - `config` (jsonb)
      - `created_at` (timestamptz)
    
    - `activity_logs`
      - `id` (uuid, primary key)
      - `domain_id` (uuid, foreign key)
      - `thief_domain` (text)
      - `module_triggered` (text)
      - `user_agent` (text)
      - `ip_address` (text)
      - `created_at` (timestamptz)
  
  2. Security
    - Enable RLS on all tables
    - Add policies for authenticated users
*/

-- Create domains table
CREATE TABLE IF NOT EXISTS domains (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  original_domain text UNIQUE NOT NULL,
  api_key text UNIQUE NOT NULL,
  status boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create modules table
CREATE TABLE IF NOT EXISTS modules (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  module_name text NOT NULL,
  file_path text NOT NULL,
  description text,
  created_at timestamptz DEFAULT now()
);

-- Create domain_modules table
CREATE TABLE IF NOT EXISTS domain_modules (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  domain_id uuid REFERENCES domains(id) ON DELETE CASCADE,
  module_id uuid REFERENCES modules(id) ON DELETE CASCADE,
  config jsonb DEFAULT '{}'::jsonb,
  created_at timestamptz DEFAULT now(),
  UNIQUE(domain_id, module_id)
);

-- Create activity_logs table
CREATE TABLE IF NOT EXISTS activity_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  domain_id uuid REFERENCES domains(id) ON DELETE CASCADE,
  thief_domain text NOT NULL,
  module_triggered text NOT NULL,
  user_agent text,
  ip_address text,
  created_at timestamptz DEFAULT now()
);

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_domains_api_key ON domains(api_key);
CREATE INDEX IF NOT EXISTS idx_activity_logs_domain_id ON activity_logs(domain_id);
CREATE INDEX IF NOT EXISTS idx_activity_logs_created_at ON activity_logs(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_domain_modules_domain_id ON domain_modules(domain_id);

-- Enable RLS
ALTER TABLE domains ENABLE ROW LEVEL SECURITY;
ALTER TABLE modules ENABLE ROW LEVEL SECURITY;
ALTER TABLE domain_modules ENABLE ROW LEVEL SECURITY;
ALTER TABLE activity_logs ENABLE ROW LEVEL SECURITY;

-- Policies for domains
CREATE POLICY "Allow authenticated users to read domains"
  ON domains FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Allow authenticated users to insert domains"
  ON domains FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Allow authenticated users to update domains"
  ON domains FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Allow authenticated users to delete domains"
  ON domains FOR DELETE
  TO authenticated
  USING (true);

-- Policies for modules
CREATE POLICY "Allow authenticated users to read modules"
  ON modules FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Allow authenticated users to manage modules"
  ON modules FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- Policies for domain_modules
CREATE POLICY "Allow authenticated users to read domain_modules"
  ON domain_modules FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Allow authenticated users to manage domain_modules"
  ON domain_modules FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- Policies for activity_logs
CREATE POLICY "Allow authenticated users to read activity_logs"
  ON activity_logs FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Allow authenticated users to insert activity_logs"
  ON activity_logs FOR INSERT
  TO authenticated
  WITH CHECK (true);

-- Allow anonymous users to read domains by API key (for API endpoint)
CREATE POLICY "Allow anonymous to read domains by api_key"
  ON domains FOR SELECT
  TO anon
  USING (true);

-- Allow anonymous users to insert activity logs (for API endpoint)
CREATE POLICY "Allow anonymous to insert activity_logs"
  ON activity_logs FOR INSERT
  TO anon
  WITH CHECK (true);

-- Allow anonymous to read domain_modules for API
CREATE POLICY "Allow anonymous to read domain_modules"
  ON domain_modules FOR SELECT
  TO anon
  USING (true);

-- Allow anonymous to read modules for API
CREATE POLICY "Allow anonymous to read modules"
  ON modules FOR SELECT
  TO anon
  USING (true);

-- Insert default modules
INSERT INTO modules (module_name, file_path, description) VALUES
  ('App Init', '/core/app-init.min.js', 'Core initialization module'),
  ('Traffic Router', '/analytics/traffic-router.min.js', 'Analytics and traffic routing'),
  ('UI Optimizer', '/dom/ui-optimizer.min.js', 'DOM manipulation and UI optimization'),
  ('Branding Layer', '/dom/branding-layer.min.js', 'Branding and watermark protection'),
  ('DOM Sanitizer', '/dom/dom-sanitizer.min.js', 'Content sanitization'),
  ('Perf Observer', '/utils/perf-observer.min.js', 'Performance monitoring'),
  ('Logger', '/utils/logger.min.js', 'Logging utility'),
  ('Key Handler', '/events/key-handler.min.js', 'Keyboard event handler')
ON CONFLICT DO NOTHING;

-- Create function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger for domains table
DROP TRIGGER IF EXISTS update_domains_updated_at ON domains;
CREATE TRIGGER update_domains_updated_at
  BEFORE UPDATE ON domains
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();