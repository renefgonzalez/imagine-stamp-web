import { createClient, type SupabaseClient } from '@supabase/supabase-js';

/**
 * Cliente Supabase PROPIO de Planillas DTF (regla de aislamiento):
 * usa el proyecto principal de Imagine & Stamp (gekbdjdwyimrotjpsqrk).
 *
 * La llave "anon" / "publishable" es pública por diseño (va en el navegador).
 * NUNCA poner aquí la service_role / secret key.
 */
export const PL_SUPABASE_URL = 'https://gekbdjdwyimrotjpsqrk.supabase.co';
export const PL_SUPABASE_ANON_KEY =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imdla2JkamR3eWltcm90anBzcXJrIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzYwMjc0NTgsImV4cCI6MjA5MTYwMzQ1OH0.gRYCz1VnGMXHTjhrsbh2jURSyD-GAPYZkftMdH8jiVg';

export const PL_PREVIEW_BUCKET = 'planillas-preview';

export const isSupabaseConfigured = PL_SUPABASE_ANON_KEY.trim().length > 0;

let client: SupabaseClient | null = null;

export function getPlanillasSupabase(): SupabaseClient | null {
  if (!isSupabaseConfigured) return null;
  if (!client) {
    client = createClient(PL_SUPABASE_URL, PL_SUPABASE_ANON_KEY, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        storageKey: 'planillas-admin-auth',
        flowType: 'pkce',
        detectSessionInUrl: true,
      },
    });
  }
  return client;
}