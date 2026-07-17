import { useMemo } from 'react'
import type { Asset, WorkOrder } from '../types'
import { Badge } from './Badge'
import { daysUntil, formatDate } from '../lib/labels'

interface ScheduleProps {
  orders: WorkOrder[]
  assets: Asset[]
}

export function Schedule({ orders, assets }: ScheduleProps) {
  const upcoming = useMemo(() => {
    const fromOrders = orders
      .filter((o) => o.status !== 'zavrsen' && o.status !== 'otkazan')
      .map((o) => {
        const asset = assets.find((a) => a.id === o.assetId)
        return {
          id: o.id,
          title: o.title,
          date: o.dueDate,
          kind: 'nalog' as const,
          priority: o.priority,
          assetName: asset?.name ?? '—',
          location: asset?.location ?? '—',
        }
      })

    const fromAssets = assets.map((a) => ({
      id: `svc-${a.id}`,
      title: `Planirani servis · ${a.name}`,
      date: a.nextService,
      kind: 'servis' as const,
      priority: null,
      assetName: a.name,
      location: a.location,
    }))

    return [...fromOrders, ...fromAssets].sort((a, b) =>
      a.date.localeCompare(b.date),
    )
  }, [orders, assets])

  const grouped = useMemo(() => {
    const map = new Map<string, typeof upcoming>()
    for (const item of upcoming) {
      const list = map.get(item.date) ?? []
      list.push(item)
      map.set(item.date, list)
    }
    return [...map.entries()]
  }, [upcoming])

  return (
    <div className="view schedule-view">
      <header className="view-header">
        <div>
          <span className="view-kicker">Schedule</span>
          <h1>Raspored</h1>
          <p>Nadolazeći rokovi naloga i planirani servisi.</p>
        </div>
      </header>

      <ol className="timeline">
        {grouped.map(([date, items], gi) => {
          const delta = daysUntil(date)
          const when =
            delta === 0
              ? 'Danas'
              : delta === 1
                ? 'Sutra'
                : delta < 0
                  ? `Kasni ${Math.abs(delta)}d`
                  : `Za ${delta}d`

          return (
            <li
              key={date}
              className="timeline-day"
              style={{ animationDelay: `${gi * 50}ms` }}
            >
              <div className="timeline-date">
                <strong>{formatDate(date)}</strong>
                <span className={delta < 0 ? 'when late' : 'when'}>{when}</span>
              </div>
              <ul className="timeline-items">
                {items.map((item) => (
                  <li key={item.id} className="timeline-item">
                    <div className="timeline-main">
                      <span className={`kind kind-${item.kind}`}>
                        {item.kind === 'nalog' ? 'Nalog' : 'Servis'}
                      </span>
                      {item.priority && (
                        <Badge kind="priority" value={item.priority} />
                      )}
                      <p className="timeline-title">{item.title}</p>
                      <p className="timeline-sub">
                        {item.assetName} · {item.location}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            </li>
          )
        })}
      </ol>
    </div>
  )
}
