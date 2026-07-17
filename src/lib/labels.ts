import type { AssetStatus, Priority, WorkOrderStatus } from '../types'

export const statusLabels: Record<WorkOrderStatus, string> = {
  otvoren: 'Otvoren',
  u_toku: 'U toku',
  cekaju_delovi: 'Čekaju delovi',
  zavrsen: 'Završen',
  otkazan: 'Otkazan',
}

export const priorityLabels: Record<Priority, string> = {
  nizak: 'Nizak',
  srednji: 'Srednji',
  visok: 'Visok',
  kritican: 'Kritičan',
}

export const assetStatusLabels: Record<AssetStatus, string> = {
  operativan: 'Operativan',
  na_odrzavanju: 'Na održavanju',
  van_rada: 'Van rada',
  rezerva: 'Rezerva',
}

export function formatDate(iso: string): string {
  const d = new Date(iso + 'T12:00:00')
  return d.toLocaleDateString('sr-RS', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  })
}

export function isOverdue(dueDate: string, status: WorkOrderStatus): boolean {
  if (status === 'zavrsen' || status === 'otkazan') return false
  const today = new Date('2026-07-13T12:00:00')
  const due = new Date(dueDate + 'T12:00:00')
  return due < today
}

export function daysUntil(dueDate: string): number {
  const today = new Date('2026-07-13T12:00:00')
  const due = new Date(dueDate + 'T12:00:00')
  return Math.round((due.getTime() - today.getTime()) / (1000 * 60 * 60 * 24))
}
