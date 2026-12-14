const test = require('node:test');
const assert = require('node:assert/strict');
const { appointmentDateError } = require('../dist/server/rules.js');
const { appointmentInput, leadInput, simulationInput, simulate } = require('../dist/shared/contracts.js');

test('agenda usa la hora de Colombia y admite hasta 60 días', () => {
  const now = new Date('2026-12-14T15:03:00Z');
  assert.match(appointmentDateError('2026-12-14', '10:00', now), /futuro/);
  assert.equal(appointmentDateError('2026-12-14', '11:00', now), null);
  assert.match(appointmentDateError('2026-12-20', '10:00', now), /lunes a sábado/);
  assert.match(appointmentDateError('2027-03-01', '10:00', now), /60 días/);
  assert.equal(appointmentDateError('2026-12-14', '09:00', new Date('2026-12-15T02:00:00Z'))?.includes('futuro'), true);
});

test('solicitudes solo aceptan correos ficticios y cotización con vehículo', () => {
  const input = { name: 'Alex Demo', email: 'ALEX@example.com', vehicleId: 1, date: '2026-12-15', time: '09:00' };
  assert.equal(appointmentInput.parse(input).email, 'alex@example.com');
  assert.equal(appointmentInput.safeParse({ ...input, date: '2026-02-30' }).success, false);
  assert.equal(appointmentInput.safeParse({ ...input, email: 'alex@correo.org' }).success, false);
  assert.equal(leadInput.safeParse({ name: input.name, email: input.email, type: 'cotizacion', message: 'Prueba' }).success, false);
});

test('simulador calcula sin interés y con tasa efectiva anual de ejemplo', () => {
  assert.deepEqual(simulate({ price: 100_000_000, downPayment: 20_000_000, annualRate: 0, months: 40 }),
    { principal: 80_000_000, payment: 2_000_000, interest: 0, total: 100_000_000 });
  const result = simulate({ price: 100_000_000, downPayment: 20_000_000, annualRate: 12.682503, months: 12 });
  assert.equal(result.payment, 7_107_903);
  assert.equal(simulationInput.safeParse({ price: 1000, downPayment: 1000, annualRate: 0, months: 12 }).success, false);
});
