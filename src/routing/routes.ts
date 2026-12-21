import { TABS, type Page } from '../components/NavBar'

/**
 * Every screen has its own address after the #, so the browser's back and
 * forward arrows work, refresh keeps you on the same page, and pages can be
 * bookmarked. Examples: #/  #/login  #/sos  #/numbers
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
  if (path === 'login') return { view: 'login' }
  if (path === 'signup') return { view: 'signup' }
  if (PAGES.has(path)) return { view: 'app', page: path as Page }
  return { view: 'landing' }
}

/** The # address for a route. */
export function routeToHash(route: Route): string {
  return route.view === 'app' ? `#/${route.page}` : route.view === 'landing' ? '#/' : `#/${route.view}`
}

/**
 * Go to a route. Adds a step to the browser history, so back returns here.
 * With replace, it swaps the current step instead (used after log in and
 * log out, so back doesn't land on a login form you already used).
 */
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
