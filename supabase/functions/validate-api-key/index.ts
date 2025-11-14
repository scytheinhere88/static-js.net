import { createClient } from 'npm:@supabase/supabase-js@2.57.4';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Client-Info, Apikey',
};

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, {
      status: 200,
      headers: corsHeaders,
    });
  }

  try {
    const url = new URL(req.url);
    const apikey = url.searchParams.get('apikey');

    if (!apikey) {
      return new Response(
        JSON.stringify({ error: 'API key is required' }),
        {
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }

    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    const { data: domain, error: domainError } = await supabase
      .from('domains')
      .select('id, original_domain, status')
      .eq('api_key', apikey)
      .eq('status', true)
      .maybeSingle();

    if (domainError || !domain) {
      return new Response(
        JSON.stringify({ error: 'Invalid or inactive API key' }),
        {
          status: 403,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }

    const { data: domainModules, error: modulesError } = await supabase
      .from('domain_modules')
      .select('module_id, config, modules(module_name, file_path)')
      .eq('domain_id', domain.id);

    if (modulesError) {
      throw modulesError;
    }

    const modules = domainModules.map((dm: any) => ({
      name: dm.modules.module_name,
      path: dm.modules.file_path,
      config: dm.config || {},
    }));

    const response = {
      originalDomain: domain.original_domain,
      modules: modules,
    };

    const thiefDomain = url.searchParams.get('ref') || 'unknown';
    const userAgent = req.headers.get('user-agent') || null;
    const ipAddress = req.headers.get('x-forwarded-for') || req.headers.get('x-real-ip') || null;

    if (thiefDomain !== 'unknown') {
      await supabase.from('activity_logs').insert({
        domain_id: domain.id,
        thief_domain: thiefDomain,
        module_triggered: modules.map((m: any) => m.name).join(', '),
        user_agent: userAgent,
        ip_address: ipAddress,
      });
    }

    return new Response(JSON.stringify(response), {
      status: 200,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (error) {
    return new Response(
      JSON.stringify({ error: error.message }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  }
});