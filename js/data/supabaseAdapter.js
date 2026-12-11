/**
 * Optional Supabase Adapter — Ready for Phase 2 Cloud Sync
 *
 * Cara mengaktifkan nanti:
 * 1. Jalankan file `supabase/schema.sql` di Supabase SQL Editor.
 * 2. Buat file `js/config.js` atau set di index.html:
 *    window.AYO_SUPABASE_CONFIG = {
 *      url: 'https://PROJECT-ID.supabase.co',
 *      anonKey: 'eyJ...'
 *    };
 * Selama belum dikonfigurasi, PWA otomatis berjalan 100% lokal (offline-first)
 * dengan data lengkap dari `ayo_indonesia.sql` di localStorage.
 */

export function getSupabaseConfig() {
  return window.AYO_SUPABASE_CONFIG || null;
}

export function isSupabaseConnected() {
  const cfg = getSupabaseConfig();
  return Boolean(cfg && cfg.url && cfg.anonKey);
}

export async function syncMutationToSupabase(table, action, payload) {
  const cfg = getSupabaseConfig();
  if (!cfg || !cfg.url || !cfg.anonKey) {
    return { skipped: true, mode: 'local-offline' };
  }

  try {
    const endpoint = `${cfg.url.replace(/\/$/, '')}/rest/v1/${table}`;
    const method = action === 'update' ? 'PATCH' : 'POST';
    const headers = {
      apikey: cfg.anonKey,
      Authorization: `Bearer ${cfg.anonKey}`,
      'Content-Type': 'application/json',
      Prefer: action === 'upsert' ? 'resolution=merge-duplicates,return=minimal' : 'return=minimal',
    };
    const res = await fetch(endpoint, {
      method,
      headers,
      body: JSON.stringify(payload),
    });
    return { ok: res.ok, status: res.status };
  } catch (err) {
    console.warn(`[Supabase sync deferred for ${table}]:`, err.message);
    return { ok: false, offlineQueued: true };
  }
}
