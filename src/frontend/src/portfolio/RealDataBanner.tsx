import { Radio } from 'lucide-react';
import { isMqttMode } from '@/services/runtime';

/** Faixa fixa do modo MQTT: a carteira é só o que os dispositivos do broker informam, sem nenhum dado fictício. */
export function RealDataBanner() {
  if (!isMqttMode) return null;
  return (
    <p className="real-banner" role="status">
      <Radio size={18} aria-hidden /> <b>Modo: dados reais do dispositivo.</b> Sem dados fictícios: cada ativo aqui vem do status do ESP32 no broker.
    </p>
  );
}
