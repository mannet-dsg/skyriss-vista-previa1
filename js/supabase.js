/* =====================================
   SKYRISS - CONEXIÓN CON SUPABASE
===================================== */

const SUPABASE_URL = "https://fqwrdrwdxnscqmhlbxvu.supabase.co";

const SUPABASE_PUBLIC_KEY = "sb_publishable_z5TeWH8d2pJyn3mo1fLgKQ_fHIXKB3D";

const supabaseClient = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_PUBLIC_KEY
);