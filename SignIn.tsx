import { createClient } from "@supabase/supabase-js";

// Configure your Supabase Project URL and Public Anon Key
const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL || "https://twqpvgdwlqpxbvdiprmd.supabase.co";
const SUPABASE_PUBLIC_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY || "sb_publishable_0DXcDc1kc59Kx5ieMi_5Rw_nTgjvESI";

// Create and export the Supabase client instance
export const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLIC_KEY);
