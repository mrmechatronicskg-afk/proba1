import type { Asset, Technician, WorkOrder } from '../types'
import { Badge } from './Badge'
import { formatDate, isOverdue } from '../lib/labels'

interface OverviewProps {
  orders: WorkOrder[]
  assets: Asset[]
  technicians: Technician[]
  onOpenOrders: () => void
}

export function Overview({ orders, assets, technicians, onOpenOrders }: OverviewProps) {
  const open = orders.filter((o) => o.status !== 'zavrsen' && o.status !== 'otkazan')
  const overdue = open.filter((o) => isOverdue(o.dueDate, o.status))
  const critical = open.filter((o) => o.priority === 'kritican')
  const down = assets.filter((a) => a.status === 'van_rada' || a.status === 'na_odrzavanju')
  const avgHealth = Math.round(
    assets.reduce((sum, a) => sum + a.health, 0) / assets.length,
  )

  const urgent = [...open]
    .sort((a, b) => {
      const rank = { kritican: 0, visok: 1, srednji: 2, nizak: 3 }
      return rank[a.priority] - rank[b.priority] || a.dueDate.localeCompare(b.dueDate)
    })
    .slice(0, 4)

  return (
    <div className="view overview">
      <header className="view-header">
        <div>
          <span className="view-kicker">Realtime overview</span>
          <h1>Pregled pogona</h1>
          <p>Trenutno stanje održavanja, prioritetni nalozi i kapacitet tima.</p>
        </div>
        <button type="button" className="btn-primary" onClick={onOpenOrders}>
          Svi nalozi →
        </button>
      </header>

      <div className="stat-row">
        <div className="stat">
          <span className="stat-label">Otvoreni nalozi</span>
          <strong className="stat-value">{open.length}</strong>
          <span className="stat-meta">{overdue.length} kasni</span>
        </div>
        <div className="stat">
          <span className="stat-label">Kritični</span>
          <strong className="stat-value accent">{critical.length}</strong>
          <span className="stat-meta">zahtevaju reakciju</span>
        </div>
        <div className="stat">
          <span className="stat-label">Oprema van linije</span>
          <strong className="stat-value">{down.length}</strong>
          <span className="stat-meta">od {assets.length} ukupno</span>
        </div>
        <div className="stat">
          <span className="stat-label">Prosečno zdravlje</span>
          <strong className="stat-value">{avgHealth}%</strong>
          <span className="stat-meta">svih sredstava</span>
        </div>
      </div>

      <div className="split">
        <section className="panel">
          <div className="panel-head">
            <h2>Prioritetni nalozi</h2>
            <span className="panel-note">Po hitnosti</span>
          </div>
          <ul className="order-list">
            {urgent.map((order, i) => {
              const asset = assets.find((a) => a.id === order.assetId)
              const tech = technicians.find((t) => t.id === order.assigneeId)
              return (
                <li
                  key={order.id}
                  className="order-row"
                  style={{ animationDelay: `${i * 70}ms` }}
                >
                  <div className="order-main">
                    <div className="order-id-line">
                      <span className="order-id">{order.id}</span>
                      <Badge kind="priority" value={order.priority} />
                      <Badge kind="status" value={order.status} />
                      {isOverdue(order.dueDate, order.status) && (
                        <span className="overdue-tag">Kasni</span>
                      )}
                    </div>
                    <p className="order-title">{order.title}</p>
                    <p className="order-sub">
                      {asset?.name} · rok {formatDate(order.dueDate)}
                      {tech ? ` · ${tech.name}` : ' · nedodeljen'}
                    </p>
                  </div>
                </li>
              )
            })}
          </ul>
        </section>

        <section className="panel">
          <div className="panel-head">
            <h2>Tim na terenu</h2>
            <span className="panel-note">Aktivni nalozi</span>
          </div>
          <ul className="tech-list">
            {technicians.map((tech, i) => (
              <li
                key={tech.id}
                className="tech-row"
                style={{ animationDelay: `${i * 70}ms` }}
              >
                <div className="tech-avatar" aria-hidden="true">
                  {tech.name
                    .split(' ')
                    .map((n) => n[0])
                    .join('')}
                </div>
                <div>
                  <p className="tech-name">{tech.name}</p>
                  <p className="tech-role">{tech.role}</p>
                </div>
                <span className="tech-load">{tech.activeOrders}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  )
}
