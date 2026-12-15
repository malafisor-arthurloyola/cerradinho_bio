export const evidenceOrigins = {
  demonstracao: 'Demonstração',
  'mqtt-simulado': 'MQTT simulado',
  'esp32-fisico': 'ESP32 físico',
} as const;

export const evidenceTypes = {
  'captura-de-tela': 'Captura de tela',
  'log-mqtt': 'Log MQTT',
  video: 'Vídeo',
  outro: 'Outro',
} as const;

export type Evidence = {
  origin: keyof typeof evidenceOrigins;
  recordedAt: string;
  cycleId: string;
  testCaseId: string;
  type: keyof typeof evidenceTypes;
  reference: string;
  eventId?: string;
};

const cycleStatusLabels = new Set(['aguardando status', 'sem ciclo', 'ativo']);

export function evidenceCycleId(value: string | null | undefined): string {
  const id = value?.trim() ?? '';
  return cycleStatusLabels.has(id.toLowerCase()) ? '' : id;
}

function timestampWithOffset(value: string) {
  const parts = /^(\d{4})-(\d{2})-(\d{2})T([01]\d|2[0-3]):[0-5]\d(?::[0-5]\d(?:\.\d{1,3})?)?(?:Z|[+-](?:[01]\d|2[0-3]):[0-5]\d)$/.exec(value);
  if (!parts || !Number.isFinite(Date.parse(value))) return false;
  const [, year, month, day] = parts;
  return new Date(`${year}-${month}-${day}T00:00:00Z`).getUTCDate() === Number(day);
}

export function evidenceUrl(reference: string) {
  if (!/^https?:\/\//i.test(reference)) return null;
  try {
    const url = new URL(reference);
    return url.username || url.password ? null : url.href;
  } catch {
    return null;
  }
}

function cleanEvidence(draft: Evidence): Evidence {
  const evidence = {
    ...draft,
    recordedAt: draft.recordedAt.trim(),
    cycleId: evidenceCycleId(draft.cycleId),
    testCaseId: draft.testCaseId.trim(),
    reference: draft.reference.trim(),
  };
  if (!Object.hasOwn(evidenceOrigins, evidence.origin)) throw new Error('Selecione a origem da evidência.');
  if (!Object.hasOwn(evidenceTypes, evidence.type)) throw new Error('Selecione o tipo da evidência.');
  if (!timestampWithOffset(evidence.recordedAt)) throw new Error('Informe data, hora e fuso em ISO 8601. Exemplo: 2026-12-13T15:30:00-03:00.');
  if (!evidence.cycleId && !evidence.testCaseId) throw new Error('Informe o ID do ciclo ou o caso de teste.');
  if (evidence.cycleId.length > 100 || evidence.testCaseId.length > 100) throw new Error('Use até 100 caracteres para cada identificador.');
  if (!evidence.reference || evidence.reference.length > 500) throw new Error('Informe o link ou caminho da evidência, com até 500 caracteres.');
  if (/^(?:[\w+.-]+:|\/\/)/i.test(evidence.reference) && !evidenceUrl(evidence.reference)) {
    throw new Error('Use um link HTTP(S) sem credenciais ou um caminho relativo.');
  }
  return evidence;
}

const storeName = 'evidencias';

function openEvidenceDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open('guaratracking-auditoria', 1);
    request.onupgradeneeded = () => { request.result.createObjectStore(storeName); };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(new Error('O armazenamento da auditoria está indisponível neste navegador.'));
  });
}

export async function listEvidence(): Promise<Evidence[]> {
  const db = await openEvidenceDb();
  try {
    return await new Promise<Evidence[]>((resolve, reject) => {
      const request = db.transaction(storeName).objectStore(storeName).getAll();
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(new Error('Não foi possível consultar as evidências salvas.'));
    });
  } finally {
    db.close();
  }
}

export async function saveEvidence(draft: Evidence): Promise<void> {
  const evidence = cleanEvidence(draft);
  const key = [
    evidence.origin, evidence.cycleId.toUpperCase(), evidence.testCaseId.toUpperCase(),
    evidence.type, evidenceUrl(evidence.reference) ?? evidence.reference,
  ];
  const db = await openEvidenceDb();
  try {
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(storeName, 'readwrite');
      const request = tx.objectStore(storeName).add(evidence, key);
      tx.oncomplete = () => resolve();
      tx.onabort = () => reject(new Error(request.error?.name === 'ConstraintError'
        ? 'Esta evidência já está registrada para os mesmos identificadores.'
        : 'Não foi possível salvar a evidência neste navegador.'));
    });
  } finally {
    db.close();
  }
}
