import { startTransition, useState } from 'react'
import { assets, initialWorkOrders, technicians } from './data/mockData'
import { Sidebar } from './components/Sidebar'
import { Overview } from './components/Overview'
import { WorkOrders } from './components/WorkOrders'
import { Assets } from './components/Assets'
import { Schedule } from './components/Schedule'
import type { ViewId, WorkOrder, WorkOrderStatus } from './types'
import './App.css'

function App() {
  const [view, setView] = useState<ViewId>('pregled')
  const [orders, setOrders] = useState<WorkOrder[]>(initialWorkOrders)

  const openCount = orders.filter(
    (o) => o.status !== 'zavrsen' && o.status !== 'otkazan',
  ).length

  function handleViewChange(next: ViewId) {
    startTransition(() => setView(next))
  }

  function handleStatusChange(id: string, status: WorkOrderStatus) {
    setOrders((prev) =>
      prev.map((o) => (o.id === id ? { ...o, status } : o)),
    )
  }

  return (
    <div className="app-shell">
      <Sidebar active={view} onChange={handleViewChange} openCount={openCount} />
      <main className="main" key={view}>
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
      </main>
    </div>
  )
}

export default App
