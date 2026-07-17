import { useMemo, useState } from 'react'
import type { Asset, AssetStatus } from '../types'
import { Badge } from './Badge'
import { assetStatusLabels, formatDate } from '../lib/labels'

interface AssetsProps {
  assets: Asset[]
}

type Filter = 'svi' | AssetStatus

export function Assets({ assets }: AssetsProps) {
  const [filter, setFilter] = useState<Filter>('svi')

  const filtered = useMemo(
    () => (filter === 'svi' ? assets : assets.filter((a) => a.status === filter)),
    [assets, filter],
  )

  const filters: { id: Filter; label: string }[] = [
    { id: 'svi', label: 'Sva' },
    { id: 'operativan', label: 'Operativna' },
    { id: 'na_odrzavanju', label: 'Na održavanju' },
    { id: 'van_rada', label: 'Van rada' },
    { id: 'rezerva', label: 'Rezerva' },
  ]

  return (
    <div className="view assets-view">
      <header className="view-header">
        <div>
          <span className="view-kicker">Assets</span>
          <h1>Oprema</h1>
          <p>Status sredstava, zdravlje i planirani servisi.</p>
        </div>
      </header>

      <div className="filter-bar" role="tablist" aria-label="Filter opreme">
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
            {f.id !== 'svi' && (
              <span className="chip-count">
                {assets.filter((a) => a.status === f.id).length}
              </span>
            )}
          </button>
        ))}
      </div>

      <div className="asset-grid">
        {filtered.map((asset, i) => (
          <article
            key={asset.id}
            className="asset-item"
            style={{ animationDelay: `${i * 45}ms` }}
          >
            <div className="asset-top">
              <div>
                <h2>{asset.name}</h2>
                <p className="asset-loc">{asset.location}</p>
              </div>
              <Badge kind="asset" value={asset.status} />
            </div>

            <div className="health">
              <div className="health-head">
                <span>Zdravlje</span>
                <strong>{asset.health}%</strong>
              </div>
              <div
                className="health-track"
                role="progressbar"
                aria-valuenow={asset.health}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label={`Zdravlje opreme ${asset.name}`}
              >
                <div
                  className={`health-fill health-${healthTone(asset.health)}`}
                  style={{ width: `${asset.health}%` }}
                />
              </div>
            </div>

            <dl className="asset-meta">
              <div>
                <dt>Kategorija</dt>
                <dd>{asset.category}</dd>
              </div>
              <div>
                <dt>Poslednji servis</dt>
                <dd>{formatDate(asset.lastService)}</dd>
              </div>
              <div>
                <dt>Sledeći servis</dt>
                <dd>{formatDate(asset.nextService)}</dd>
              </div>
              <div>
                <dt>Status</dt>
                <dd>{assetStatusLabels[asset.status]}</dd>
              </div>
            </dl>
          </article>
        ))}
      </div>
    </div>
  )
}

function healthTone(health: number): 'good' | 'mid' | 'bad' {
  if (health >= 75) return 'good'
  if (health >= 45) return 'mid'
  return 'bad'
}
