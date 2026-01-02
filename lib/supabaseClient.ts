import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://ybchhoiyrpawryvdhlzs.supabase.co';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'sb_publishable_fy736oJsjV88xqZRtyMC3Q_ZGchOdgY';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
