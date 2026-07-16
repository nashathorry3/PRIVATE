'use strict';

// Populates the database with demo data. Safe to re-run: it skips seeding
// if any products already exist.

const { open } = require('./db');
const { Store } = require('./store');

function seed(db) {
  const store = new Store(db);
  const existing = db.prepare('SELECT COUNT(*) AS n FROM products').get().n;
  if (existing > 0) {
    console.log('Database already has products; skipping seed.');
    return false;
  }

  const locations = [
    { code: 'A-01', name: 'Aisle A, Rack 1', zone: 'A', capacity: 500 },
    { code: 'A-02', name: 'Aisle A, Rack 2', zone: 'A', capacity: 500 },
    { code: 'B-01', name: 'Aisle B, Rack 1', zone: 'B', capacity: 800 },
    { code: 'B-02', name: 'Aisle B, Rack 2', zone: 'B', capacity: 800 },
    { code: 'DOCK', name: 'Receiving Dock', zone: 'DOCK', capacity: 2000 },
  ].map((l) => store.createLocation(l));

  const products = [
    { sku: 'WID-100', name: 'Widget, Standard', category: 'Widgets', unit_price: 499, reorder_point: 50 },
    { sku: 'WID-200', name: 'Widget, Heavy Duty', category: 'Widgets', unit_price: 1299, reorder_point: 30 },
    { sku: 'GAD-050', name: 'Gadget Mini', category: 'Gadgets', unit_price: 899, reorder_point: 40 },
    { sku: 'GAD-051', name: 'Gadget Pro', category: 'Gadgets', unit_price: 2499, reorder_point: 20 },
    { sku: 'PKG-BOX-M', name: 'Shipping Box, Medium', category: 'Packaging', unit_price: 120, reorder_point: 200 },
    { sku: 'PKG-TAPE', name: 'Packing Tape Roll', category: 'Packaging', unit_price: 250, reorder_point: 100 },
  ].map((p) => store.createProduct(p));

  const byCode = Object.fromEntries(locations.map((l) => [l.code, l.id]));
  const bySku = Object.fromEntries(products.map((p) => [p.sku, p.id]));

  const receipts = [
    ['WID-100', 'A-01', 120, 'PO-1001'],
    ['WID-100', 'B-01', 80, 'PO-1001'],
    ['WID-200', 'A-02', 45, 'PO-1002'],
    ['GAD-050', 'B-01', 60, 'PO-1003'],
    ['GAD-051', 'B-02', 15, 'PO-1003'], // below reorder point on purpose
    ['PKG-BOX-M', 'DOCK', 350, 'PO-1004'],
    ['PKG-TAPE', 'DOCK', 90, 'PO-1004'], // below reorder point on purpose
  ];
  for (const [sku, code, qty, ref] of receipts) {
    store.receive({ product_id: bySku[sku], location_id: byCode[code], quantity: qty, reference: ref });
  }

  const order = store.createOrder({
    customer: 'Acme Retail Co.',
    items: [
      { product_id: bySku['WID-100'], quantity: 25 },
      { product_id: bySku['GAD-050'], quantity: 10 },
    ],
  });
  store.shipOrder(order.id);

  store.createOrder({
    customer: 'Globex Distribution',
    items: [
      { product_id: bySku['WID-200'], quantity: 12 },
      { product_id: bySku['PKG-BOX-M'], quantity: 100 },
    ],
  });

  console.log(`Seeded ${products.length} products, ${locations.length} locations, 2 orders.`);
  return true;
}

if (require.main === module) {
  seed(open());
}

module.exports = { seed };
