import { TABS, type Page } from '../components/NavBar'

/**
 * Every screen has its own address after the #, so the browser's back and
 * forward arrows work. Examples: #/main  #/login  #/sos  #/numbers
 * #/main is the welcome page: the main page everything comes back to.
 *
 * We use the # part because GitHub Pages only serves one real page.
 */
export type Route =
  | { view: 'landing' }
  | { view: 'login' }
  | { view: 'signup' }
  | { view: 'app'; page: Page }

const PAGES = new Set<string>(TABS.map((t) => t.id))

/** Read a route from the # part of the address. Anything unknown means the home page. */
export function parseRoute(hash: string): Route {
  const path = hash.replace(/^#\/?/, '').split(/[?#]/)[0].replace(/\/$/, '')
  if (path === 'main') return { view: 'landing' }
  if (path === 'login') return { view: 'login' }
  if (path === 'signup') return { view: 'signup' }
  if (PAGES.has(path)) return { view: 'app', page: path as Page }
  return { view: 'landing' }
}

/** The # address for a route. */
export function routeToHash(route: Route): string {
  return route.view === 'app' ? `#/${route.page}` : route.view === 'landing' ? '#/main' : `#/${route.view}`
}

/**
 * Go to a route. Adds a step to the browser history, so back returns here.
 * With replace, it swaps the current step instead (used after log in and
 * log out, so back doesn't land on a login form you already used).
 */
/**
 * Opening or refreshing HerWay always starts on the main page (#/main).
 * Two kinds of link are left alone: a family "if you can't reach her" link,
 * and the link from Supabase's confirm-email message, which Supabase reads itself.
 */
export function startRoute(hash: string): Route {
  if (hash.startsWith('#family=') || /access_token|error_description/.test(hash)) return parseRoute(hash)
  window.history.replaceState(window.history.state, '', '#/main')
  return { view: 'landing' }
}

export function goTo(route: Route, { replace = false } = {}) {
  const hash = routeToHash(route)
  if (window.location.hash === hash) return
  if (replace) {
    window.history.replaceState(window.history.state, '', hash)
    window.dispatchEvent(new HashChangeEvent('hashchange'))
  } else {
    window.location.hash = hash
  }
}
