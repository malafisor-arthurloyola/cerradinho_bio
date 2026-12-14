import {beforeEach, describe, expect, it} from 'vitest';
import {__mqttBatteryTest as mqtt} from '../src/services/mqtt';

const nf = () => mqtt.snapshot().assets[0].nf;

describe('NF de remessa vinda do status da placa', () => {
  beforeEach(() => mqtt.reset());

  it('limpa a NF do ciclo anterior quando a placa manda a NF vazia', () => {
    mqtt.receiveStatus({device_id: 'guara-001', ciclo_ativo: true, nf: 'NF-1'});
    expect(nf()).toBe('NF-1');
    mqtt.receiveStatus({device_id: 'guara-001', ciclo_ativo: true, nf: ''});
    expect(nf()).toBe('');
  });

  it('mantém a NF quando a mensagem não traz o campo', () => {
    mqtt.receiveStatus({device_id: 'guara-001', ciclo_ativo: true, nf: 'NF-1'});
    mqtt.receiveEvent({type: 'location_sample'});
    expect(nf()).toBe('NF-1');
  });
});
