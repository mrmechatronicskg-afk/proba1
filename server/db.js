import Database from 'better-sqlite3'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { seedAssets, seedTechnicians, seedWorkOrders } from './seed.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
export const dataDir = path.join(__dirname, '..', 'data')
export const dbPath = path.join(dataDir, 'maintenance.db')

function createSchema(db) {
  db.exec(`
    PRAGMA foreign_keys = ON;

    CREATE TABLE IF NOT EXISTS technicians (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      role TEXT NOT NULL,
      active_orders INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS assets (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      location TEXT NOT NULL,
      category TEXT NOT NULL,
      status TEXT NOT NULL,
      last_service TEXT NOT NULL,
      next_service TEXT NOT NULL,
      health INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS work_orders (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      asset_id TEXT NOT NULL REFERENCES assets(id),
      status TEXT NOT NULL,
      priority TEXT NOT NULL,
      assignee_id TEXT REFERENCES technicians(id),
      due_date TEXT NOT NULL,
      created_at TEXT NOT NULL,
      description TEXT NOT NULL,
      estimated_hours REAL NOT NULL
    );
  `)
}

function seedIfEmpty(db) {
  const count = db.prepare('SELECT COUNT(*) AS n FROM work_orders').get().n
  if (count > 0) return

  const insertTech = db.prepare(
    `INSERT INTO technicians (id, name, role, active_orders) VALUES (@id, @name, @role, @activeOrders)`,
  )
  const insertAsset = db.prepare(
    `INSERT INTO assets (id, name, location, category, status, last_service, next_service, health)
     VALUES (@id, @name, @location, @category, @status, @lastService, @nextService, @health)`,
  )
  const insertOrder = db.prepare(
    `INSERT INTO work_orders
      (id, title, asset_id, status, priority, assignee_id, due_date, created_at, description, estimated_hours)
     VALUES
      (@id, @title, @assetId, @status, @priority, @assigneeId, @dueDate, @createdAt, @description, @estimatedHours)`,
  )

  const tx = db.transaction(() => {
    for (const t of seedTechnicians) insertTech.run(t)
    for (const a of seedAssets) insertAsset.run(a)
    for (const o of seedWorkOrders) insertOrder.run(o)
  })
  tx()
}

export function openDb(filePath = dbPath) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true })
  const db = new Database(filePath)
  db.pragma('journal_mode = WAL')
  createSchema(db)
  seedIfEmpty(db)
  return db
}

export function replaceDatabase(uploadedPath) {
  const incoming = new Database(uploadedPath, { readonly: true, fileMustExist: true })
  const tables = incoming
    .prepare(`SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%'`)
    .all()
    .map((t) => t.name)

  const required = ['technicians', 'assets', 'work_orders']
  const missing = required.filter((t) => !tables.includes(t))
  incoming.close()

  if (missing.length) {
    throw new Error(`SQLite fajl nema tabele: ${missing.join(', ')}`)
  }

  try {
    db.close()
  } catch {
    // ignore
  }

  const backup = `${dbPath}.bak`
  if (fs.existsSync(dbPath)) {
    fs.copyFileSync(dbPath, backup)
  }
  fs.copyFileSync(uploadedPath, dbPath)

  db = openDb(dbPath)
  return db
}

let db = openDb()

export function getDb() {
  return db
}

export function setDb(next) {
  try {
    db.close()
  } catch {
    // ignore
  }
  db = next
}

export function mapTechnician(row) {
  return {
    id: row.id,
    name: row.name,
    role: row.role,
    activeOrders: row.active_orders,
  }
}

export function mapAsset(row) {
  return {
    id: row.id,
    name: row.name,
    location: row.location,
    category: row.category,
    status: row.status,
    lastService: row.last_service,
    nextService: row.next_service,
    health: row.health,
  }
}

export function mapWorkOrder(row) {
  return {
    id: row.id,
    title: row.title,
    assetId: row.asset_id,
    status: row.status,
    priority: row.priority,
    assigneeId: row.assignee_id,
    dueDate: row.due_date,
    createdAt: row.created_at,
    description: row.description,
    estimatedHours: row.estimated_hours,
  }
}

export function importJsonPayload(payload) {
  const technicians = payload.technicians ?? []
  const assets = payload.assets ?? []
  const workOrders = payload.workOrders ?? payload.work_orders ?? []

  if (!Array.isArray(technicians) || !Array.isArray(assets) || !Array.isArray(workOrders)) {
    throw new Error('JSON mora imati nizove: technicians, assets, workOrders')
  }

  const database = getDb()
  const tx = database.transaction(() => {
    database.exec('DELETE FROM work_orders')
    database.exec('DELETE FROM assets')
    database.exec('DELETE FROM technicians')

    const insertTech = database.prepare(
      `INSERT INTO technicians (id, name, role, active_orders) VALUES (@id, @name, @role, @activeOrders)`,
    )
    const insertAsset = database.prepare(
      `INSERT INTO assets (id, name, location, category, status, last_service, next_service, health)
       VALUES (@id, @name, @location, @category, @status, @lastService, @nextService, @health)`,
    )
    const insertOrder = database.prepare(
      `INSERT INTO work_orders
        (id, title, asset_id, status, priority, assignee_id, due_date, created_at, description, estimated_hours)
       VALUES
        (@id, @title, @assetId, @status, @priority, @assigneeId, @dueDate, @createdAt, @description, @estimatedHours)`,
    )

    for (const t of technicians) {
      insertTech.run({
        id: t.id,
        name: t.name,
        role: t.role,
        activeOrders: t.activeOrders ?? t.active_orders ?? 0,
      })
    }
    for (const a of assets) {
      insertAsset.run({
        id: a.id,
        name: a.name,
        location: a.location,
        category: a.category,
        status: a.status,
        lastService: a.lastService ?? a.last_service,
        nextService: a.nextService ?? a.next_service,
        health: a.health,
      })
    }
    for (const o of workOrders) {
      insertOrder.run({
        id: o.id,
        title: o.title,
        assetId: o.assetId ?? o.asset_id,
        status: o.status,
        priority: o.priority,
        assigneeId: o.assigneeId ?? o.assignee_id ?? null,
        dueDate: o.dueDate ?? o.due_date,
        createdAt: o.createdAt ?? o.created_at,
        description: o.description,
        estimatedHours: o.estimatedHours ?? o.estimated_hours,
      })
    }
  })

  tx()

  return {
    technicians: technicians.length,
    assets: assets.length,
    workOrders: workOrders.length,
  }
}
