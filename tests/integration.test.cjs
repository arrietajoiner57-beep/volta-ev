const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const { once } = require('node:events');
const { setTimeout: pause } = require('node:timers/promises');
const { randomUUID } = require('node:crypto');
const test = require('node:test');

const base = 'http://127.0.0.1:' + (process.env.PORT || '3000');
const serverEntry = 'dist/server/main.js';

async function call(path, { method = 'GET', body, token } = {}) {
  const response = await fetch(base + '/api' + path, {
    method,
    headers: {
      ...(body === undefined ? {} : { 'Content-Type': 'application/json' }),
      ...(token ? { Authorization: 'Bearer ' + token } : {}),
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  return { status: response.status, body: response.status === 204 ? null : await response.json() };
}

function demoDate() {
  const today = new Intl.DateTimeFormat('sv-SE', { timeZone: 'America/Bogota', dateStyle: 'short' }).format(new Date());
  const date = new Date(today + 'T12:00:00Z');
  date.setUTCDate(date.getUTCDate() + 2 + Math.floor(Math.random() * 45));
  if (date.getUTCDay() === 0) date.setUTCDate(date.getUTCDate() + 1);
  return date.toISOString().slice(0, 10);
}

test('arranque, catálogo, validación, reservas simultáneas, leads y administración', { timeout: 65_000 }, async context => {
  const server = spawn(process.execPath, ['--env-file-if-exists=.env', serverEntry], {
    stdio: ['ignore', 'pipe', 'pipe'], env: process.env,
  });
  let logs = '';
  for (const stream of [server.stdout, server.stderr]) stream.on('data', chunk => { logs += String(chunk); });
  context.after(async () => {
    if (server.exitCode === null) {
      server.kill('SIGTERM');
      await once(server, 'exit');
    }
  });
  let ready = false;
  for (let attempt = 0; attempt < 100 && !ready && server.exitCode === null; attempt += 1) {
    ready = await call('/health').then(result => result.status === 200, () => false);
    if (!ready) await pause(350);
  }
  assert.ok(ready, logs);

  const web = await fetch(base + '/inventario');
  assert.equal(web.status, 200);
  assert.match(await web.text(), /Volta EV/);
  assert.equal((await call('/docs-json')).status, 200);
  assert.equal((await call('/admin/vehiculos')).status, 401);
  assert.equal((await call('/auth/login', { method: 'POST', body: { email: 'admin@example.com', password: 'equivocada' } })).status, 401);
  const auth = await call('/auth/login', { method: 'POST', body: {
    email: process.env.ADMIN_EMAIL || 'admin@example.com',
    password: process.env.ADMIN_PASSWORD || 'VoltaLocalSoloPruebas24',
  } });
  assert.equal(auth.status, 200);
  const { token } = auth.body;
  assert.equal((await call('/auth/me', { token })).body.role, 'admin');

  const catalog = await call('/vehiculos?limit=2&sort=price-asc');
  assert.equal(catalog.status, 200);
  assert.equal(catalog.body.items.length, 2);
  assert.ok(catalog.body.pages >= 2);
  assert.ok(catalog.body.items[1].price >= catalog.body.items[0].price);
  assert.equal((await call('/vehiculos?brand=Hyundai')).body.items[0].model, 'IONIQ 5');
  assert.ok((await call('/vehiculos?sort=range')).body.items[0].range > 0);
  assert.equal((await call('/vehiculos?minBattery=-1')).status, 400);

  const first = catalog.body.items[0];
  const detail = await call('/vehiculos/' + first.id);
  assert.equal(detail.body.sku, first.sku);
  const request = { name: 'Alex Demo', email: 'alex@example.com', vehicleId: first.id, date: demoDate(), time: '09:00' };
  assert.equal((await call('/citas', { method: 'POST', body: { ...request, date: '2000-01-01' } })).status, 400);

  const parallel = await Promise.all(Array.from({ length: 2 }, () => call('/citas', { method: 'POST', body: request })));
  assert.deepEqual(parallel.map(result => result.status).sort(), [201, 409], logs);
  const booking = parallel.find(result => result.status === 201).body;
  const appointments = await call('/admin/citas', { token });
  assert.equal(appointments.body.find(row => row.id === booking.id).date, request.date);
  const endpoint = '/admin/citas/' + booking.id;
  assert.equal((await call(endpoint, { method: 'PUT', token, body: { status: 'confirmada' } })).status, 200);
  assert.equal((await call(endpoint, { method: 'PUT', token, body: { status: 'cancelada' } })).status, 200);
  const replacement = await call('/citas', { method: 'POST', body: request });
  assert.equal(replacement.status, 201);
  await call('/admin/citas/' + replacement.body.id, { method: 'PUT', token, body: { status: 'cancelada' } });

  const contact = await call('/leads', { method: 'POST', body: {
    name: 'Alex Demo', email: 'alex@example.com', type: 'cotizacion', vehicleId: first.id, message: 'Prueba académica.',
  } });
  assert.equal(contact.status, 201);
  assert.equal((await call('/admin/leads/' + contact.body.id, { method: 'PUT', token, body: { status: 'atendido' } })).status, 200);

  const { id: _, ...vehicle } = first;
  const copy = { ...vehicle, sku: 'TEST-' + randomUUID().slice(0, 8).toUpperCase(), state: 'pausado' };
  const created = await call('/admin/vehiculos', { method: 'POST', token, body: copy });
  assert.equal(created.status, 201);
  const path = '/vehiculos/' + created.body.id;
  assert.equal((await call(path)).status, 404);
  assert.equal((await call('/admin' + path, { method: 'PUT', token, body: { ...copy, state: 'disponible' } })).status, 200);
  assert.equal((await call(path)).status, 200);
  assert.equal((await call('/admin' + path, { method: 'DELETE', token })).status, 204);
});
