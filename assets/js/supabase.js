import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

export const SUPABASE_URL = "https://xgcawqdprrugvrsydevo.supabase.co";

export const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_MdeI4NmeS1b3q65EvvsIrQ_J3TIw1o5";

export const supabase = createClient(
    SUPABASE_URL,
    SUPABASE_PUBLISHABLE_KEY
);
