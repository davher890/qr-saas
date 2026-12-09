import { createClient } from '@supabase/supabase-js'
import { DB_SCHEMA } from '@/lib/dbSchema'

/**
 * Creates a Supabase client with the service role key.
 * Use only in server-side code (API routes, server components).
 * Never expose SUPABASE_SERVICE_ROLE_KEY to the client.
 */
export function createSupabaseAdmin() {
  const url = process.env.SUPABASE_URL
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!url || !serviceRoleKey) {
    throw new Error('Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY')
  }
  return createClient(url, serviceRoleKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
    db: { schema: DB_SCHEMA },
  })
}
