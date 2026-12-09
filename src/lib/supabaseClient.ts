import { createClient } from '@supabase/supabase-js'
import { DB_SCHEMA } from '@/lib/dbSchema'

export const supabase = createClient(
  process.env.SUPABASE_URL!,
  process.env.SUPABASE_ANON_KEY!,
  { db: { schema: DB_SCHEMA } }
)
