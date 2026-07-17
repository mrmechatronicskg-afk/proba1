import { useMemo, useState } from 'react'
import type { Asset, Technician, WorkOrder, WorkOrderStatus } from '../types'
import { Badge } from './Badge'
import { formatDate, isOverdue, statusLabels } from '../lib/labels'

interface WorkOrdersProps {
  orders: WorkOrder[]
  assets: Asset[]
  technicians: Technician[]
  onStatusChange: (id: string, status: WorkOrderStatus) => void
}

type Filter = 'svi' | WorkOrderStatus | 'kasne'

export function WorkOrders({
  orders,
  assets,
  technicians,
  onStatusChange,
}: WorkOrdersProps) {
  const [filter, setFilter] = useState<Filter>('svi')
  const [query, setQuery] = useState('')
  const [selectedId, setSelectedId] = useState<string | null>(orders[0]?.id ?? null)

  const filtered = useMemo(() => {
    return orders.filter((o) => {
      const matchesFilter =
        filter === 'svi' ||
        (filter === 'kasne'
          ? isOverdue(o.dueDate, o.status)
          : o.status === filter)
      const q = query.trim().toLowerCase()
      const asset = assets.find((a) => a.id === o.assetId)
      const matchesQuery =
        !q ||
        o.title.toLowerCase().includes(q) ||
        o.id.toLowerCase().includes(q) ||
        (asset?.name.toLowerCase().includes(q) ?? false)
      return matchesFilter && matchesQuery
    })
  }, [orders, assets, filter, query])

  const selected = orders.find((o) => o.id === selectedId) ?? filtered[0] ?? null
  const selectedAsset = selected
    ? assets.find((a) => a.id === selected.assetId)
    : undefined
  const selectedTech = selected
    ? technicians.find((t) => t.id === selected.assigneeId)
    : undefined

  const filters: { id: Filter; label: string }[] = [
    { id: 'svi', label: 'Svi' },
    { id: 'otvoren', label: 'Otvoreni' },
    { id: 'u_toku', label: 'U toku' },
    { id: 'cekaju_delovi', label: 'Čekaju delovi' },
    { id: 'kasne', label: 'Kasne' },
    { id: 'zavrsen', label: 'Završeni' },
  ]

  return (
    <div className="view work-orders">
      <header className="view-header">
        <div>
          <span className="view-kicker">Work orders</span>
          <h1>Radni nalozi</h1>
          <p>Praćenje, filtriranje i ažuriranje statusa održavanja.</p>
        </div>
      </header>

      <div className="toolbar">
        <div className="filter-bar" role="tablist" aria-label="Filter naloga">
          {filters.map((f) => (
            <button
              key={f.id}
              type="button"
              role="tab"
              aria-selected={filter === f.id}
              className={`filter-chip ${filter === f.id ? 'is-active' : ''}`}
              onClick={() => setFilter(f.id)}
            >
              {f.label}
            </button>
          ))}
        </div>
        <label className="search">
          <span className="sr-only">Pretraga</span>
          <input
            type="search"
            placeholder="Pretraži nalog ili opremu…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </label>
      </div>

      <div className="orders-layout">
        <div className="orders-table-wrap">
          <table className="orders-table">
            <thead>
              <tr>
                <th>Nalog</th>
                <th>Prioritet</th>
                <th>Status</th>
                <th>Rok</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((order) => {
                const asset = assets.find((a) => a.id === order.assetId)
                const overdue = isOverdue(order.dueDate, order.status)
                return (
                  <tr
                    key={order.id}
                    className={selected?.id === order.id ? 'is-selected' : ''}
                    onClick={() => setSelectedId(order.id)}
                  >
                    <td>
                      <span className="order-id">{order.id}</span>
                      <span className="cell-title">{order.title}</span>
                      <span className="cell-sub">{asset?.name}</span>
                    </td>
                    <td>
                      <Badge kind="priority" value={order.priority} />
                    </td>
                    <td>
                      <Badge kind="status" value={order.status} />
                    </td>
                    <td className={overdue ? 'date-overdue' : ''}>
                      {formatDate(order.dueDate)}
                      {overdue ? ' · kasni' : ''}
                    </td>
                  </tr>
                )
              })}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={4} className="empty">
                    Nema naloga za izabrani filter.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {selected && (
          <aside className="detail-panel" aria-live="polite">
            <div className="detail-head">
              <span className="order-id">{selected.id}</span>
              <div className="detail-badges">
                <Badge kind="priority" value={selected.priority} />
                <Badge kind="status" value={selected.status} />
              </div>
            </div>
            <h2>{selected.title}</h2>
            <p className="detail-desc">{selected.description}</p>

            <dl className="detail-meta">
              <div>
                <dt>Oprema</dt>
                <dd>{selectedAsset?.name ?? '—'}</dd>
              </div>
              <div>
                <dt>Lokacija</dt>
                <dd>{selectedAsset?.location ?? '—'}</dd>
              </div>
              <div>
                <dt>Dodeljen</dt>
                <dd>{selectedTech?.name ?? 'Nedodeljen'}</dd>
              </div>
              <div>
                <dt>Rok</dt>
                <dd>{formatDate(selected.dueDate)}</dd>
              </div>
              <div>
                <dt>Procenjeno</dt>
                <dd>{selected.estimatedHours} h</dd>
              </div>
              <div>
                <dt>Kreiran</dt>
                <dd>{formatDate(selected.createdAt)}</dd>
              </div>
            </dl>

            <label className="status-select">
              <span>Ažuriraj status</span>
              <select
                value={selected.status}
                onChange={(e) =>
                  onStatusChange(selected.id, e.target.value as WorkOrderStatus)
                }
              >
                {(Object.keys(statusLabels) as WorkOrderStatus[]).map((s) => (
                  <option key={s} value={s}>
                    {statusLabels[s]}
                  </option>
                ))}
              </select>
            </label>
          </aside>
        )}
      </div>
    </div>
  )
}
