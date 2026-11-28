import type { CircuitData, CircuitInstance, Wire } from '../model';

export const CURRENT_SCHEMA_VERSION = 1;
export const STORAGE_KEY_DEFAULT = 'logic-lab-circuit';

export function createEmptyCircuit(name = 'New Circuit'): CircuitData {
  return {
    schemaVersion: CURRENT_SCHEMA_VERSION,
    id: `circuit_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
    name,
    instances: [],
    wires: []
  };
}

export function serializeCircuit(circuit: CircuitData): string {
  return JSON.stringify(circuit, null, 2);
}

export function parseCircuit(jsonStr: string): CircuitData {
  let parsed: unknown;
  try {
    parsed = JSON.parse(jsonStr);
  } catch (err) {
    throw new Error(`Invalid JSON format: ${(err as Error).message}`, { cause: err });
  }

  if (typeof parsed !== 'object' || parsed === null) {
    throw new Error('Circuit JSON must be an object');
  }

  const obj = parsed as Record<string, unknown>;

  if (typeof obj.schemaVersion !== 'number') {
    throw new Error('Missing or invalid schemaVersion in circuit data');
  }

  // Schema migrations can be introduced here when schemaVersion increments
  if (obj.schemaVersion > CURRENT_SCHEMA_VERSION) {
    throw new Error(
      `Unsupported schema version ${obj.schemaVersion}. Current max supported is ${CURRENT_SCHEMA_VERSION}.`
    );
  }

  const instances: CircuitInstance[] = Array.isArray(obj.instances)
    ? (obj.instances as CircuitInstance[])
    : [];

  const wires: Wire[] = Array.isArray(obj.wires) ? (obj.wires as Wire[]) : [];

  return {
    schemaVersion: obj.schemaVersion,
    id: typeof obj.id === 'string' ? obj.id : `circuit_${Date.now()}`,
    name: typeof obj.name === 'string' ? obj.name : 'Imported Circuit',
    description: typeof obj.description === 'string' ? obj.description : undefined,
    instances,
    wires
  };
}

export function saveToLocalStorage(circuit: CircuitData, key = STORAGE_KEY_DEFAULT): void {
  if (typeof window === 'undefined' || !window.localStorage) return;
  const serialized = serializeCircuit(circuit);
  window.localStorage.setItem(key, serialized);
}

export function loadFromLocalStorage(key = STORAGE_KEY_DEFAULT): CircuitData | null {
  if (typeof window === 'undefined' || !window.localStorage) return null;
  const stored = window.localStorage.getItem(key);
  if (!stored) return null;
  try {
    return parseCircuit(stored);
  } catch (e) {
    console.warn('Failed to load circuit from localStorage:', e);
    return null;
  }
}

/**
 * Encodes a circuit data object into a base64 string suitable for URL hash sharing.
 */
export function encodeCircuitToUrlHash(circuit: CircuitData): string {
  const jsonStr = JSON.stringify(circuit);
  const encoded = btoa(encodeURIComponent(jsonStr));
  return `#circuit=${encoded}`;
}

/**
 * Decodes a circuit from a URL hash string (e.g. '#circuit=...').
 * Returns null if hash does not contain a valid circuit.
 */
export function decodeCircuitFromUrlHash(hash: string): CircuitData | null {
  if (!hash || !hash.includes('#circuit=')) return null;
  try {
    const rawBase64 = hash.split('#circuit=')[1];
    if (!rawBase64) return null;
    const jsonStr = decodeURIComponent(atob(rawBase64));
    return parseCircuit(jsonStr);
  } catch (err) {
    console.warn('Failed to parse circuit from URL hash:', err);
    return null;
  }
}

/**
 * Triggers a browser download of the circuit as a JSON file.
 */
export function exportCircuitToFile(circuit: CircuitData, filename?: string): void {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  const jsonStr = serializeCircuit(circuit);
  const blob = new Blob([jsonStr], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  const safeName = circuit.name.toLowerCase().replace(/[^a-z0-9_-]/g, '_');
  a.download = filename || `${safeName || 'circuit'}.circuit.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
