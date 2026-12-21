import { describe, it, expect } from 'vitest'
import { parseRoute, routeToHash } from './routes'

describe('parseRoute', () => {
  it('opens the home page with no address', () => {
    expect(parseRoute('')).toEqual({ view: 'landing' })
    expect(parseRoute('#/')).toEqual({ view: 'landing' })
    expect(parseRoute('#/main')).toEqual({ view: 'landing' })
  })

  it('opens login and sign up', () => {
    expect(parseRoute('#/login')).toEqual({ view: 'login' })
    expect(parseRoute('#/signup')).toEqual({ view: 'signup' })
  })

  it('opens SOS and emergency numbers', () => {
    expect(parseRoute('#/sos')).toEqual({ view: 'app', page: 'sos' })
    expect(parseRoute('#/numbers/')).toEqual({ view: 'app', page: 'numbers' })
  })

  it('opens the dashboard', () => {
    expect(parseRoute('#/home')).toEqual({ view: 'app', page: 'home' })
  })

  it('treats unknown or hidden pages as the home page', () => {
    expect(parseRoute('#/nope')).toEqual({ view: 'landing' })
    expect(parseRoute('#/map')).toEqual({ view: 'landing' }) // map is switched off
  })

  it("ignores Supabase's confirm-email link", () => {
    expect(parseRoute('#access_token=abc&type=signup')).toEqual({ view: 'landing' })
  })

  it('turns routes back into addresses', () => {
    expect(routeToHash({ view: 'app', page: 'sos' })).toBe('#/sos')
    expect(routeToHash({ view: 'landing' })).toBe('#/main')
    expect(routeToHash({ view: 'login' })).toBe('#/login')
  })
})
