// This is a placeholder for Supabase integration.
// Real keys are pending from user.

import { createClient } from "@supabase/supabase-js";

// Check if env vars exist, otherwise mock
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "https://placeholder.supabase.co";
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "placeholder";

// Export client
// If keys are missing, this might throw or function incorrectly at runtime, checking usage context.
// For now, allow it to init to avoid build errors.
export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export const isSupabaseConfigured = () => {
    return process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
};
