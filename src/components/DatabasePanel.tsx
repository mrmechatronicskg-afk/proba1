import { useRef, useState } from 'react'
import {
  exportJsonUrl,
  exportSqliteUrl,
  importJsonFile,
  importSqliteFile,
  resetDatabase,
} from '../api'

interface DatabasePanelProps {
  dbPath: string
  counts: { technicians: number; assets: number; workOrders: number }
  onReload: () => Promise<void>
}

export function DatabasePanel({ dbPath, counts, onReload }: DatabasePanelProps) {
  const jsonRef = useRef<HTMLInputElement>(null)
  const sqliteRef = useRef<HTMLInputElement>(null)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  async function run(action: () => Promise<unknown>, success: string) {
    setBusy(true)
    setError(null)
    setMessage(null)
    try {
      await action()
      await onReload()
      setMessage(success)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Greška')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="view database-view">
      <header className="view-header">
        <div>
          <span className="view-kicker">Data layer</span>
          <h1>Baza podataka</h1>
          <p>Uvezi JSON ili SQLite (.db), izvezi trenutno stanje, ili vrati seed podatke.</p>
        </div>
      </header>

      <div className="stat-row db-stats">
        <div className="stat">
          <span className="stat-label">Tehničari</span>
          <strong className="stat-value">{counts.technicians}</strong>
        </div>
        <div className="stat">
          <span className="stat-label">Oprema</span>
          <strong className="stat-value">{counts.assets}</strong>
        </div>
        <div className="stat">
          <span className="stat-label">Nalozi</span>
          <strong className="stat-value">{counts.workOrders}</strong>
        </div>
        <div className="stat">
          <span className="stat-label">Engine</span>
          <strong className="stat-value engine">SQLite</strong>
          <span className="stat-meta truncate" title={dbPath}>
            {dbPath.split(/[/\\]/).pop()}
          </span>
        </div>
      </div>

      <div className="db-grid">
        <section className="panel db-card">
          <div className="panel-head">
            <h2>Uvezi JSON</h2>
            <span className="panel-note">.json</span>
          </div>
          <p className="db-copy">
            Format: <code>technicians</code>, <code>assets</code>, <code>workOrders</code>.
            Postojeći podaci se zamenjuju.
          </p>
          <input
            ref={jsonRef}
            type="file"
            accept="application/json,.json"
            className="sr-only"
            onChange={(e) => {
              const file = e.target.files?.[0]
              if (!file) return
              void run(() => importJsonFile(file), `Uvezen JSON: ${file.name}`)
              e.target.value = ''
            }}
          />
          <button
            type="button"
            className="btn-primary"
            disabled={busy}
            onClick={() => jsonRef.current?.click()}
          >
            Izaberi JSON
          </button>
        </section>

        <section className="panel db-card">
          <div className="panel-head">
            <h2>Uvezi SQLite</h2>
            <span className="panel-note">.db</span>
          </div>
          <p className="db-copy">
            Fajl mora imati tabele <code>technicians</code>, <code>assets</code>,{' '}
            <code>work_orders</code>.
          </p>
          <input
            ref={sqliteRef}
            type="file"
            accept=".db,application/x-sqlite3,application/octet-stream"
            className="sr-only"
            onChange={(e) => {
              const file = e.target.files?.[0]
              if (!file) return
              void run(() => importSqliteFile(file), `Uvezena baza: ${file.name}`)
              e.target.value = ''
            }}
          />
          <button
            type="button"
            className="btn-primary"
            disabled={busy}
            onClick={() => sqliteRef.current?.click()}
          >
            Izaberi .db
          </button>
        </section>

        <section className="panel db-card">
          <div className="panel-head">
            <h2>Izvoz</h2>
            <span className="panel-note">download</span>
          </div>
          <p className="db-copy">Sačuvaj trenutnu bazu kao JSON ili SQLite fajl.</p>
          <div className="db-actions">
            <a className="btn-ghost" href={exportJsonUrl()}>
              Preuzmi JSON
            </a>
            <a className="btn-ghost" href={exportSqliteUrl()}>
              Preuzmi .db
            </a>
          </div>
        </section>

        <section className="panel db-card">
          <div className="panel-head">
            <h2>Reset</h2>
            <span className="panel-note">seed</span>
          </div>
          <p className="db-copy">Briše lokalnu bazu i vraća početne demo podatke.</p>
          <button
            type="button"
            className="btn-danger"
            disabled={busy}
            onClick={() => {
              if (!confirm('Resetovati bazu na seed podatke?')) return
              void run(() => resetDatabase(), 'Baza resetovana na seed')
            }}
          >
            Resetuj bazu
          </button>
        </section>
      </div>

      {(message || error) && (
        <p className={`db-feedback ${error ? 'is-error' : 'is-ok'}`} role="status">
          {error ?? message}
        </p>
      )}
    </div>
  )
}
