const sb = supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
async function sha256(text){
  const data = new TextEncoder().encode(text);
  const hash = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(hash)).map(b=>b.toString(16).padStart(2,'0')).join('');
}
async function hashPassword(pw){
  const salt = 'curso2026';
  return await sha256(salt + pw);
}
function normalizeText(t){
  return (t||'').toString().trim().toLowerCase().replace(/\s+/g,' ');
}
