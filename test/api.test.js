'use strict';

const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { open } = require('../src/db');
const { Store } = require('../src/store');
const { createServer } = require('../src/server');

let server;
let base;

before(async () => {
  const db = open(':memory:');
  server = createServer(new Store(db));
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  base = `http://127.0.0.1:${server.address().port}`;
});

after(() => server.close());

async function api(method, path, body) {
  const res = await fetch(base + path, {
    method,
    headers: body ? { 'Content-Type': 'application/json' } : {},
    body: body ? JSON.stringify(body) : undefined,
  });
  return { status: res.status, data: await res.json() };
}

test('full warehouse flow', async (t) => {
  let widget, gadget, rackA, rackB;

  await t.test('create products', async () => {
    let res = await api('POST', '/api/products', {
      sku: 'TEST-1', name: 'Test Widget', unit_price: 500, reorder_point: 10,
    });
    assert.equal(res.status, 201);
    widget = res.data;
    res = await api('POST', '/api/products', { sku: 'TEST-2', name: 'Test Gadget', unit_price: 1500 });
    assert.equal(res.status, 201);
    gadget = res.data;
  });

  await t.test('duplicate sku is rejected', async () => {
    const res = await api('POST', '/api/products', { sku: 'TEST-1', name: 'Dupe' });
    assert.equal(res.status, 409);
  });

  await t.test('validation errors return 400', async () => {
    const res = await api('POST', '/api/products', { sku: '', name: 'No SKU' });
    assert.equal(res.status, 400);
  });

  await t.test('create locations', async () => {
    let res = await api('POST', '/api/locations', { code: 'RA', name: 'Rack A', capacity: 100 });
    assert.equal(res.status, 201);
    rackA = res.data;
    res = await api('POST', '/api/locations', { code: 'RB', name: 'Rack B', capacity: 50 });
    rackB = res.data;
  });

  await t.test('receive stock', async () => {
    const res = await api('POST', '/api/inventory/receive', {
      product_id: widget.id, location_id: rackA.id, quantity: 60, reference: 'PO-1',
    });
    assert.equal(res.status, 200);
    assert.equal(res.data.total_quantity, 60);
  });

  await t.test('capacity is enforced on receive', async () => {
    const res = await api('POST', '/api/inventory/receive', {
      product_id: widget.id, location_id: rackA.id, quantity: 999,
    });
    assert.equal(res.status, 409);
    assert.match(res.data.error, /capacity/);
  });

  await t.test('transfer stock between locations', async () => {
    const res = await api('POST', '/api/inventory/transfer', {
      product_id: widget.id, from_location_id: rackA.id, to_location_id: rackB.id, quantity: 20,
    });
    assert.equal(res.status, 200);
    const product = (await api('GET', `/api/products/${widget.id}`)).data;
    const byLoc = Object.fromEntries(product.stock.map((s) => [s.location_id, s.quantity]));
    assert.equal(byLoc[rackA.id], 40);
    assert.equal(byLoc[rackB.id], 20);
  });

  await t.test('transfer more than available fails and rolls back', async () => {
    const res = await api('POST', '/api/inventory/transfer', {
      product_id: widget.id, from_location_id: rackA.id, to_location_id: rackB.id, quantity: 500,
    });
    assert.equal(res.status, 409);
    const product = (await api('GET', `/api/products/${widget.id}`)).data;
    assert.equal(product.total_quantity, 60);
  });

  await t.test('negative adjustment cannot go below zero', async () => {
    const res = await api('POST', '/api/inventory/adjust', {
      product_id: widget.id, location_id: rackB.id, delta: -100, reason: 'test',
    });
    assert.equal(res.status, 409);
  });

  await t.test('adjustment applies with reason', async () => {
    const res = await api('POST', '/api/inventory/adjust', {
      product_id: widget.id, location_id: rackB.id, delta: -5, reason: 'damaged in handling',
    });
    assert.equal(res.status, 200);
    assert.equal(res.data.total_quantity, 55);
  });

  await t.test('order lifecycle: create, ship picks across bins', async () => {
    let res = await api('POST', '/api/orders', {
      customer: 'Test Customer',
      items: [{ product_id: widget.id, quantity: 50 }],
    });
    assert.equal(res.status, 201);
    assert.equal(res.data.status, 'pending');
    const orderId = res.data.id;

    res = await api('POST', `/api/orders/${orderId}/ship`);
    assert.equal(res.status, 200);
    assert.equal(res.data.status, 'shipped');

    const product = (await api('GET', `/api/products/${widget.id}`)).data;
    assert.equal(product.total_quantity, 5); // 55 - 50, picked from both bins

    // shipping again is rejected
    res = await api('POST', `/api/orders/${orderId}/ship`);
    assert.equal(res.status, 409);
  });

  await t.test('order with insufficient stock cannot ship', async () => {
    const res = await api('POST', '/api/orders', {
      customer: 'Greedy Customer',
      items: [{ product_id: gadget.id, quantity: 10 }],
    });
    const shipRes = await api('POST', `/api/orders/${res.data.id}/ship`);
    assert.equal(shipRes.status, 409);
    assert.match(shipRes.data.error, /insufficient stock/);

    const cancelRes = await api('POST', `/api/orders/${res.data.id}/cancel`);
    assert.equal(cancelRes.status, 200);
    assert.equal(cancelRes.data.status, 'cancelled');
  });

  await t.test('low stock report flags widget below reorder point', async () => {
    const res = await api('GET', '/api/inventory/low-stock');
    assert.equal(res.status, 200);
    const skus = res.data.map((p) => p.sku);
    assert.ok(skus.includes('TEST-1')); // 5 on hand, reorder point 10
  });

  await t.test('transactions log the whole history', async () => {
    const res = await api('GET', '/api/transactions');
    assert.equal(res.status, 200);
    const types = new Set(res.data.map((tx) => tx.type));
    assert.ok(types.has('receive'));
    assert.ok(types.has('transfer'));
    assert.ok(types.has('adjust'));
    assert.ok(types.has('ship'));
  });

  await t.test('dashboard aggregates', async () => {
    const res = await api('GET', '/api/dashboard');
    assert.equal(res.status, 200);
    assert.equal(res.data.product_count, 2);
    assert.equal(res.data.location_count, 2);
    assert.equal(res.data.total_units, 5);
    assert.equal(res.data.stock_value, 5 * 500);
  });

  await t.test('product referenced by orders cannot be deleted', async () => {
    const res = await api('DELETE', `/api/products/${widget.id}`);
    assert.equal(res.status, 409);
  });

  await t.test('location holding stock cannot be deleted', async () => {
    const product = (await api('GET', `/api/products/${widget.id}`)).data;
    const stocked = product.stock[0];
    const res = await api('DELETE', `/api/locations/${stocked.location_id}`);
    assert.equal(res.status, 409);
  });

  await t.test('unknown routes return 404', async () => {
    const res = await api('GET', '/api/nope');
    assert.equal(res.status, 404);
  });
});

test('static frontend is served', async () => {
  const res = await fetch(base + '/');
  assert.equal(res.status, 200);
  const html = await res.text();
  assert.match(html, /Warehouse Manager/);
});
