import { createClient as createServerClient } from '@/utils/supabase/server';
import { cookies } from 'next/headers';

/**
 * Returns a typed Supabase client for use inside API routes and Server Components.
 * Uses @supabase/ssr so session cookies are handled correctly.
 *
 * Usage in API routes:
 *   const supabase = await getSupabase();
 *   const { data } = await supabase.from('tasks').select('*');
 */
export async function getSupabase() {
  const cookieStore = await cookies();
  return createServerClient(cookieStore);
}
