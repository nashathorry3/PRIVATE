'use strict';

const main = document.getElementById('main');
const nav = document.getElementById('nav');
const toastEl = document.getElementById('toast');
let toastTimer = null;

// cached option lists for form selects
let productOptions = [];
let locationOptions = [];

function toast(message, isError = false) {
  toastEl.textContent = message;
  toastEl.classList.toggle('error', isError);
  toastEl.classList.remove('hidden');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.add('hidden'), 3500);
}

async function api(path, options = {}) {
  const res = await fetch(path, {
    headers: options.body ? { 'Content-Type': 'application/json' } : {},
    ...options,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `${res.status} error`);
  return data;
}

const money = (cents) => '$' + (cents / 100).toLocaleString('en-US', { minimumFractionDigits: 2 });
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => (
  { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]
));
const when = (iso) => new Date(iso.replace(' ', 'T') + 'Z').toLocaleString();

function showTemplate(name) {
  main.replaceChildren(document.getElementById(`tpl-${name}`).content.cloneNode(true));
}

function fillTbody(tableId, emptyId, rowsHtml) {
  const tbody = document.querySelector(`#${tableId} tbody`);
  tbody.innerHTML = rowsHtml.join('');
  const empty = emptyId && document.getElementById(emptyId);
  if (empty) empty.classList.toggle('hidden', rowsHtml.length > 0);
}

async function refreshOptions() {
  [productOptions, locationOptions] = await Promise.all([
    api('/api/products'),
    api('/api/locations'),
  ]);
  document.querySelectorAll('select[data-options="products"]').forEach((sel) => {
    sel.innerHTML = productOptions
      .map((p) => `<option value="${p.id}">${esc(p.sku)} — ${esc(p.name)}</option>`).join('');
  });
  document.querySelectorAll('select[data-options="locations"]').forEach((sel) => {
    sel.innerHTML = locationOptions
      .map((l) => `<option value="${l.id}">${esc(l.code)} — ${esc(l.name)}</option>`).join('');
  });
}

function formData(form) {
  const out = {};
  for (const [key, value] of new FormData(form).entries()) out[key] = value;
  return out;
}

// ---- Views ----

async function viewDashboard() {
  showTemplate('dashboard');
  const d = await api('/api/dashboard');
  document.getElementById('stats').innerHTML = [
    ['Products', d.product_count],
    ['Locations', d.location_count],
    ['Units on hand', d.total_units.toLocaleString()],
    ['Stock value', money(d.stock_value)],
    ['Pending orders', d.pending_orders],
    ['Low-stock SKUs', d.low_stock.length, d.low_stock.length > 0],
  ].map(([label, value, alert]) => `
    <div class="stat${alert ? ' alert' : ''}">
      <div class="label">${label}</div>
      <div class="value">${value}</div>
    </div>`).join('');

  fillTbody('low-stock-table', 'low-stock-empty', d.low_stock.map((p) => `
    <tr>
      <td>${esc(p.sku)}</td><td>${esc(p.name)}</td>
      <td class="num"><span class="badge low">${p.total_quantity}</span></td>
      <td class="num">${p.reorder_point}</td>
    </tr>`));

  fillTbody('recent-table', 'recent-empty', d.recent_activity.map((t) => `
    <tr>
      <td><span class="badge ${t.type}">${t.type}</span></td>
      <td>${esc(t.sku)}</td>
      <td class="num">${t.quantity}</td>
      <td>${esc(txDetail(t))}</td>
      <td>${when(t.created_at)}</td>
    </tr>`));
}

function txDetail(t) {
  const parts = [];
  if (t.from_location_code && t.to_location_code) parts.push(`${t.from_location_code} → ${t.to_location_code}`);
  else if (t.to_location_code) parts.push(`→ ${t.to_location_code}`);
  else if (t.from_location_code) parts.push(`${t.from_location_code} →`);
  if (t.reference) parts.push(t.reference);
  if (t.note) parts.push(t.note);
  return parts.join(' · ');
}

async function viewInventory() {
  showTemplate('inventory');
  const rows = await api('/api/inventory');
  fillTbody('inventory-table', 'inventory-empty', rows.map((r) => `
    <tr>
      <td>${esc(r.sku)}</td><td>${esc(r.product_name)}</td>
      <td>${esc(r.location_code)} — ${esc(r.location_name)}</td>
      <td>${esc(r.zone)}</td>
      <td class="num">${r.quantity}</td>
    </tr>`));
  await refreshOptions();

  bindForm('form-receive', async (data) => {
    await api('/api/inventory/receive', { method: 'POST', body: JSON.stringify(data) });
    toast('Stock received');
  });
  bindForm('form-transfer', async (data) => {
    await api('/api/inventory/transfer', { method: 'POST', body: JSON.stringify(data) });
    toast('Stock transferred');
  });
  bindForm('form-adjust', async (data) => {
    await api('/api/inventory/adjust', { method: 'POST', body: JSON.stringify(data) });
    toast('Stock adjusted');
  });
}

function bindForm(id, submit) {
  const form = document.getElementById(id);
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    try {
      await submit(formData(form));
      render(); // reload current view
    } catch (err) {
      toast(err.message, true);
    }
  });
}

async function viewProducts() {
  showTemplate('products');
  const products = await api('/api/products');
  fillTbody('products-table', 'products-empty', products.map((p) => `
    <tr>
      <td>${esc(p.sku)}</td><td>${esc(p.name)}</td><td>${esc(p.category)}</td>
      <td class="num">${money(p.unit_price)}</td>
      <td class="num">${p.reorder_point}</td>
      <td class="num">${p.total_quantity <= p.reorder_point && p.reorder_point > 0
        ? `<span class="badge low">${p.total_quantity}</span>` : p.total_quantity}</td>
      <td class="row-actions">
        <button class="danger" data-delete-product="${p.id}" data-name="${esc(p.sku)}">Delete</button>
      </td>
    </tr>`));

  main.querySelectorAll('[data-delete-product]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      if (!confirm(`Delete product ${btn.dataset.name}? This removes its stock records.`)) return;
      try {
        await api(`/api/products/${btn.dataset.deleteProduct}`, { method: 'DELETE' });
        toast('Product deleted');
        render();
      } catch (err) { toast(err.message, true); }
    });
  });

  bindForm('form-product', async (data) => {
    const body = {
      sku: data.sku,
      name: data.name,
      category: data.category,
      unit_price: Math.round(parseFloat(data.unit_price_usd || '0') * 100),
      reorder_point: Number(data.reorder_point || 0),
    };
    await api('/api/products', { method: 'POST', body: JSON.stringify(body) });
    toast('Product added');
  });
}

async function viewLocations() {
  showTemplate('locations');
  const locations = await api('/api/locations');
  fillTbody('locations-table', null, locations.map((l) => `
    <tr>
      <td>${esc(l.code)}</td><td>${esc(l.name)}</td><td>${esc(l.zone)}</td>
      <td class="num">${l.used} / ${l.capacity}</td>
      <td class="num">${l.distinct_products}</td>
      <td class="row-actions">
        <button class="danger" data-delete-location="${l.id}" data-name="${esc(l.code)}">Delete</button>
      </td>
    </tr>`));

  main.querySelectorAll('[data-delete-location]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      if (!confirm(`Delete location ${btn.dataset.name}?`)) return;
      try {
        await api(`/api/locations/${btn.dataset.deleteLocation}`, { method: 'DELETE' });
        toast('Location deleted');
        render();
      } catch (err) { toast(err.message, true); }
    });
  });

  bindForm('form-location', async (data) => {
    await api('/api/locations', { method: 'POST', body: JSON.stringify(data) });
    toast('Location added');
  });
}

async function viewOrders() {
  showTemplate('orders');
  const orders = await api('/api/orders');
  fillTbody('orders-table', 'orders-empty', orders.map((o) => `
    <tr>
      <td>${esc(o.order_number)}</td><td>${esc(o.customer)}</td>
      <td>${o.items.map((i) => `${esc(i.sku)} ×${i.quantity}`).join(', ')}</td>
      <td><span class="badge ${o.status}">${o.status}</span></td>
      <td>${when(o.created_at)}</td>
      <td class="row-actions">${o.status === 'pending' ? `
        <button data-ship="${o.id}">Ship</button>
        <button class="danger" data-cancel="${o.id}">Cancel</button>` : ''}
      </td>
    </tr>`));

  main.querySelectorAll('[data-ship]').forEach((btn) => btn.addEventListener('click', async () => {
    try {
      await api(`/api/orders/${btn.dataset.ship}/ship`, { method: 'POST' });
      toast('Order shipped');
      render();
    } catch (err) { toast(err.message, true); }
  }));
  main.querySelectorAll('[data-cancel]').forEach((btn) => btn.addEventListener('click', async () => {
    try {
      await api(`/api/orders/${btn.dataset.cancel}/cancel`, { method: 'POST' });
      toast('Order cancelled');
      render();
    } catch (err) { toast(err.message, true); }
  }));

  await refreshOptions();
  const lines = document.getElementById('order-lines');
  const addLine = () => {
    const div = document.createElement('div');
    div.className = 'order-line';
    div.innerHTML = `
      <select class="line-product">${productOptions
        .map((p) => `<option value="${p.id}">${esc(p.sku)} — ${esc(p.name)}</option>`).join('')}</select>
      <input class="line-qty" type="number" min="1" value="1">
      <button type="button" title="Remove line">✕</button>`;
    div.querySelector('button').addEventListener('click', () => div.remove());
    lines.appendChild(div);
  };
  document.getElementById('add-line').addEventListener('click', addLine);
  addLine();

  bindForm('form-order', async (data) => {
    const items = [...lines.querySelectorAll('.order-line')].map((line) => ({
      product_id: Number(line.querySelector('.line-product').value),
      quantity: Number(line.querySelector('.line-qty').value),
    }));
    await api('/api/orders', { method: 'POST', body: JSON.stringify({ customer: data.customer, items }) });
    toast('Order created');
  });
}

async function viewActivity() {
  showTemplate('activity');
  const rows = await api('/api/transactions?limit=200');
  fillTbody('activity-table', 'activity-empty', rows.map((t) => `
    <tr>
      <td>${t.id}</td>
      <td><span class="badge ${t.type}">${t.type}</span></td>
      <td>${esc(t.sku)}</td><td>${esc(t.product_name)}</td>
      <td class="num">${t.quantity}</td>
      <td>${esc(t.from_location_code || '')}</td>
      <td>${esc(t.to_location_code || '')}</td>
      <td>${esc([t.reference, t.note].filter(Boolean).join(' · '))}</td>
      <td>${when(t.created_at)}</td>
    </tr>`));
}

const views = {
  dashboard: viewDashboard,
  inventory: viewInventory,
  products: viewProducts,
  locations: viewLocations,
  orders: viewOrders,
  activity: viewActivity,
};

let currentView = 'dashboard';

async function render() {
  try {
    await views[currentView]();
  } catch (err) {
    toast(err.message, true);
  }
}

nav.addEventListener('click', (event) => {
  const btn = event.target.closest('button[data-view]');
  if (!btn) return;
  currentView = btn.dataset.view;
  nav.querySelectorAll('button').forEach((b) => b.classList.toggle('active', b === btn));
  render();
});

render();
