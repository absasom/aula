// ==========================================
// AULA - CONEXIÓN CON SUPABASE
// ==========================================
// Sustituye los dos valores de abajo por los de:
// Supabase > Project Settings > API Keys
//
// Usa Project URL y Publishable key.
// NUNCA pongas aquí una Secret key o service_role.

import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm";


const SUPABASE_URL = "https://xgcawqdprrugvrsydevo.supabase.co";

const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_MdeI4NmeS1b3q65EvvsIrQ_J3TIw1o5";

const supabaseClient = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_PUBLISHABLE_KEY
);

export const isSupabaseConfigured =
    SUPABASE_URL.startsWith("https://") &&
    !SUPABASE_URL.includes("PEGA_AQUI") &&
    SUPABASE_PUBLISHABLE_KEY.length > 20 &&
    !SUPABASE_PUBLISHABLE_KEY.includes("PEGA_AQUI");

export const supabase = isSupabaseConfigured
    ? createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
        auth: {
            autoRefreshToken: true,
            persistSession: true,
            detectSessionInUrl: true
        }
    })
    : null;
