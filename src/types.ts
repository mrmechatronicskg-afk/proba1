export type WorkOrderStatus = 'otvoren' | 'u_toku' | 'cekaju_delovi' | 'zavrsen' | 'otkazan'
export type Priority = 'nizak' | 'srednji' | 'visok' | 'kritican'
export type AssetStatus = 'operativan' | 'na_odrzavanju' | 'van_rada' | 'rezerva'
export type ViewId = 'pregled' | 'nalozi' | 'oprema' | 'raspored' | 'baza'

export interface Technician {
  id: string
  name: string
  role: string
  activeOrders: number
}

export interface Asset {
  id: string
  name: string
  location: string
  category: string
  status: AssetStatus
  lastService: string
  nextService: string
  health: number
}

export interface WorkOrder {
  id: string
  title: string
  assetId: string
  status: WorkOrderStatus
  priority: Priority
  assigneeId: string | null
  dueDate: string
  createdAt: string
  description: string
  estimatedHours: number
}
