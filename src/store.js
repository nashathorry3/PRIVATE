'use strict';

// Business logic layer. Every method takes plain objects and returns plain
// objects; HTTP concerns live in server.js. Errors thrown as ApiError carry
// the status code the API should respond with.

class ApiError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

const bad = (msg) => new ApiError(400, msg);
const notFound = (msg) => new ApiError(404, msg);
const conflict = (msg) => new ApiError(409, msg);

function requirePositiveInt(value, field) {
  const n = Number(value);
  if (!Number.isInteger(n) || n <= 0) throw bad(`${field} must be a positive integer`);
  return n;
}

function requireNonNegativeInt(value, field) {
  const n = Number(value);
  if (!Number.isInteger(n) || n < 0) throw bad(`${field} must be a non-negative integer`);
  return n;
}

function requireString(value, field) {
  if (typeof value !== 'string' || value.trim() === '') throw bad(`${field} is required`);
  return value.trim();
}

class Store {
  constructor(db) {
    this.db = db;
  }

  transaction(fn) {
    this.db.exec('BEGIN');
    try {
      const result = fn();
      this.db.exec('COMMIT');
      return result;
    } catch (err) {
      this.db.exec('ROLLBACK');
      throw err;
    }
  }

  // ---- Products ----

  listProducts() {
    return this.db.prepare(`
      SELECT p.*, COALESCE(SUM(i.quantity), 0) AS total_quantity
      FROM products p
      LEFT JOIN inventory i ON i.product_id = p.id
      GROUP BY p.id
      ORDER BY p.sku
    `).all();
  }

  getProduct(id) {
    const row = this.db.prepare(`
      SELECT p.*, COALESCE(SUM(i.quantity), 0) AS total_quantity
      FROM products p
      LEFT JOIN inventory i ON i.product_id = p.id
      WHERE p.id = ?
      GROUP BY p.id
    `).get(id);
    if (!row) throw notFound(`product ${id} not found`);
    row.stock = this.db.prepare(`
      SELECT l.id AS location_id, l.code AS location_code, l.name AS location_name, i.quantity
      FROM inventory i JOIN locations l ON l.id = i.location_id
      WHERE i.product_id = ? AND i.quantity > 0
      ORDER BY l.code
    `).all(id);
    return row;
  }

  createProduct(body) {
    const sku = requireString(body.sku, 'sku');
    const name = requireString(body.name, 'name');
    const unitPrice = requireNonNegativeInt(body.unit_price ?? 0, 'unit_price');
    const reorderPoint = requireNonNegativeInt(body.reorder_point ?? 0, 'reorder_point');
    const description = typeof body.description === 'string' ? body.description.trim() : '';
    const category = typeof body.category === 'string' && body.category.trim() !== ''
      ? body.category.trim() : 'General';
    try {
      const info = this.db.prepare(`
        INSERT INTO products (sku, name, description, category, unit_price, reorder_point)
        VALUES (?, ?, ?, ?, ?, ?)
      `).run(sku, name, description, category, unitPrice, reorderPoint);
      return this.getProduct(Number(info.lastInsertRowid));
    } catch (err) {
      if (/UNIQUE/.test(err.message)) throw conflict(`sku "${sku}" already exists`);
      throw err;
    }
  }

  updateProduct(id, body) {
    const existing = this.getProduct(id);
    const sku = body.sku !== undefined ? requireString(body.sku, 'sku') : existing.sku;
    const name = body.name !== undefined ? requireString(body.name, 'name') : existing.name;
    const unitPrice = body.unit_price !== undefined
      ? requireNonNegativeInt(body.unit_price, 'unit_price') : existing.unit_price;
    const reorderPoint = body.reorder_point !== undefined
      ? requireNonNegativeInt(body.reorder_point, 'reorder_point') : existing.reorder_point;
    const description = body.description !== undefined
      ? String(body.description).trim() : existing.description;
    const category = body.category !== undefined
      ? (String(body.category).trim() || 'General') : existing.category;
    try {
      this.db.prepare(`
        UPDATE products
        SET sku = ?, name = ?, description = ?, category = ?, unit_price = ?, reorder_point = ?
        WHERE id = ?
      `).run(sku, name, description, category, unitPrice, reorderPoint, id);
    } catch (err) {
      if (/UNIQUE/.test(err.message)) throw conflict(`sku "${sku}" already exists`);
      throw err;
    }
    return this.getProduct(id);
  }

  deleteProduct(id) {
    this.getProduct(id);
    const used = this.db.prepare(
      'SELECT COUNT(*) AS n FROM order_items WHERE product_id = ?'
    ).get(id).n;
    if (used > 0) throw conflict('product is referenced by orders and cannot be deleted');
    this.db.prepare('DELETE FROM transactions WHERE product_id = ?').run(id);
    this.db.prepare('DELETE FROM products WHERE id = ?').run(id);
    return { deleted: true };
  }

  // ---- Locations ----

  listLocations() {
    return this.db.prepare(`
      SELECT l.*,
             COALESCE(SUM(i.quantity), 0) AS used,
             COUNT(DISTINCT CASE WHEN i.quantity > 0 THEN i.product_id END) AS distinct_products
      FROM locations l
      LEFT JOIN inventory i ON i.location_id = l.id
      GROUP BY l.id
      ORDER BY l.zone, l.code
    `).all();
  }

  getLocation(id) {
    const row = this.db.prepare('SELECT * FROM locations WHERE id = ?').get(id);
    if (!row) throw notFound(`location ${id} not found`);
    return row;
  }

  createLocation(body) {
    const code = requireString(body.code, 'code');
    const name = requireString(body.name, 'name');
    const zone = typeof body.zone === 'string' && body.zone.trim() !== '' ? body.zone.trim() : 'A';
    const capacity = requirePositiveInt(body.capacity ?? 1000, 'capacity');
    try {
      const info = this.db.prepare(
        'INSERT INTO locations (code, name, zone, capacity) VALUES (?, ?, ?, ?)'
      ).run(code, name, zone, capacity);
      return this.getLocation(Number(info.lastInsertRowid));
    } catch (err) {
      if (/UNIQUE/.test(err.message)) throw conflict(`location code "${code}" already exists`);
      throw err;
    }
  }

  deleteLocation(id) {
    this.getLocation(id);
    const stocked = this.db.prepare(
      'SELECT COALESCE(SUM(quantity), 0) AS n FROM inventory WHERE location_id = ?'
    ).get(id).n;
    if (stocked > 0) throw conflict('location still holds stock; transfer or adjust it out first');
    this.db.prepare('DELETE FROM inventory WHERE location_id = ?').run(id);
    this.db.prepare('DELETE FROM locations WHERE id = ?').run(id);
    return { deleted: true };
  }

  // ---- Inventory ----

  listInventory() {
    return this.db.prepare(`
      SELECT i.id, i.quantity,
             p.id AS product_id, p.sku, p.name AS product_name, p.reorder_point, p.unit_price,
             l.id AS location_id, l.code AS location_code, l.name AS location_name, l.zone
      FROM inventory i
      JOIN products p ON p.id = i.product_id
      JOIN locations l ON l.id = i.location_id
      WHERE i.quantity > 0
      ORDER BY p.sku, l.code
    `).all();
  }

  lowStock() {
    return this.db.prepare(`
      SELECT p.id, p.sku, p.name, p.reorder_point,
             COALESCE(SUM(i.quantity), 0) AS total_quantity
      FROM products p
      LEFT JOIN inventory i ON i.product_id = p.id
      GROUP BY p.id
      HAVING total_quantity <= p.reorder_point AND p.reorder_point > 0
      ORDER BY total_quantity * 1.0 / p.reorder_point
    `).all();
  }

  #getQuantity(productId, locationId) {
    const row = this.db.prepare(
      'SELECT quantity FROM inventory WHERE product_id = ? AND location_id = ?'
    ).get(productId, locationId);
    return row ? row.quantity : 0;
  }

  #setQuantity(productId, locationId, quantity) {
    this.db.prepare(`
      INSERT INTO inventory (product_id, location_id, quantity) VALUES (?, ?, ?)
      ON CONFLICT (product_id, location_id) DO UPDATE SET quantity = excluded.quantity
    `).run(productId, locationId, quantity);
  }

  #checkCapacity(locationId, addedQty) {
    const loc = this.getLocation(locationId);
    const used = this.db.prepare(
      'SELECT COALESCE(SUM(quantity), 0) AS n FROM inventory WHERE location_id = ?'
    ).get(locationId).n;
    if (used + addedQty > loc.capacity) {
      throw conflict(
        `location ${loc.code} capacity exceeded (${used}/${loc.capacity} used, tried to add ${addedQty})`
      );
    }
  }

  #logTransaction(type, productId, fromId, toId, quantity, reference = '', note = '') {
    this.db.prepare(`
      INSERT INTO transactions (type, product_id, from_location_id, to_location_id, quantity, reference, note)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run(type, productId, fromId, toId, quantity, reference, note);
  }

  receive(body) {
    const productId = requirePositiveInt(body.product_id, 'product_id');
    const locationId = requirePositiveInt(body.location_id, 'location_id');
    const quantity = requirePositiveInt(body.quantity, 'quantity');
    const reference = typeof body.reference === 'string' ? body.reference.trim() : '';
    return this.transaction(() => {
      this.getProduct(productId);
      this.#checkCapacity(locationId, quantity);
      this.#setQuantity(productId, locationId, this.#getQuantity(productId, locationId) + quantity);
      this.#logTransaction('receive', productId, null, locationId, quantity, reference);
      return this.getProduct(productId);
    });
  }

  transfer(body) {
    const productId = requirePositiveInt(body.product_id, 'product_id');
    const fromId = requirePositiveInt(body.from_location_id, 'from_location_id');
    const toId = requirePositiveInt(body.to_location_id, 'to_location_id');
    const quantity = requirePositiveInt(body.quantity, 'quantity');
    if (fromId === toId) throw bad('from_location_id and to_location_id must differ');
    return this.transaction(() => {
      this.getProduct(productId);
      this.getLocation(fromId);
      const available = this.#getQuantity(productId, fromId);
      if (available < quantity) {
        throw conflict(`insufficient stock at source (have ${available}, need ${quantity})`);
      }
      this.#checkCapacity(toId, quantity);
      this.#setQuantity(productId, fromId, available - quantity);
      this.#setQuantity(productId, toId, this.#getQuantity(productId, toId) + quantity);
      this.#logTransaction('transfer', productId, fromId, toId, quantity);
      return this.getProduct(productId);
    });
  }

  adjust(body) {
    const productId = requirePositiveInt(body.product_id, 'product_id');
    const locationId = requirePositiveInt(body.location_id, 'location_id');
    const delta = Number(body.delta);
    if (!Number.isInteger(delta) || delta === 0) throw bad('delta must be a non-zero integer');
    const reason = requireString(body.reason, 'reason');
    return this.transaction(() => {
      this.getProduct(productId);
      this.getLocation(locationId);
      const current = this.#getQuantity(productId, locationId);
      const next = current + delta;
      if (next < 0) throw conflict(`adjustment would make stock negative (have ${current})`);
      if (delta > 0) this.#checkCapacity(locationId, delta);
      this.#setQuantity(productId, locationId, next);
      this.#logTransaction(
        'adjust', productId,
        delta < 0 ? locationId : null,
        delta > 0 ? locationId : null,
        delta, '', reason
      );
      return this.getProduct(productId);
    });
  }

  // ---- Orders ----

  listOrders() {
    const orders = this.db.prepare('SELECT * FROM orders ORDER BY id DESC').all();
    const itemsStmt = this.db.prepare(`
      SELECT oi.product_id, oi.quantity, p.sku, p.name
      FROM order_items oi JOIN products p ON p.id = oi.product_id
      WHERE oi.order_id = ?
    `);
    for (const order of orders) order.items = itemsStmt.all(order.id);
    return orders;
  }

  getOrder(id) {
    const order = this.db.prepare('SELECT * FROM orders WHERE id = ?').get(id);
    if (!order) throw notFound(`order ${id} not found`);
    order.items = this.db.prepare(`
      SELECT oi.product_id, oi.quantity, p.sku, p.name
      FROM order_items oi JOIN products p ON p.id = oi.product_id
      WHERE oi.order_id = ?
    `).all(id);
    return order;
  }

  createOrder(body) {
    const customer = requireString(body.customer, 'customer');
    const items = Array.isArray(body.items) ? body.items : [];
    if (items.length === 0) throw bad('items must be a non-empty array');
    return this.transaction(() => {
      const orderNumber = 'SO-' + String(
        (this.db.prepare('SELECT COALESCE(MAX(id), 0) + 1 AS n FROM orders').get().n)
      ).padStart(5, '0');
      const info = this.db.prepare(
        'INSERT INTO orders (order_number, customer) VALUES (?, ?)'
      ).run(orderNumber, customer);
      const orderId = Number(info.lastInsertRowid);
      const insertItem = this.db.prepare(
        'INSERT INTO order_items (order_id, product_id, quantity) VALUES (?, ?, ?)'
      );
      for (const item of items) {
        const productId = requirePositiveInt(item.product_id, 'items[].product_id');
        const quantity = requirePositiveInt(item.quantity, 'items[].quantity');
        this.getProduct(productId);
        insertItem.run(orderId, productId, quantity);
      }
      return this.getOrder(orderId);
    });
  }

  // Ships an order, picking stock from the locations with the most stock first
  // so picks touch as few bins as possible.
  shipOrder(id) {
    return this.transaction(() => {
      const order = this.getOrder(id);
      if (order.status !== 'pending') throw conflict(`order is ${order.status}, only pending orders ship`);
      for (const item of order.items) {
        const total = this.db.prepare(
          'SELECT COALESCE(SUM(quantity), 0) AS n FROM inventory WHERE product_id = ?'
        ).get(item.product_id).n;
        if (total < item.quantity) {
          throw conflict(`insufficient stock for ${item.sku} (have ${total}, need ${item.quantity})`);
        }
      }
      for (const item of order.items) {
        let remaining = item.quantity;
        const bins = this.db.prepare(`
          SELECT location_id, quantity FROM inventory
          WHERE product_id = ? AND quantity > 0
          ORDER BY quantity DESC, location_id
        `).all(item.product_id);
        for (const bin of bins) {
          if (remaining === 0) break;
          const take = Math.min(bin.quantity, remaining);
          this.#setQuantity(item.product_id, bin.location_id, bin.quantity - take);
          this.#logTransaction('ship', item.product_id, bin.location_id, null, take, order.order_number);
          remaining -= take;
        }
      }
      this.db.prepare("UPDATE orders SET status = 'shipped' WHERE id = ?").run(id);
      return this.getOrder(id);
    });
  }

  cancelOrder(id) {
    const order = this.getOrder(id);
    if (order.status !== 'pending') throw conflict(`order is ${order.status}, only pending orders cancel`);
    this.db.prepare("UPDATE orders SET status = 'cancelled' WHERE id = ?").run(id);
    return this.getOrder(id);
  }

  // ---- Activity & dashboard ----

  listTransactions(limit = 100) {
    return this.db.prepare(`
      SELECT t.*, p.sku, p.name AS product_name,
             lf.code AS from_location_code, lt.code AS to_location_code
      FROM transactions t
      JOIN products p ON p.id = t.product_id
      LEFT JOIN locations lf ON lf.id = t.from_location_id
      LEFT JOIN locations lt ON lt.id = t.to_location_id
      ORDER BY t.id DESC
      LIMIT ?
    `).all(limit);
  }

  dashboard() {
    const totals = this.db.prepare(`
      SELECT
        (SELECT COUNT(*) FROM products) AS product_count,
        (SELECT COUNT(*) FROM locations) AS location_count,
        (SELECT COALESCE(SUM(quantity), 0) FROM inventory) AS total_units,
        (SELECT COALESCE(SUM(i.quantity * p.unit_price), 0)
         FROM inventory i JOIN products p ON p.id = i.product_id) AS stock_value,
        (SELECT COUNT(*) FROM orders WHERE status = 'pending') AS pending_orders
    `).get();
    return {
      ...totals,
      low_stock: this.lowStock(),
      recent_activity: this.listTransactions(10),
    };
  }
}

module.exports = { Store, ApiError };
