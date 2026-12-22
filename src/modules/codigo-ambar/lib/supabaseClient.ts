import { createClient, type SupabaseClient } from '@supabase/supabase-js';

/**
 * Cliente Supabase PROPIO de Código Ámbar (regla de aislamiento §15 de guia_completa.md):
 * no usa el cliente global de imagine-and-stamp ni comparte sesión con otros módulos.
 *
 * Proyecto TEMPORAL `codigoambar` (org ima.gineandstamp@gmail.com) mientras el cliente
 * abre su propia cuenta. Al migrar: cambiar URL + llave pública aquí y correr
 * sql/codigo-ambar-supabase.sql en el proyecto nuevo.
 *
 * La llave "anon" / "publishable" es pública por diseño (va en el navegador).
 * NUNCA poner aquí la service_role / secret key.
 */
export const CA_SUPABASE_URL = 'https://xtowrmnydjdhqaboyaet.supabase.co';
// Llave anon (pública). Equivalente publishable: sb_publishable_M0WaFS_b5cqV_umWDOonfA_OLQ34A1H
export const CA_SUPABASE_ANON_KEY =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inh0b3dybW55ZGpkaHFhYm95YWV0Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTc4NjM1NTMsImV4cCI6MjExMzQzOTU1M30.cRIlIvA_aRIrb4MsRSVNjHMGwc0rtb2A0CHeKA7lyk4';

export const CA_IMAGES_BUCKET = 'ca-product-images';
export const CA_PRODUCTS_TABLE = 'ca_products';
export const CA_BACKUPS_TABLE = 'ca_import_backups';

export const isSupabaseConfigured = CA_SUPABASE_ANON_KEY.trim().length > 0;

let client: SupabaseClient | null = null;

export function getCaSupabase(): SupabaseClient | null {
  if (!isSupabaseConfigured) return null;
  if (!client) {
    client = createClient(CA_SUPABASE_URL, CA_SUPABASE_ANON_KEY, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        storageKey: 'codigo-ambar-admin-auth',
        // PKCE: el enlace de «olvidé mi contraseña» regresa con ?code= (no con #access_token=),
        // así no choca con las rutas con # del sitio (HashRouter).
        flowType: 'pkce',
        detectSessionInUrl: true,
      },
    });
  }
  return client;
}
