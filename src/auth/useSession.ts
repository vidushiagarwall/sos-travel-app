import { useEffect, useState } from 'react'
import type { Session } from '@supabase/supabase-js'
import { supabase } from './supabase'

/**
 * Who is logged in on this device, or null.
 * Starts as null and fills in once Supabase has looked, so nothing
 * (especially SOS) ever waits for it.
 */
export function useSession(): Session | null {
  const [session, setSession] = useState<Session | null>(null)

  useEffect(() => {
    if (!supabase) return
    supabase.auth.getSession().then(({ data }) => setSession(data.session))
    // Fires on log in, log out, and when the confirm-email link logs you in
    const { data } = supabase.auth.onAuthStateChange((_event, next) => setSession(next))
    return () => data.subscription.unsubscribe()
  }, [])

  return session
}

/** The name given at sign up, or the start of the email if there isn't one. */
export function displayName(session: Session): string {
  const name = session.user.user_metadata?.name
  if (typeof name === 'string' && name.trim()) return name.trim().split(/\s+/)[0]
  return (session.user.email ?? '').split('@')[0]
}

/** Forget this device's login. "local" so it works even with no internet. */
export async function logOut() {
  await supabase?.auth.signOut({ scope: 'local' })
}
