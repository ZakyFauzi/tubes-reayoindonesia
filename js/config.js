/**
 * Konfigurasi Database Supabase — AYO Indonesia PWA
 *
 * Isi 2 nilai di bawah dari Supabase Dashboard -> Project Settings -> API / API Keys:
 * 1. url     : Project URL (contoh: 'https://abcdefghijkl.supabase.co')
 * 2. anonKey : Publishable key ('sb_publishable_...') ATAU anon public key ('eyJhbGci...')
 *
 * PENTING: JANGAN PERNAH memasukkan `service_role` / `secret` key di file ini!
 * Selama kedua nilai di bawah masih kosong (''), aplikasi otomatis berjalan offline dengan localStorage.
 */
window.AYO_SUPABASE_CONFIG = {
  url: 'https://hlasugemwgpzfwloerxe.supabase.co',
  anonKey: 'sb_publishable_U72UiFrBJWLIiC1ScLX3wg_x5h8W7yK',
};
