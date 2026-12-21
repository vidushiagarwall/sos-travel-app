import { IconHome, IconMap, IconSOS, IconUsers, IconRoute, IconInfo, IconPhone, IconCard } from './icons'
import { FEATURES } from '../features'

export type Page = 'home' | 'map' | 'sos' | 'numbers' | 'show' | 'contacts' | 'trips' | 'safety'

const ALL_TABS: { id: Page; label: string; Icon: typeof IconMap }[] = [
  { id: 'home', label: 'Home', Icon: IconHome },
  { id: 'map', label: 'Map', Icon: IconMap },
  { id: 'sos', label: 'SOS', Icon: IconSOS },
  { id: 'numbers', label: 'Numbers', Icon: IconPhone },
  { id: 'show', label: 'Show', Icon: IconCard },
  { id: 'contacts', label: 'Contacts', Icon: IconUsers },
  { id: 'trips', label: 'Trips', Icon: IconRoute },
  { id: 'safety', label: 'Safety', Icon: IconInfo },
]

export const TABS = ALL_TABS.filter(
  (t) => (t.id !== 'map' || FEATURES.nearbySafety) && (t.id !== 'trips' || FEATURES.trips),
)

export function NavBar({ current, onChange }: { current: Page; onChange: (page: Page) => void }) {
  return (
    <nav className="navbar">
      {TABS.map(({ id, label, Icon }) => (
        <button
          key={id}
          className={
            (id === current ? 'nav-tab active' : 'nav-tab') + (id === 'sos' ? ' sos' : '')
          }
          onClick={() => onChange(id)}
        >
          <Icon />
          {label}
        </button>
      ))}
    </nav>
  )
}
