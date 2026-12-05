import { Radio } from 'lucide-react';
import { isMqttMode, isPhysicalEsp32 } from '@/services/runtime';

/** Identifica se a telemetria recebida pelo broker vem da placa ou do simulador. */
export function RealDataBanner() {
  if (!isMqttMode) return null;
  return (
    <p className="real-banner" role="status">
      <Radio size={18} aria-hidden />
      {isPhysicalEsp32 ? (
        <b>Modo MQTT com ESP32 físico.</b>
      ) : (
        <b>Modo MQTT com dispositivo simulado.</b>
      )}
    </p>
  );
}
