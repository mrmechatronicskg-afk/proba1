import type { ViewId } from '../types'

interface SidebarProps {
  active: ViewId
  onChange: (view: ViewId) => void
  openCount: number
}

const nav: { id: ViewId; label: string; hint: string; index: string }[] = [
  { id: 'pregled', label: 'Pregled', hint: 'Stanje sistema', index: '01' },
  { id: 'nalozi', label: 'Radni nalozi', hint: 'Aktivni poslovi', index: '02' },
  { id: 'oprema', label: 'Oprema', hint: 'Sredstva i status', index: '03' },
  { id: 'raspored', label: 'Raspored', hint: 'Nadolazeći servisi', index: '04' },
  { id: 'baza', label: 'Baza', hint: 'Uvoz / izvoz', index: '05' },
]

export function Sidebar({ active, onChange, openCount }: SidebarProps) {
  return (
    <aside className="sidebar">
      <div className="brand">
        <span className="brand-mark" aria-hidden="true" />
        <div>
          <p className="brand-name">Održavanje</p>
          <p className="brand-sub">Ops Control</p>
        </div>
      </div>

      <div className="live-dot" aria-live="polite">
        Live · pogon
      </div>

      <nav className="nav" aria-label="Glavna navigacija">
        {nav.map((item) => (
          <button
            key={item.id}
            type="button"
            className={`nav-item ${active === item.id ? 'is-active' : ''}`}
            onClick={() => onChange(item.id)}
          >
            <span className="nav-index">{item.index}</span>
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
