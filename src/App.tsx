import { useEffect, useState } from 'react'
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
import { parseRoute, goTo, startRoute } from './routing/routes'

// The main page (#/main): where you land after logging in, logging out or refreshing
const mainPage = { view: 'landing' } as const
// Where "Open the app" takes you
const firstPage = { view: 'app', page: TABS[0].id } as const

function App() {
  // Which screen to show comes from the address (#/sos, #/login ...), so the
  // browser's back and forward arrows move between screens. Refreshing starts
  // again on the main page.
  const [route, setRoute] = useState(() => startRoute(window.location.hash))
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

  const handleLogOut = async () => {
    await logOut()
    goTo(mainPage, { replace: true })
  }

  if (familyInfo) return <FamilyPage info={familyInfo} />

  if (route.view === 'landing') {
    return (
      <LandingPage
        name={session ? displayName(session) : undefined}
        onGetStarted={() => goTo({ view: 'signup' })}
        onLogin={() => goTo({ view: 'login' })}
        onOpenApp={() => goTo(firstPage)}
        onLogOut={handleLogOut}
        onEmergency={() => goTo({ view: 'app', page: 'sos' })}
      />
    )
  }

  if (route.view === 'login' || route.view === 'signup') {
    return (
      <AuthPage
        initialMode={route.view}
        onModeChange={(mode) => goTo({ view: mode }, { replace: true })}
        onAuthenticated={() => goTo(mainPage, { replace: true })}
        onBack={() => goTo(mainPage)}
      />
    )
  }

  const page = route.page
  const openPage = (p: typeof page) => goTo({ view: 'app', page: p })

  return (
    <div className="app-shell">
      <header className="app-header">
        <Brand onClick={() => goTo(mainPage)} />
        <div className="header-right">
          {session && <span className="header-hi">Hi, {displayName(session)}</span>}
          {signedIn ? (
            <button className="btn btn-ghost" onClick={handleLogOut}>
              Log out
            </button>
          ) : (
            <button className="btn btn-ghost" onClick={() => goTo(mainPage)}>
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
