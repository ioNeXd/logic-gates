import { describe, it, expect } from 'vitest';
import { STANDARD_USER_COMPONENTS } from '../src/templates';
import { calculateOrthogonalRoute } from '../src/ui/canvas/routing';
import { getComponentPinOffsets, getGridAlignedOffsets } from '../src/ui/canvas/pinPositions';
import { flattenCircuit } from '../src/engine/flatten';
import { compileCircuit } from '../src/engine/compiler';
import type { CircuitData, UserComponent } from '../src/model';

describe('Standard User Components & Pure Orthogonal Routing', () => {
  const libraryMap = new Map<string, UserComponent>(STANDARD_USER_COMPONENTS.map((c) => [c.id, c]));

  it('guarantees calculateOrthogonalRoute produces zero diagonal segments (strictly 0° or 90°)', () => {
    // 1. Same Y (horizontal)
    const routeH = calculateOrthogonalRoute({ x: 100, y: 120 }, { x: 300, y: 120 });
    expect(routeH.length).toBe(2);
    expect(routeH[0]!.y).toBe(routeH[1]!.y);

    // 2. Same X (vertical)
    const routeV = calculateOrthogonalRoute({ x: 100, y: 120 }, { x: 100, y: 320 });
    expect(routeV.length).toBe(2);
    expect(routeV[0]!.x).toBe(routeV[1]!.x);

    // 3. Different X and Y (forward flow): MUST be strictly horizontal and vertical segments
    const routeGeneral = calculateOrthogonalRoute({ x: 100, y: 100 }, { x: 260, y: 180 });
    expect(routeGeneral.length).toBeGreaterThanOrEqual(3);
    for (let i = 0; i < routeGeneral.length - 1; i++) {
      const p0 = routeGeneral[i]!;
      const p1 = routeGeneral[i + 1]!;
      const isHorizontal = Math.abs(p0.y - p1.y) < 1e-4;
      const isVertical = Math.abs(p0.x - p1.x) < 1e-4;
      expect(
        isHorizontal || isVertical,
        `Segment ${i} from (${p0.x}, ${p0.y}) to (${p1.x}, ${p1.y}) must be purely horizontal or vertical`
      ).toBe(true);
    }

    // 4. Backward flow (end.x <= start.x)
    const routeBack = calculateOrthogonalRoute({ x: 260, y: 100 }, { x: 100, y: 200 });
    for (let i = 0; i < routeBack.length - 1; i++) {
      const p0 = routeBack[i]!;
      const p1 = routeBack[i + 1]!;
      const isHorizontal = Math.abs(p0.y - p1.y) < 1e-4;
      const isVertical = Math.abs(p0.x - p1.x) < 1e-4;
      expect(isHorizontal || isVertical).toBe(true);
    }
  });

  it('guarantees all pins in standard components are aligned to 20px grid multiples', () => {
    for (const comp of STANDARD_USER_COMPONENTS) {
      const offsets = getComponentPinOffsets(comp);
      expect(offsets.length).toBeGreaterThan(0);
      for (const off of offsets) {
        expect(
          Math.abs(off.dx) % 20,
          `Component ${comp.name} pin ${off.pinId} dx=${off.dx} must be a multiple of 20`
        ).toBe(0);
        expect(
          Math.abs(off.dy) % 20,
          `Component ${comp.name} pin ${off.dy} dy=${off.dy} must be a multiple of 20`
        ).toBe(0);
      }
    }
  });

  it('validates getGridAlignedOffsets gives multiples of 20 for even and odd counts', () => {
    expect(getGridAlignedOffsets(1)).toEqual([0]);
    expect(getGridAlignedOffsets(2)).toEqual([-20, 20]);
    expect(getGridAlignedOffsets(3)).toEqual([-20, 0, 20]);
    expect(getGridAlignedOffsets(4)).toEqual([-40, -20, 20, 40]);
  });

  it('flattens and tests NOT component truth table', () => {
    const testCircuit: CircuitData = {
      schemaVersion: 1,
      id: 'test_circ_not',
      name: 'Test NOT',
      instances: [
        { id: 'sw', type: 'prim:switch', x: 40, y: 100, rotation: 0, state: { value: '0' } },
        { id: 'gate', type: 'comp:comp_not', x: 160, y: 100, rotation: 0 },
        { id: 'led', type: 'prim:led', x: 280, y: 100, rotation: 0 }
      ],
      wires: [
        {
          id: 'w1',
          from: { instanceId: 'sw', pinId: 'out' },
          to: { instanceId: 'gate', pinId: 'in' }
        },
        {
          id: 'w2',
          from: { instanceId: 'gate', pinId: 'out' },
          to: { instanceId: 'led', pinId: 'in' }
        }
      ]
    };

    // SW = 0 -> LED = 1
    const { flatInstances, flatWires } = flattenCircuit(testCircuit, libraryMap);
    const flatCirc: CircuitData = { ...testCircuit, instances: flatInstances, wires: flatWires };
    let compiled = compileCircuit(flatCirc);
    expect(compiled.evaluate().getPinValue('led', 'in')).toBe('1');

    // SW = 1 -> LED = 0
    testCircuit.instances.find((i) => i.id === 'sw')!.state = { value: '1' };
    const flat1 = flattenCircuit(testCircuit, libraryMap);
    compiled = compileCircuit({
      ...testCircuit,
      instances: flat1.flatInstances,
      wires: flat1.flatWires
    });
    expect(compiled.evaluate().getPinValue('led', 'in')).toBe('0');
  });

  it('flattens and tests AND component truth table (00->0, 01->0, 10->0, 11->1)', () => {
    const testCircuit: CircuitData = {
      schemaVersion: 1,
      id: 'test_circ_and',
      name: 'Test AND',
      instances: [
        { id: 'sw_a', type: 'prim:switch', x: 40, y: 80, rotation: 0, state: { value: '0' } },
        { id: 'sw_b', type: 'prim:switch', x: 40, y: 120, rotation: 0, state: { value: '0' } },
        { id: 'gate', type: 'comp:comp_and', x: 160, y: 100, rotation: 0 },
        { id: 'led', type: 'prim:led', x: 280, y: 100, rotation: 0 }
      ],
      wires: [
        {
          id: 'w1',
          from: { instanceId: 'sw_a', pinId: 'out' },
          to: { instanceId: 'gate', pinId: 'in1' }
        },
        {
          id: 'w2',
          from: { instanceId: 'sw_b', pinId: 'out' },
          to: { instanceId: 'gate', pinId: 'in2' }
        },
        {
          id: 'w3',
          from: { instanceId: 'gate', pinId: 'out' },
          to: { instanceId: 'led', pinId: 'in' }
        }
      ]
    };

    const evalAnd = (a: '0' | '1', b: '0' | '1') => {
      testCircuit.instances.find((i) => i.id === 'sw_a')!.state = { value: a };
      testCircuit.instances.find((i) => i.id === 'sw_b')!.state = { value: b };
      const flat = flattenCircuit(testCircuit, libraryMap);
      return compileCircuit({
        ...testCircuit,
        instances: flat.flatInstances,
        wires: flat.flatWires
      })
        .evaluate()
        .getPinValue('led', 'in');
    };

    expect(evalAnd('0', '0')).toBe('0');
    expect(evalAnd('0', '1')).toBe('0');
    expect(evalAnd('1', '0')).toBe('0');
    expect(evalAnd('1', '1')).toBe('1');
  });

  it('flattens and tests XOR component truth table (00->0, 01->1, 10->1, 11->0)', () => {
    const testCircuit: CircuitData = {
      schemaVersion: 1,
      id: 'test_circ_xor',
      name: 'Test XOR',
      instances: [
        { id: 'sw_a', type: 'prim:switch', x: 40, y: 80, rotation: 0, state: { value: '0' } },
        { id: 'sw_b', type: 'prim:switch', x: 40, y: 120, rotation: 0, state: { value: '0' } },
        { id: 'gate', type: 'comp:comp_xor', x: 160, y: 100, rotation: 0 },
        { id: 'led', type: 'prim:led', x: 280, y: 100, rotation: 0 }
      ],
      wires: [
        {
          id: 'w1',
          from: { instanceId: 'sw_a', pinId: 'out' },
          to: { instanceId: 'gate', pinId: 'in1' }
        },
        {
          id: 'w2',
          from: { instanceId: 'sw_b', pinId: 'out' },
          to: { instanceId: 'gate', pinId: 'in2' }
        },
        {
          id: 'w3',
          from: { instanceId: 'gate', pinId: 'out' },
          to: { instanceId: 'led', pinId: 'in' }
        }
      ]
    };

    const evalXor = (a: '0' | '1', b: '0' | '1') => {
      testCircuit.instances.find((i) => i.id === 'sw_a')!.state = { value: a };
      testCircuit.instances.find((i) => i.id === 'sw_b')!.state = { value: b };
      const flat = flattenCircuit(testCircuit, libraryMap);
      return compileCircuit({
        ...testCircuit,
        instances: flat.flatInstances,
        wires: flat.flatWires
      })
        .evaluate()
        .getPinValue('led', 'in');
    };

    expect(evalXor('0', '0')).toBe('0');
    expect(evalXor('0', '1')).toBe('1');
    expect(evalXor('1', '0')).toBe('1');
    expect(evalXor('1', '1')).toBe('0');
  });

  it('flattens and tests NAND component (built from AND + NOT) truth table (00->1, 01->1, 10->1, 11->0)', () => {
    const testCircuit: CircuitData = {
      schemaVersion: 1,
      id: 'test_circ_nand',
      name: 'Test NAND',
      instances: [
        { id: 'sw_a', type: 'prim:switch', x: 40, y: 80, rotation: 0, state: { value: '0' } },
        { id: 'sw_b', type: 'prim:switch', x: 40, y: 120, rotation: 0, state: { value: '0' } },
        { id: 'gate', type: 'comp:comp_nand', x: 160, y: 100, rotation: 0 },
        { id: 'led', type: 'prim:led', x: 280, y: 100, rotation: 0 }
      ],
      wires: [
        {
          id: 'w1',
          from: { instanceId: 'sw_a', pinId: 'out' },
          to: { instanceId: 'gate', pinId: 'in1' }
        },
        {
          id: 'w2',
          from: { instanceId: 'sw_b', pinId: 'out' },
          to: { instanceId: 'gate', pinId: 'in2' }
        },
        {
          id: 'w3',
          from: { instanceId: 'gate', pinId: 'out' },
          to: { instanceId: 'led', pinId: 'in' }
        }
      ]
    };

    const evalNand = (a: '0' | '1', b: '0' | '1') => {
      testCircuit.instances.find((i) => i.id === 'sw_a')!.state = { value: a };
      testCircuit.instances.find((i) => i.id === 'sw_b')!.state = { value: b };
      const flat = flattenCircuit(testCircuit, libraryMap);
      return compileCircuit({
        ...testCircuit,
        instances: flat.flatInstances,
        wires: flat.flatWires
      })
        .evaluate()
        .getPinValue('led', 'in');
    };

    expect(evalNand('0', '0')).toBe('1');
    expect(evalNand('0', '1')).toBe('1');
    expect(evalNand('1', '0')).toBe('1');
    expect(evalNand('1', '1')).toBe('0');
  });

  it('flattens and tests OR component (built from NOT + NOT + NAND) truth table', () => {
    const testCircuit: CircuitData = {
      schemaVersion: 1,
      id: 'test_circ_or',
      name: 'Test OR',
      instances: [
        { id: 'sw_a', type: 'prim:switch', x: 40, y: 80, rotation: 0, state: { value: '0' } },
        { id: 'sw_b', type: 'prim:switch', x: 40, y: 120, rotation: 0, state: { value: '0' } },
        { id: 'gate', type: 'comp:comp_or', x: 160, y: 100, rotation: 0 },
        { id: 'led', type: 'prim:led', x: 280, y: 100, rotation: 0 }
      ],
      wires: [
        {
          id: 'w1',
          from: { instanceId: 'sw_a', pinId: 'out' },
          to: { instanceId: 'gate', pinId: 'in1' }
        },
        {
          id: 'w2',
          from: { instanceId: 'sw_b', pinId: 'out' },
          to: { instanceId: 'gate', pinId: 'in2' }
        },
        {
          id: 'w3',
          from: { instanceId: 'gate', pinId: 'out' },
          to: { instanceId: 'led', pinId: 'in' }
        }
      ]
    };

    const evalOr = (a: '0' | '1', b: '0' | '1') => {
      testCircuit.instances.find((i) => i.id === 'sw_a')!.state = { value: a };
      testCircuit.instances.find((i) => i.id === 'sw_b')!.state = { value: b };
      const flat = flattenCircuit(testCircuit, libraryMap);
      return compileCircuit({
        ...testCircuit,
        instances: flat.flatInstances,
        wires: flat.flatWires
      })
        .evaluate()
        .getPinValue('led', 'in');
    };

    expect(evalOr('0', '0')).toBe('0');
    expect(evalOr('0', '1')).toBe('1');
    expect(evalOr('1', '0')).toBe('1');
    expect(evalOr('1', '1')).toBe('1');
  });

  it('flattens and tests Full ADDER (built from 2 XORs, 2 ANDs, 1 OR) for all 8 input states', () => {
    const testCircuit: CircuitData = {
      schemaVersion: 1,
      id: 'test_circ_fa',
      name: 'Test Full Adder',
      instances: [
        { id: 'sw_a', type: 'prim:switch', x: 40, y: 60, rotation: 0, state: { value: '0' } },
        { id: 'sw_b', type: 'prim:switch', x: 40, y: 100, rotation: 0, state: { value: '0' } },
        { id: 'sw_cin', type: 'prim:switch', x: 40, y: 140, rotation: 0, state: { value: '0' } },
        { id: 'adder', type: 'comp:comp_full_adder', x: 180, y: 100, rotation: 0 },
        { id: 'led_sum', type: 'prim:led', x: 320, y: 80, rotation: 0 },
        { id: 'led_cout', type: 'prim:led', x: 320, y: 120, rotation: 0 }
      ],
      wires: [
        {
          id: 'w1',
          from: { instanceId: 'sw_a', pinId: 'out' },
          to: { instanceId: 'adder', pinId: 'in1' }
        },
        {
          id: 'w2',
          from: { instanceId: 'sw_b', pinId: 'out' },
          to: { instanceId: 'adder', pinId: 'in2' }
        },
        {
          id: 'w3',
          from: { instanceId: 'sw_cin', pinId: 'out' },
          to: { instanceId: 'adder', pinId: 'in3' }
        },
        {
          id: 'w4',
          from: { instanceId: 'adder', pinId: 'out1' },
          to: { instanceId: 'led_sum', pinId: 'in' }
        },
        {
          id: 'w5',
          from: { instanceId: 'adder', pinId: 'out2' },
          to: { instanceId: 'led_cout', pinId: 'in' }
        }
      ]
    };

    const evalAdder = (a: '0' | '1', b: '0' | '1', cin: '0' | '1') => {
      testCircuit.instances.find((i) => i.id === 'sw_a')!.state = { value: a };
      testCircuit.instances.find((i) => i.id === 'sw_b')!.state = { value: b };
      testCircuit.instances.find((i) => i.id === 'sw_cin')!.state = { value: cin };
      const flat = flattenCircuit(testCircuit, libraryMap);
      const evalRes = compileCircuit({
        ...testCircuit,
        instances: flat.flatInstances,
        wires: flat.flatWires
      }).evaluate();
      return {
        sum: evalRes.getPinValue('led_sum', 'in'),
        cout: evalRes.getPinValue('led_cout', 'in')
      };
    };

    // 0 + 0 + 0 = 0, C=0
    expect(evalAdder('0', '0', '0')).toEqual({ sum: '0', cout: '0' });
    // 1 + 0 + 0 = 1, C=0
    expect(evalAdder('1', '0', '0')).toEqual({ sum: '1', cout: '0' });
    // 0 + 1 + 0 = 1, C=0
    expect(evalAdder('0', '1', '0')).toEqual({ sum: '1', cout: '0' });
    // 1 + 1 + 0 = 0, C=1
    expect(evalAdder('1', '1', '0')).toEqual({ sum: '0', cout: '1' });
    // 0 + 0 + 1 = 1, C=0
    expect(evalAdder('0', '0', '1')).toEqual({ sum: '1', cout: '0' });
    // 1 + 0 + 1 = 0, C=1
    expect(evalAdder('1', '0', '1')).toEqual({ sum: '0', cout: '1' });
    // 0 + 1 + 1 = 0, C=1
    expect(evalAdder('0', '1', '1')).toEqual({ sum: '0', cout: '1' });
    // 1 + 1 + 1 = 1, C=1
    expect(evalAdder('1', '1', '1')).toEqual({ sum: '1', cout: '1' });
  });

  it('flattens and executes 4-Bit Adder down to CMOS transistors (calculates 1 + 15 = 16)', () => {
    // Standard comp_4bit_adder circuit with A=1 (0001) and B=15 (1111)
    const adderComp = libraryMap.get('comp_4bit_adder')!;
    const testCircuit: CircuitData = JSON.parse(JSON.stringify(adderComp.circuit));

    // A = 1 (A0=1, A1=0, A2=0, A3=0)
    testCircuit.instances.find((i) => i.id === 'a0')!.state = { value: '1' };
    testCircuit.instances.find((i) => i.id === 'a1')!.state = { value: '0' };
    testCircuit.instances.find((i) => i.id === 'a2')!.state = { value: '0' };
    testCircuit.instances.find((i) => i.id === 'a3')!.state = { value: '0' };

    // B = 15 (B0=1, B1=1, B2=1, B3=1)
    testCircuit.instances.find((i) => i.id === 'b0')!.state = { value: '1' };
    testCircuit.instances.find((i) => i.id === 'b1')!.state = { value: '1' };
    testCircuit.instances.find((i) => i.id === 'b2')!.state = { value: '1' };
    testCircuit.instances.find((i) => i.id === 'b3')!.state = { value: '1' };

    // CIN = 0
    testCircuit.instances.find((i) => i.id === 'cin')!.state = { value: '0' };

    const flat = flattenCircuit(testCircuit, libraryMap);
    const evalRes = compileCircuit({
      ...testCircuit,
      instances: flat.flatInstances,
      wires: flat.flatWires
    }).evaluate();

    // 1 + 15 = 16: S = 0000 (S0=0, S1=0, S2=0, S3=0), COUT = 1!
    expect(evalRes.getPinValue('s0', 'in')).toBe('0');
    expect(evalRes.getPinValue('s1', 'in')).toBe('0');
    expect(evalRes.getPinValue('s2', 'in')).toBe('0');
    expect(evalRes.getPinValue('s3', 'in')).toBe('0');
    expect(evalRes.getPinValue('cout', 'in')).toBe('1');
  });

  it('flattens and tests BCD to 7-Segment Decoder (comp_7seg_decoder) for digits 0, 3, and 8', () => {
    const decComp = libraryMap.get('comp_7seg_decoder');
    expect(decComp).toBeDefined();

    const evalDigit = (d3: '0' | '1', d2: '0' | '1', d1: '0' | '1', d0: '0' | '1') => {
      const circ: CircuitData = JSON.parse(JSON.stringify(decComp!.circuit));
      circ.instances.find((i) => i.id === 'in0')!.state = { value: d0 };
      circ.instances.find((i) => i.id === 'in1')!.state = { value: d1 };
      circ.instances.find((i) => i.id === 'in2')!.state = { value: d2 };
      circ.instances.find((i) => i.id === 'in3')!.state = { value: d3 };

      const flat = flattenCircuit(circ, libraryMap);
      const evalRes = compileCircuit({
        ...circ,
        instances: flat.flatInstances,
        wires: flat.flatWires
      }).evaluate();

      return {
        a: evalRes.getPinValue('a', 'in'),
        b: evalRes.getPinValue('b', 'in'),
        c: evalRes.getPinValue('c', 'in'),
        d: evalRes.getPinValue('d', 'in'),
        e: evalRes.getPinValue('e', 'in'),
        f: evalRes.getPinValue('f', 'in'),
        g: evalRes.getPinValue('g', 'in')
      };
    };

    // Digit 0 (0000): A, B, C, D, E, F on; G off
    expect(evalDigit('0', '0', '0', '0')).toEqual({
      a: '1',
      b: '1',
      c: '1',
      d: '1',
      e: '1',
      f: '1',
      g: '0'
    });

    // Digit 3 (0011): A, B, C, D, G on; E, F off
    expect(evalDigit('0', '0', '1', '1')).toEqual({
      a: '1',
      b: '1',
      c: '1',
      d: '1',
      e: '0',
      f: '0',
      g: '1'
    });

    // Digit 8 (1000): All segments on
    expect(evalDigit('1', '0', '0', '0')).toEqual({
      a: '1',
      b: '1',
      c: '1',
      d: '1',
      e: '1',
      f: '1',
      g: '1'
    });
  });
});
