import {test} from 'node:test';
import assert from 'node:assert/strict';
import {applyBatteryTelemetry} from '../src/services/batteryContract.ts';

const initial = () => ({battery: 68, batteryFault: false, batteryLatched: false});

test('status preserva exatamente 0%, 20% e 100%', () => {
  for (const [value, source] of [[0, 'potenciometro_gpio34'], [20, 'divisor_gpio34'], [100, 'divisor_gpio34']]) {
    const target = initial();
    assert.equal(applyBatteryTelemetry(target, {
      bateria_pct: value,
      bateria_sensor_ok: true,
      bateria_origem: source,
    }), true);
    assert.equal(target.battery, value);
    assert.equal(target.batteryFault, false);
  }
});

test('ausência explícita apaga a leitura anterior sem inventar 0%', () => {
  const target = initial();
  applyBatteryTelemetry(target, {
    bateria_pct: null,
    bateria_sensor_ok: false,
    bateria_origem: null,
  });
  assert.equal(target.battery, null);
  assert.equal(target.batteryFault, false);
});

test('falha do potenciômetro fica indisponível e sinalizada', () => {
  const target = initial();
  applyBatteryTelemetry(target, {
    bateria_pct: null,
    bateria_sensor_ok: false,
    bateria_origem: 'potenciometro_gpio34',
  });
  assert.equal(target.battery, null);
  assert.equal(target.batteryFault, true);
});

test('valores fora da faixa são rejeitados, não limitados silenciosamente', () => {
  for (const value of [-1, 101, Number.NaN]) {
    const target = initial();
    applyBatteryTelemetry(target, {bateria_pct: value});
    assert.equal(target.battery, null);
    assert.equal(target.batteryFault, true);
  }
});

test('histerese visual acompanha alerta abaixo de 20% e rearme acima de 25%', () => {
  const target = initial();
  applyBatteryTelemetry(target, {bateria_pct: 26});
  assert.equal(target.batteryLatched, false);
  applyBatteryTelemetry(target, {bateria_pct: 19});
  assert.equal(target.batteryLatched, true);
  applyBatteryTelemetry(target, {bateria_pct: 20});
  assert.equal(target.batteryLatched, true);
  applyBatteryTelemetry(target, {bateria_pct: 25});
  assert.equal(target.batteryLatched, true);
  applyBatteryTelemetry(target, {bateria_pct: 19});
  assert.equal(target.batteryLatched, true);
  applyBatteryTelemetry(target, {bateria_pct: 26});
  assert.equal(target.batteryLatched, false);
  applyBatteryTelemetry(target, {bateria_pct: 19});
  assert.equal(target.batteryLatched, true);
});
