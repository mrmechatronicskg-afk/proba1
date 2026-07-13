import type { Asset, Technician, WorkOrder, WorkOrderStatus } from './types'

export interface BootstrapData {
  technicians: Technician[]
  assets: Asset[]
  workOrders: WorkOrder[]
  dbPath: string
}

async function parseError(res: Response): Promise<string> {
  try {
    const data = await res.json()
    return data.error || res.statusText
  } catch {
    return res.statusText
  }
}

export async function fetchBootstrap(): Promise<BootstrapData> {
  const res = await fetch('/api/bootstrap')
  if (!res.ok) throw new Error(await parseError(res))
  return res.json()
}

export async function updateWorkOrderStatus(
  id: string,
  status: WorkOrderStatus,
): Promise<WorkOrder> {
  const res = await fetch(`/api/work-orders/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status }),
  })
  if (!res.ok) throw new Error(await parseError(res))
  return res.json()
}

export async function importJsonFile(file: File) {
  const body = new FormData()
  body.append('file', file)
  const res = await fetch('/api/import/json', { method: 'POST', body })
  if (!res.ok) throw new Error(await parseError(res))
  return res.json()
}

export async function importSqliteFile(file: File) {
  const body = new FormData()
  body.append('file', file)
  const res = await fetch('/api/import/sqlite', { method: 'POST', body })
  if (!res.ok) throw new Error(await parseError(res))
  return res.json()
}

export async function resetDatabase() {
  const res = await fetch('/api/reset', { method: 'POST' })
  if (!res.ok) throw new Error(await parseError(res))
  return res.json()
}

export function exportJsonUrl() {
  return '/api/export/json'
}

export function exportSqliteUrl() {
  return '/api/export/sqlite'
}

export type { Asset, Technician, WorkOrder }
