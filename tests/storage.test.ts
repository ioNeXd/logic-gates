import { describe, it, expect } from 'vitest';
import { encodeCircuitToUrlHash, decodeCircuitFromUrlHash } from '../src/storage';
import type { CircuitData } from '../src/model';

describe('Storage & URL Hash Sharing', () => {
  it('encodes and decodes a circuit via URL hash round-trip', () => {
    const original: CircuitData = {
      schemaVersion: 1,
      id: 'test_circuit_123',
      name: 'Somador 1-bit',
      description: 'Circuito com acentuação e caracteres especiais: ⚡ +5V',
      instances: [
        {
          id: 'vcc_1',
          type: 'prim:vcc',
          x: 100,
          y: 80,
          rotation: 0
        },
        {
          id: 'led_1',
          type: 'prim:led',
          x: 240,
          y: 80,
          rotation: 0,
          label: 'COUT'
        }
      ],
      wires: [
        {
          id: 'w_1',
          from: { instanceId: 'vcc_1', pinId: 'out' },
          to: { instanceId: 'led_1', pinId: 'in' }
        }
      ]
    };

    const hash = encodeCircuitToUrlHash(original);
    expect(hash.startsWith('#circuit=')).toBe(true);

    const decoded = decodeCircuitFromUrlHash(hash);
    expect(decoded).not.toBeNull();
    expect(decoded?.name).toBe('Somador 1-bit');
    expect(decoded?.description).toBe('Circuito com acentuação e caracteres especiais: ⚡ +5V');
    expect(decoded?.instances.length).toBe(2);
    expect(decoded?.wires.length).toBe(1);
    expect(decoded?.instances[1]?.label).toBe('COUT');
  });

  it('gracefully returns null for invalid URL hash', () => {
    expect(decodeCircuitFromUrlHash('')).toBeNull();
    expect(decodeCircuitFromUrlHash('#something_else')).toBeNull();
    expect(decodeCircuitFromUrlHash('#circuit=invalid_base64_%%%')).toBeNull();
  });
});
