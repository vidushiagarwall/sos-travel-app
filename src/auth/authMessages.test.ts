import { describe, it, expect } from 'vitest'
import { friendlyAuthError } from './authMessages'

describe('friendlyAuthError', () => {
  it('says nothing when there is no error', () => {
    expect(friendlyAuthError(null)).toBe('')
  })

  it('explains a wrong email or password', () => {
    expect(friendlyAuthError({ code: 'invalid_credentials', status: 400 })).toMatch(/isn't right/)
  })

  it('tells you to confirm your email', () => {
    expect(friendlyAuthError({ code: 'email_not_confirmed', status: 400 })).toMatch(/tap the link/)
  })

  it('points to login when the email already has an account', () => {
    expect(friendlyAuthError({ code: 'user_already_exists', status: 422 })).toMatch(/logging in/)
  })

  it('mentions SOS still works when there is no internet', () => {
    expect(friendlyAuthError({ message: 'Failed to fetch', status: 0 })).toMatch(/SOS/)
  })

  it('has a calm fallback for anything else', () => {
    expect(friendlyAuthError({ code: 'something_new', status: 500 })).toBe('Something went wrong. Please try again.')
  })
})
