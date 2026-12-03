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
    }).applied, true);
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

test('evento com battery_sim_pct nulo não apaga falha conhecida', () => {
  const target = {battery: null, batteryFault: true, batteryLatched: false};
  assert.equal(applyBatteryTelemetry(target, {
    battery_sim_pct: null,
    type: 'location_sample',
  }).applied, false);
  assert.equal(target.battery, null);
  assert.equal(target.batteryFault, true);
});

test('sensor saudável sem porcentagem preserva a leitura válida', () => {
  const target = initial();
  assert.equal(applyBatteryTelemetry(target, {bateria_sensor_ok: true}).applied, false);
  assert.equal(target.battery, 68);
  assert.equal(target.batteryFault, false);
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
  let openedAlerts = 0;
  const ingest = value => {
    const result = applyBatteryTelemetry(target, {bateria_pct: value});
    if (result.lowTransition) openedAlerts += 1;
    return result;
  };

  ingest(26);
  assert.equal(target.batteryLatched, false);
  assert.equal(ingest(19).lowTransition, true);
  assert.equal(target.batteryLatched, true);
  assert.equal(openedAlerts, 1);
  ingest(20);
  assert.equal(target.batteryLatched, true);
  ingest(25);
  assert.equal(target.batteryLatched, true);
  // Mesmo que a ocorrencia anterior tenha sido resolvida no painel, 25 -> 19
  // nao abre outra enquanto o dispositivo nao informar o rearme em 26%.
  assert.equal(ingest(19).lowTransition, false);
  assert.equal(target.batteryLatched, true);
  assert.equal(openedAlerts, 1);
  assert.equal(ingest(26).recovered, true);
  assert.equal(target.batteryLatched, false);
  assert.equal(ingest(19).lowTransition, true);
  assert.equal(target.batteryLatched, true);
  assert.equal(openedAlerts, 2);
});
