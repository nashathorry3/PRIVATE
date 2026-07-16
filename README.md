# Warehouse Management App

A self-contained warehouse management system with zero npm dependencies — built on Node.js's built-in HTTP server and `node:sqlite`.

## Features

- **Dashboard** — product/location counts, units on hand, total stock value, pending orders, low-stock alerts, recent activity.
- **Products** — SKUs with category, unit price, and reorder point; low-stock highlighting.
- **Locations** — bins/racks with zones and capacity limits (enforced on receive/transfer/adjust).
- **Inventory operations** — receive inbound stock, transfer between locations, and make audited adjustments with a required reason.
- **Orders** — create multi-line sales orders; shipping picks stock automatically from the fullest bins and fails atomically when stock is insufficient.
- **Audit trail** — every stock movement (receive, ship, transfer, adjust) is logged with references and timestamps.

## Requirements

- Node.js **22.5+** (uses the built-in `node:sqlite` module — no `npm install` needed).

## Getting started

```bash
npm run seed   # optional: load demo products, locations, stock, and orders
npm start      # serves the app on http://localhost:3000
```

For development with auto-reload: `npm run dev`. The SQLite database is created at `data/warehouse.db` (override with `WAREHOUSE_DB_PATH`). Set `PORT` to change the listen port.

## Tests

```bash
npm test
```

Runs an end-to-end API suite (in-memory SQLite) covering CRUD, capacity enforcement, transactional rollback, order lifecycle, low-stock reporting, and the audit log.

## API overview

| Method | Path | Description |
| --- | --- | --- |
| GET | `/api/dashboard` | Aggregated stats, low stock, recent activity |
| GET/POST | `/api/products` | List / create products |
| GET/PUT/DELETE | `/api/products/:id` | Read / update / delete a product |
| GET/POST | `/api/locations` | List / create locations |
| DELETE | `/api/locations/:id` | Delete an empty location |
| GET | `/api/inventory` | Stock on hand by product and location |
| GET | `/api/inventory/low-stock` | Products at or below their reorder point |
| POST | `/api/inventory/receive` | Receive stock into a location |
| POST | `/api/inventory/transfer` | Move stock between locations |
| POST | `/api/inventory/adjust` | Adjust stock with a required reason |
| GET/POST | `/api/orders` | List / create orders |
| POST | `/api/orders/:id/ship` | Ship a pending order (atomic multi-bin pick) |
| POST | `/api/orders/:id/cancel` | Cancel a pending order |
| GET | `/api/transactions?limit=N` | Audit trail (newest first) |

Monetary values are stored and returned as USD cents.

## Project layout

```
src/db.js      # SQLite schema + connection
src/store.js   # business logic (validation, transactions, picking)
src/server.js  # HTTP router + static file serving
src/seed.js    # demo data
public/        # single-page frontend (vanilla JS)
test/          # node:test API suite
```
