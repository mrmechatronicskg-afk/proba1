import type { ViewId } from '../types'

interface SidebarProps {
  active: ViewId
  onChange: (view: ViewId) => void
  openCount: number
}

const nav: { id: ViewId; label: string; hint: string }[] = [
  { id: 'pregled', label: 'Pregled', hint: 'Stanje sistema' },
  { id: 'nalozi', label: 'Radni nalozi', hint: 'Aktivni poslovi' },
  { id: 'oprema', label: 'Oprema', hint: 'Sredstva i status' },
  { id: 'raspored', label: 'Raspored', hint: 'Nadolazeći servisi' },
]

export function Sidebar({ active, onChange, openCount }: SidebarProps) {
  return (
    <aside className="sidebar">
      <div className="brand">
        <span className="brand-mark" aria-hidden="true" />
        <div>
          <p className="brand-name">Održavanje</p>
          <p className="brand-sub">Kontrolna tabla</p>
        </div>
      </div>

      <nav className="nav" aria-label="Glavna navigacija">
        {nav.map((item) => (
          <button
            key={item.id}
            type="button"
            className={`nav-item ${active === item.id ? 'is-active' : ''}`}
            onClick={() => onChange(item.id)}
          >
            <span className="nav-label">{item.label}</span>
            <span className="nav-hint">{item.hint}</span>
            {item.id === 'nalozi' && openCount > 0 && (
              <span className="nav-count">{openCount}</span>
            )}
          </button>
        ))}
      </nav>

      <div className="sidebar-foot">
        <p className="plant">Pogon Kragujevac</p>
        <p className="shift">Smena A · 13. jul 2026</p>
      </div>
    </aside>
  )
}
