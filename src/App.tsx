import { startTransition, useCallback, useEffect, useState } from 'react'
import { fetchBootstrap, updateWorkOrderStatus } from './api'
import { Sidebar } from './components/Sidebar'
import { Overview } from './components/Overview'
import { WorkOrders } from './components/WorkOrders'
import { Assets } from './components/Assets'
import { Schedule } from './components/Schedule'
import { DatabasePanel } from './components/DatabasePanel'
import type { Asset, Technician, ViewId, WorkOrder, WorkOrderStatus } from './types'
import './App.css'

function App() {
  const [view, setView] = useState<ViewId>('pregled')
  const [orders, setOrders] = useState<WorkOrder[]>([])
  const [assets, setAssets] = useState<Asset[]>([])
  const [technicians, setTechnicians] = useState<Technician[]>([])
  const [dbPath, setDbPath] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const loadData = useCallback(async () => {
    const data = await fetchBootstrap()
    setOrders(data.workOrders)
    setAssets(data.assets)
    setTechnicians(data.technicians)
    setDbPath(data.dbPath)
  }, [])

  useEffect(() => {
    let cancelled = false
    ;(async () => {
      try {
        setLoading(true)
        await loadData()
        if (!cancelled) setError(null)
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'API nije dostupan')
        }
      } finally {
        if (!cancelled) setLoading(false)
      }
    })()
    return () => {
      cancelled = true
    }
  }, [loadData])

  const openCount = orders.filter(
    (o) => o.status !== 'zavrsen' && o.status !== 'otkazan',
  ).length

  function handleViewChange(next: ViewId) {
    startTransition(() => setView(next))
  }

  async function handleStatusChange(id: string, status: WorkOrderStatus) {
    const previous = orders
    setOrders((prev) => prev.map((o) => (o.id === id ? { ...o, status } : o)))
    try {
      const updated = await updateWorkOrderStatus(id, status)
      setOrders((prev) => prev.map((o) => (o.id === id ? updated : o)))
    } catch (err) {
      setOrders(previous)
      setError(err instanceof Error ? err.message : 'Greška pri čuvanju')
    }
  }

  return (
    <div className="app-shell">
      <Sidebar active={view} onChange={handleViewChange} openCount={openCount} />
      <main className="main" key={view}>
        {loading && (
          <div className="boot-state">
            <p className="view-kicker">Boot</p>
            <h1>Učitavanje baze…</h1>
          </div>
        )}

        {!loading && error && view !== 'baza' && (
          <div className="boot-state">
            <p className="view-kicker">API</p>
            <h1>Baza nije dostupna</h1>
            <p>{error}</p>
            <p className="boot-hint">Pokreni: <code>npm run dev</code> (API + Vite)</p>
            <button type="button" className="btn-primary" onClick={() => handleViewChange('baza')}>
              Idi na bazu
            </button>
          </div>
        )}

        {!loading && (!error || view === 'baza') && (
          <>
            {view === 'pregled' && (
              <Overview
                orders={orders}
                assets={assets}
                technicians={technicians}
                onOpenOrders={() => handleViewChange('nalozi')}
              />
            )}
            {view === 'nalozi' && (
              <WorkOrders
                orders={orders}
                assets={assets}
                technicians={technicians}
                onStatusChange={handleStatusChange}
              />
            )}
            {view === 'oprema' && <Assets assets={assets} />}
            {view === 'raspored' && <Schedule orders={orders} assets={assets} />}
            {view === 'baza' && (
              <DatabasePanel
                dbPath={dbPath}
                counts={{
                  technicians: technicians.length,
                  assets: assets.length,
                  workOrders: orders.length,
                }}
                onReload={async () => {
                  await loadData()
                  setError(null)
                }}
              />
            )}
          </>
        )}
      </main>
    </div>
  )
}

export default App
