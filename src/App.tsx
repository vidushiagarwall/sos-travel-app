import { useEffect, useRef, useState } from 'react'
import { NavBar, TABS } from './components/NavBar'
import { FEATURES } from './features'
import { Brand } from './components/Brand'
import { LandingPage } from './pages/LandingPage'
import { AuthPage } from './pages/AuthPage'
import { MapPage } from './pages/MapPage'
import { SOSPage } from './pages/SOSPage'
import { ContactsPage } from './pages/ContactsPage'
import { TripPlannerPage } from './pages/TripPlannerPage'
import { SafetyInfoPage } from './pages/SafetyInfoPage'
import { EmergencyNumbersPage } from './pages/EmergencyNumbersPage'
import { ShowScreenPage } from './pages/ShowScreenPage'
import { FamilyPage } from './pages/FamilyPage'
import { DashboardPage } from './pages/DashboardPage'
import { readFamilyLink } from './sharing/familyLink'
import { useSession, displayName, logOut } from './auth/useSession'
import { parseRoute, goTo } from './routing/routes'

// Where you land after logging in
const firstPage = { view: 'app', page: TABS[0].id } as const

function App() {
  // Which screen to show comes from the address (#/sos, #/login ...), so the
  // browser's back and forward arrows move between screens.
  const [route, setRoute] = useState(() => parseRoute(window.location.hash))
  // Who is logged in on this device (null if nobody, or before Supabase has looked)
  const session = useSession()
  const signedIn = session !== null
  // Family opening an "If you cannot reach her" link: the details are in the # part
  const [familyInfo, setFamilyInfo] = useState(() => readFamilyLink(window.location.hash))

  useEffect(() => {
    const onHash = () => {
      setFamilyInfo(readFamilyLink(window.location.hash))
      setRoute(parseRoute(window.location.hash))
      window.scrollTo(0, 0)
    }
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  // The first time we find out someone is logged in (opening the site, or the
  // confirm-email link), skip the home and login pages. Only once, so pressing
  // back to the home page later still works. SOS addresses are never changed.
  const movedIn = useRef(false)
  useEffect(() => {
    if (!session || movedIn.current) return
    movedIn.current = true
    if (route.view !== 'app') goTo(firstPage, { replace: true })
  }, [session, route.view])

  const handleLogOut = async () => {
    await logOut()
    movedIn.current = false
    goTo({ view: 'landing' }, { replace: true })
  }

  if (familyInfo) return <FamilyPage info={familyInfo} />

  if (route.view === 'landing') {
    return (
      <LandingPage
        onGetStarted={() => goTo({ view: 'signup' })}
        onLogin={() => goTo(signedIn ? firstPage : { view: 'login' })}
        onEmergency={() => goTo({ view: 'app', page: 'sos' })}
      />
    )
  }

  if (route.view === 'login' || route.view === 'signup') {
    return (
      <AuthPage
        initialMode={route.view}
        onModeChange={(mode) => goTo({ view: mode }, { replace: true })}
        onAuthenticated={() => {
          movedIn.current = true
          goTo(firstPage, { replace: true })
        }}
        onBack={() => goTo({ view: 'landing' })}
      />
    )
  }

  const page = route.page
  const openPage = (p: typeof page) => goTo({ view: 'app', page: p })

  return (
    <div className="app-shell">
      <header className="app-header">
        {/* Logged in: the logo goes to your dashboard. Logged out: to the welcome page. */}
        <Brand onClick={() => goTo(signedIn ? firstPage : { view: 'landing' })} />
        <div className="header-right">
          {session && <span className="header-hi">Hi, {displayName(session)}</span>}
          {signedIn ? (
            <button className="btn btn-ghost" onClick={handleLogOut}>
              Log out
            </button>
          ) : (
            <button className="btn btn-ghost" onClick={() => goTo({ view: 'landing' })}>
              Home
            </button>
          )}
        </div>
      </header>
      <main className="app-main">
        {page === 'home' && (
          <DashboardPage name={session ? displayName(session) : undefined} onOpen={openPage} />
        )}
        {page === 'map' && FEATURES.nearbySafety && <MapPage />}
        {page === 'sos' && <SOSPage onOpenContacts={() => openPage('contacts')} />}
        {page === 'numbers' && <EmergencyNumbersPage />}
        {page === 'show' && <ShowScreenPage onClose={() => openPage('sos')} />}
        {page === 'contacts' && <ContactsPage />}
        {page === 'trips' && FEATURES.trips && <TripPlannerPage />}
        {page === 'safety' && <SafetyInfoPage />}
      </main>
      <NavBar current={page} onChange={openPage} />
    </div>
  )
}

export default App
