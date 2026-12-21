import { describe, it, expect } from 'vitest'
import type { Session } from '@supabase/supabase-js'
import { displayName } from './useSession'

const sessionFor = (email: string, name?: string) =>
  ({ user: { email, user_metadata: name === undefined ? {} : { name } } }) as unknown as Session

describe('displayName', () => {
  it('uses the first name given at sign up', () => {
    expect(displayName(sessionFor('priya@example.com', 'Priya Sharma'))).toBe('Priya')
  })

  it('falls back to the start of the email', () => {
    expect(displayName(sessionFor('priya.s@example.com'))).toBe('priya.s')
  })

  it('ignores a blank name', () => {
    expect(displayName(sessionFor('priya@example.com', '   '))).toBe('priya')
  })
})
