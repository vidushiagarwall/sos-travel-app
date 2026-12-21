import { useEffect, useState } from 'react'
import { NavBar, TABS, type Page } from './components/NavBar'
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
import { readFamilyLink } from './sharing/familyLink'
import { useSession, displayName, logOut } from './auth/useSession'

type View = 'landing' | 'login' | 'signup' | 'app'

function App() {
  const [view, setView] = useState<View>('landing')
  const [page, setPage] = useState<Page>(TABS[0].id)
  // Who is logged in on this device (null if nobody, or before Supabase has looked)
  const session = useSession()
  const signedIn = session !== null
  // Family opening an "If you cannot reach her" link: the details are in the # part
  const [familyInfo, setFamilyInfo] = useState(() => readFamilyLink(window.location.hash))

  useEffect(() => {
    const onHash = () => setFamilyInfo(readFamilyLink(window.location.hash))
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  // Logged in already (after a refresh, or from the confirm-email link)? Skip the
  // home and login pages. Only then, so the emergency route is never changed.
  useEffect(() => {
    if (session) setView((v) => (v === 'landing' || v === 'login' || v === 'signup' ? 'app' : v))
  }, [session])

  const openEmergency = () => {
    setPage('sos')
    setView('app')
  }

  const handleLogOut = async () => {
    await logOut()
    setView('landing')
  }

  if (familyInfo) return <FamilyPage info={familyInfo} />

  if (view === 'landing') {
    return (
      <LandingPage
        onGetStarted={() => setView('signup')}
        onLogin={() => setView(signedIn ? 'app' : 'login')}
        onEmergency={openEmergency}
      />
    )
  }

  if (view === 'login' || view === 'signup') {
    return (
      <AuthPage
        initialMode={view}
        onAuthenticated={() => setView('app')}
        onBack={() => setView('landing')}
      />
    )
  }

  return (
    <div className="app-shell">
      <header className="app-header">
        <Brand onClick={() => setView('landing')} />
        <div className="header-right">
          {session && <span className="header-hi">Hi, {displayName(session)}</span>}
          {signedIn ? (
            <button className="btn btn-ghost" onClick={handleLogOut}>
              Log out
            </button>
          ) : (
            <button className="btn btn-ghost" onClick={() => setView('landing')}>
              Home
            </button>
          )}
        </div>
      </header>
      <main className="app-main">
        {page === 'map' && FEATURES.nearbySafety && <MapPage />}
        {page === 'sos' && <SOSPage onOpenContacts={() => setPage('contacts')} />}
        {page === 'numbers' && <EmergencyNumbersPage />}
        {page === 'show' && <ShowScreenPage onClose={() => setPage('sos')} />}
        {page === 'contacts' && <ContactsPage />}
        {page === 'trips' && FEATURES.trips && <TripPlannerPage />}
        {page === 'safety' && <SafetyInfoPage />}
      </main>
      <NavBar current={page} onChange={setPage} />
    </div>
  )
}

export default App
