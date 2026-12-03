// Modo híbrido: o dashboard fica no modo carteira (Supabase: cadastro, NF, liberação) e, ao mesmo tempo,
// conecta ao broker MQTT para receber posição, lacre e bateria do dispositivo ligado a um ativo.
import { useEffect, useState } from 'react';
import { isMqttMode } from '@/services/runtime';

const KEY = 'guaratracking.hibrido';
const DEV = 'guaratracking.hibrido.dispositivo';
const EVENT = 'gt:hibrido';

export const hybridOn = (): boolean => {
  try {
    return localStorage.getItem(KEY) === '1';
  } catch {
    return false;
  }
};
export function setHybrid(on: boolean) {
  try {
    if (on) localStorage.setItem(KEY, '1');
    else localStorage.removeItem(KEY);
  } catch {
    /* sem armazenamento: vale só até recarregar */
  }
  window.dispatchEvent(new Event(EVENT));
}
export const getHybridDevice = (): string | null => {
  try {
    return localStorage.getItem(DEV);
  } catch {
    return null;
  }
};
export function setHybridDevice(tag: string | null) {
  try {
    if (tag) localStorage.setItem(DEV, tag);
    else localStorage.removeItem(DEV);
  } catch {
    /* sem armazenamento */
  }
  window.dispatchEvent(new Event(EVENT));
}

/** Liga ou desliga o híbrido; reage na hora, sem recarregar. */
export function useHybrid(): boolean {
  const [on, setOn] = useState(hybridOn);
  useEffect(() => {
    const h = () => setOn(hybridOn());
    window.addEventListener(EVENT, h);
    return () => window.removeEventListener(EVENT, h);
  }, []);
  return on;
}

/** O gateway MQTT deve estar em uso: modo MQTT puro ou híbrido. */
export const mqttActive = () => isMqttMode || hybridOn();
