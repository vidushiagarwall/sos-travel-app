import { TABS, type Page } from '../components/NavBar'

// One line on what each page is for. Pages switched off in features.ts are skipped.
const ABOUT: Partial<Record<Page, string>> = {
  sos: 'Send your location to your trusted contacts in one tap.',
  numbers: 'Police, ambulance and fire numbers. Tap to call.',
  show: 'Big cards to show someone when you need help.',
  contacts: 'The people who get your SOS and trip messages.',
  safety: 'Emergency numbers and embassies for where you are now.',
  trips: 'Plan a trip and share it with your family.',
  map: 'Police, hospitals and pharmacies near you.',
}

// Tiles have room for longer names than the tab bar
const TITLE: Partial<Record<Page, string>> = {
  sos: 'SOS',
  numbers: 'Emergency numbers',
  show: 'Show this screen',
  safety: 'Safety info',
}

/** The Home tab: a tile for every page, so you can jump anywhere in one tap. */
export function DashboardPage({ name, onOpen }: { name?: string; onOpen: (page: Page) => void }) {
  const tiles = TABS.filter((t) => t.id !== 'home')

  return (
    <div>
      <h1 className="page-title">{name ? `Hi, ${name}` : 'Your safety dashboard'}</h1>
      <p className="page-sub">Where do you want to go?</p>
      <div className="dash-grid">
        {tiles.map(({ id, label, Icon }) => (
          <button
            key={id}
            type="button"
            className={id === 'sos' ? 'dash-tile sos' : 'dash-tile'}
            onClick={() => onOpen(id)}
          >
            <Icon />
            <strong>{TITLE[id] ?? label}</strong>
            <span>{ABOUT[id]}</span>
          </button>
        ))}
      </div>
      <p className="disclaimer">In danger? Call the local emergency number first. HerWay doesn't replace emergency services.</p>
    </div>
  )
}
