import { useEffect, useState } from 'react';
import { Radio } from 'lucide-react';
import { useDeviceSignal } from './devicePosition';
import { useHybrid } from './hybrid';
import { isMqttMode } from '@/services/runtime';

/** "Dispositivo: conectado, último sinal há X s", no topo da tela, só quando o MQTT está em uso (modo MQTT ou híbrido). */
export function DeviceChip() {
  const sig = useDeviceSignal();
  const hybrid = useHybrid();
  const [now, setNow] = useState(Date.now());
  useEffect(() => { const t = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(t); }, []);
  if (!isMqttMode && !hybrid) return null;
  const age = sig.lastContact ? Math.max(0, Math.round((now - Date.parse(sig.lastContact)) / 1000)) : null;
  const fresh = sig.broker && age !== null && age < 90;
  const text = !sig.broker ? 'Dispositivo: sem conexão com o broker' : age === null ? 'Dispositivo: aguardando o primeiro sinal' : `Dispositivo: ${fresh ? 'conectado' : 'sem sinal'}, último sinal há ${age < 90 ? `${age} s` : `${Math.round(age / 60)} min`}`;
  return (
    <span className={`device-chip ${fresh ? 'ok' : 'off'}`} role="status" title={sig.tag ? `Dispositivo ${sig.tag}` : undefined}>
      <Radio size={16} aria-hidden /> {text}
    </span>
  );
}
