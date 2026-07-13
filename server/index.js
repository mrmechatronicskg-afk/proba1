import express from 'express'
import cors from 'cors'
import multer from 'multer'
import fs from 'node:fs'
import path from 'node:path'
import os from 'node:os'
import {
  getDb,
  setDb,
  openDb,
  dbPath,
  mapTechnician,
  mapAsset,
  mapWorkOrder,
  importJsonPayload,
  replaceDatabase,
} from './db.js'

const app = express()
const PORT = process.env.PORT || 3001
const upload = multer({ dest: path.join(os.tmpdir(), 'maintenance-uploads') })

app.use(cors())
app.use(express.json({ limit: '5mb' }))

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, db: dbPath })
})

app.get('/api/bootstrap', (_req, res) => {
  const db = getDb()
  const technicians = db.prepare('SELECT * FROM technicians ORDER BY name').all().map(mapTechnician)
  const assets = db.prepare('SELECT * FROM assets ORDER BY name').all().map(mapAsset)
  const workOrders = db
    .prepare('SELECT * FROM work_orders ORDER BY due_date ASC, id ASC')
    .all()
    .map(mapWorkOrder)

  res.json({ technicians, assets, workOrders, dbPath })
})

app.patch('/api/work-orders/:id', (req, res) => {
  const { status } = req.body ?? {}
  const allowed = ['otvoren', 'u_toku', 'cekaju_delovi', 'zavrsen', 'otkazan']
  if (!allowed.includes(status)) {
    return res.status(400).json({ error: 'Nevažeći status' })
  }

  const db = getDb()
  const result = db.prepare('UPDATE work_orders SET status = ? WHERE id = ?').run(status, req.params.id)
  if (result.changes === 0) {
    return res.status(404).json({ error: 'Nalog nije pronađen' })
  }

  const row = db.prepare('SELECT * FROM work_orders WHERE id = ?').get(req.params.id)
  res.json(mapWorkOrder(row))
})

app.post('/api/import/json', upload.single('file'), (req, res) => {
  try {
    let payload
    if (req.file) {
      const raw = fs.readFileSync(req.file.path, 'utf8')
      payload = JSON.parse(raw)
      fs.unlinkSync(req.file.path)
    } else {
      payload = req.body
    }

    const stats = importJsonPayload(payload)
    res.json({ ok: true, imported: stats })
  } catch (err) {
    res.status(400).json({ error: err.message || 'Neuspešan JSON uvoz' })
  }
})

app.post('/api/import/sqlite', upload.single('file'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'Pošalji .db fajl' })
  }

  try {
    replaceDatabase(req.file.path)
    fs.unlinkSync(req.file.path)
    const counts = {
      technicians: getDb().prepare('SELECT COUNT(*) AS n FROM technicians').get().n,
      assets: getDb().prepare('SELECT COUNT(*) AS n FROM assets').get().n,
      workOrders: getDb().prepare('SELECT COUNT(*) AS n FROM work_orders').get().n,
    }
    res.json({ ok: true, imported: counts })
  } catch (err) {
    try {
      fs.unlinkSync(req.file.path)
    } catch {
      // ignore
    }
    res.status(400).json({ error: err.message || 'Neuspešan SQLite uvoz' })
  }
})

app.get('/api/export/json', (_req, res) => {
  const db = getDb()
  const payload = {
    technicians: db.prepare('SELECT * FROM technicians').all().map(mapTechnician),
    assets: db.prepare('SELECT * FROM assets').all().map(mapAsset),
    workOrders: db.prepare('SELECT * FROM work_orders').all().map(mapWorkOrder),
  }
  res.setHeader('Content-Disposition', 'attachment; filename="maintenance-export.json"')
  res.json(payload)
})

app.get('/api/export/sqlite', (_req, res) => {
  // checkpoint WAL so the file is consistent
  getDb().pragma('wal_checkpoint(TRUNCATE)')
  res.download(dbPath, 'maintenance.db')
})

app.post('/api/reset', (_req, res) => {
  try {
    getDb().close()
  } catch {
    // ignore
  }
  for (const suffix of ['', '-wal', '-shm', '.bak']) {
    const p = `${dbPath}${suffix}`
    if (fs.existsSync(p)) fs.unlinkSync(p)
  }
  setDb(openDb())
  res.json({ ok: true })
})

app.listen(PORT, () => {
  console.log(`API http://localhost:${PORT}`)
  console.log(`SQLite ${dbPath}`)
})
