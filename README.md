# Održavanje — Kontrolna tabla

Web aplikacija za praćenje održavanja pogona sa **SQLite** bazom: radni nalozi, oprema, raspored i uvoz/izvoz podataka.

## Pokretanje

```bash
npm install
npm run dev
```

Pokreće API (`:3001`) i Vite (`:5173`). Otvori http://localhost:5173/

## Baza podataka

- SQLite fajl: `data/maintenance.db` (kreira se automatski sa seed podacima)
- U UI: sekcija **Baza**
  - uvoz **JSON** ili **SQLite (.db)**
  - izvoz JSON / `.db`
  - reset na seed

Primer JSON uvoza: `public/sample-import.json`

### JSON format

```json
{
  "technicians": [],
  "assets": [],
  "workOrders": []
}
```

SQLite mora imati tabele: `technicians`, `assets`, `work_orders`.

## Skripte

| Komanda | Opis |
|---|---|
| `npm run dev` | API + frontend |
| `npm run build` | produkcijski build frontenda |
| `npm run start` | samo API |
