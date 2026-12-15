import { createClient } from '@supabase/supabase-js';

export function publicClient(url: string, key: string) {
  if (!/^https:\/\/[a-z0-9]+\.supabase\.co\/?$/.test(url) || !/^sb_publishable_[\w-]+$/.test(key)) {
    throw new Error('Invalid public Supabase configuration');
  }
  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
}
