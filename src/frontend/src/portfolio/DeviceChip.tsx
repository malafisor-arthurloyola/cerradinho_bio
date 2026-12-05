import { useEffect, useState } from 'react';
import { Radio } from 'lucide-react';
import { fastPositionOn, getLastReadingAt, POSITION_EVERY_MS, useDeviceSignal } from './devicePosition';
import { useHybrid } from './hybrid';
import { isMqttMode } from '@/services/runtime';
import { getFenceConfirmations } from './geofence';

const human = (s: number) => (s < 90 ? `${s} s` : `${Math.round(s / 60)} min`);

/**
 * "Dispositivo: conectado, último sinal há X s", e a posição: "há X s · próxima leitura em ~Y s", para quem observa entender a
 * espera. Só aparece com o MQTT em uso (modo MQTT ou híbrido).
 */
export function DeviceChip() {
  const sig = useDeviceSignal();
  const hybrid = useHybrid();
  const [now, setNow] = useState(Date.now());
  useEffect(() => { const t = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(t); }, []);
  if (!isMqttMode && !hybrid) return null;
  const age = sig.lastContact ? Math.max(0, Math.round((now - Date.parse(sig.lastContact)) / 1000)) : null;
  const fresh = sig.broker && age !== null && age < 90;
  // A leitura mais recente conta, venha do status ou da resposta ao pedido de posição.
  const posAt = Math.max(sig.position?.at ? Date.parse(sig.position.at) : 0, getLastReadingAt());
  const posAge = posAt > 0 ? Math.max(0, Math.round((now - posAt) / 1000)) : null;
  const every = fastPositionOn() ? POSITION_EVERY_MS / 1000 : 60; // intervalo entre leituras de posição
  const next = posAge === null ? null : Math.max(1, every - (posAge % every));
  const pos = !sig.position && posAt === 0 ? 'sem posição' : posAge === null || posAge > 120 ? 'posição antiga (sem fix atual)' : `posição há ${human(posAge)}`;
  const text = !sig.broker
    ? 'Dispositivo: sem conexão com o broker'
    : age === null
      ? 'Dispositivo: aguardando o primeiro sinal'
      : `Dispositivo: ${fresh ? 'conectado' : 'sem sinal'}, último sinal há ${human(age)} · ${pos}${next !== null && posAge !== null && posAge <= 120 ? ` · próxima leitura em ~${next} s` : ''}`;
  return (
    <span className={`device-chip ${fresh ? 'ok' : 'off'}`} role="status" title={`${sig.tag ? `Dispositivo ${sig.tag}. ` : ''}${getFenceConfirmations()} leituras seguidas fora ou dentro da cerca confirmam a mudança.`}>
      <Radio size={16} aria-hidden /> {text}
    </span>
  );
}
