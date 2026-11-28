import { describe, it, expect } from 'vitest';
import { generateTruthTable } from '../src/engine/truthTable';
import { STANDARD_USER_COMPONENTS } from '../src/templates';
import type { UserComponent } from '../src/model';

const standardMap = new Map<string, UserComponent>(STANDARD_USER_COMPONENTS.map((c) => [c.id, c]));

describe('Truth Table Generation Engine Fixes', () => {
  it('correctly generates truth table for a CMOS NOT gate (0->1, 1->0)', () => {
    const notComp = STANDARD_USER_COMPONENTS.find((c) => c.id === 'comp_not');
    expect(notComp).toBeDefined();

    const result = generateTruthTable(notComp!, standardMap);
    expect(result.rows).toHaveLength(2);
    expect(result.isFullyResolved).toBe(true);

    // Row 0: input 0 -> output 1
    expect(result.rows[0]?.inputs['A'] ?? result.rows[0]?.inputs['in']).toBe('0');
    expect(result.rows[0]?.outputs['OUT'] ?? result.rows[0]?.outputs['out']).toBe('1');

    // Row 1: input 1 -> output 0
    expect(result.rows[1]?.inputs['A'] ?? result.rows[1]?.inputs['in']).toBe('1');
    expect(result.rows[1]?.outputs['OUT'] ?? result.rows[1]?.outputs['out']).toBe('0');
  });

  it('correctly generates full truth table for hierarchical composite NAND (AND + NOT)', () => {
    const virtualComp: UserComponent = {
      schemaVersion: 1,
      id: 'test_nand_comp',
      name: 'NAND Composite',
      category: 'Test',
      symbolShape: 'chip',
      pins: [
        { id: 'sw_a', name: 'A', direction: 'in', edgeIndex: 0 },
        { id: 'sw_b', name: 'B', direction: 'in', edgeIndex: 1 },
        { id: 'led_out', name: 'OUT', direction: 'out', edgeIndex: 0 }
      ],
      circuit: {
        schemaVersion: 1,
        id: 'circ_test_nand',
        name: 'Test NAND',
        instances: [
          {
            id: 'sw_a',
            type: 'prim:switch',
            x: 100,
            y: 180,
            rotation: 0,
            state: { value: '0' },
            label: 'A'
          },
          {
            id: 'sw_b',
            type: 'prim:switch',
            x: 100,
            y: 260,
            rotation: 0,
            state: { value: '0' },
            label: 'B'
          },
          { id: 'and1', type: 'comp:comp_and', x: 260, y: 220, rotation: 0 },
          { id: 'not1', type: 'comp:comp_not', x: 420, y: 220, rotation: 0 },
          { id: 'led_out', type: 'prim:led', x: 560, y: 220, rotation: 0, label: 'OUT' }
        ],
        wires: [
          {
            id: 'w1',
            from: { instanceId: 'sw_a', pinId: 'out' },
            to: { instanceId: 'and1', pinId: 'in1' }
          },
          {
            id: 'w2',
            from: { instanceId: 'sw_b', pinId: 'out' },
            to: { instanceId: 'and1', pinId: 'in2' }
          },
          {
            id: 'w3',
            from: { instanceId: 'and1', pinId: 'out' },
            to: { instanceId: 'not1', pinId: 'in' }
          },
          {
            id: 'w4',
            from: { instanceId: 'not1', pinId: 'out' },
            to: { instanceId: 'led_out', pinId: 'in' }
          }
        ]
      }
    };

    const result = generateTruthTable(virtualComp, standardMap);
    expect(result.rows).toHaveLength(4);
    expect(result.isFullyResolved).toBe(true);

    const checkRow = (a: '0' | '1', b: '0' | '1') => {
      const row = result.rows.find((r) => r.inputs['A'] === a && r.inputs['B'] === b);
      expect(row).toBeDefined();
      return row!.outputs['OUT'];
    };

    expect(checkRow('0', '0')).toBe('1');
    expect(checkRow('0', '1')).toBe('1');
    expect(checkRow('1', '0')).toBe('1');
    expect(checkRow('1', '1')).toBe('0');
  });

  it('correctly generates full truth table for XOR composite circuit (OR + NAND + AND)', () => {
    const virtualComp: UserComponent = {
      schemaVersion: 1,
      id: 'test_xor_comp',
      name: 'XOR Composite',
      category: 'Test',
      symbolShape: 'chip',
      pins: [
        { id: 'sw_a', name: 'A', direction: 'in', edgeIndex: 0 },
        { id: 'sw_b', name: 'B', direction: 'in', edgeIndex: 1 },
        { id: 'led_out', name: 'OUT', direction: 'out', edgeIndex: 0 }
      ],
      circuit: {
        schemaVersion: 1,
        id: 'circ_test_xor',
        name: 'Test XOR',
        instances: [
          {
            id: 'sw_a',
            type: 'prim:switch',
            x: 100,
            y: 180,
            rotation: 0,
            state: { value: '0' },
            label: 'A'
          },
          {
            id: 'sw_b',
            type: 'prim:switch',
            x: 100,
            y: 280,
            rotation: 0,
            state: { value: '0' },
            label: 'B'
          },
          { id: 'or1', type: 'comp:comp_or', x: 280, y: 180, rotation: 0 },
          { id: 'nand1', type: 'comp:comp_nand', x: 280, y: 280, rotation: 0 },
          { id: 'and1', type: 'comp:comp_and', x: 460, y: 230, rotation: 0 },
          { id: 'led_out', type: 'prim:led', x: 600, y: 230, rotation: 0, label: 'OUT' }
        ],
        wires: [
          {
            id: 'w1',
            from: { instanceId: 'sw_a', pinId: 'out' },
            to: { instanceId: 'or1', pinId: 'in1' }
          },
          {
            id: 'w2',
            from: { instanceId: 'sw_b', pinId: 'out' },
            to: { instanceId: 'or1', pinId: 'in2' }
          },
          {
            id: 'w3',
            from: { instanceId: 'sw_a', pinId: 'out' },
            to: { instanceId: 'nand1', pinId: 'in1' }
          },
          {
            id: 'w4',
            from: { instanceId: 'sw_b', pinId: 'out' },
            to: { instanceId: 'nand1', pinId: 'in2' }
          },
          {
            id: 'w5',
            from: { instanceId: 'or1', pinId: 'out' },
            to: { instanceId: 'and1', pinId: 'in1' }
          },
          {
            id: 'w6',
            from: { instanceId: 'nand1', pinId: 'out' },
            to: { instanceId: 'and1', pinId: 'in2' }
          },
          {
            id: 'w7',
            from: { instanceId: 'and1', pinId: 'out' },
            to: { instanceId: 'led_out', pinId: 'in' }
          }
        ]
      }
    };

    const result = generateTruthTable(virtualComp, standardMap);
    expect(result.rows).toHaveLength(4);
    expect(result.isFullyResolved).toBe(true);

    const checkRow = (a: '0' | '1', b: '0' | '1') => {
      const row = result.rows.find((r) => r.inputs['A'] === a && r.inputs['B'] === b);
      expect(row).toBeDefined();
      return row!.outputs['OUT'];
    };

    expect(checkRow('0', '0')).toBe('0');
    expect(checkRow('0', '1')).toBe('1');
    expect(checkRow('1', '0')).toBe('1');
    expect(checkRow('1', '1')).toBe('0');
  });
});
