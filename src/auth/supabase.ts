import { createClient, type SupabaseClient } from '@supabase/supabase-js'

// These two come from GitHub secrets when the site is built.
// They are public by design: Supabase's own rules protect the data.
const url = import.meta.env.VITE_SUPABASE_URL as string | undefined
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string | undefined

/**
 * The connection to Supabase, or null if the settings are missing
 * (for example on a computer without them). Code using it must handle null,
 * so SOS and emergency numbers never depend on login working.
 */
export const supabase: SupabaseClient | null =
  url && key ? createClient(url, key) : null
