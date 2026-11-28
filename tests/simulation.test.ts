import { describe, it, expect } from 'vitest';
import { SwitchLevelSimulator, type CompiledTransistor, type CompiledDriver } from '../src/engine';
import type { UserComponent } from '../src/model';

describe('Switch-Level Engine: Fundamental Primitives (docs/SIMULATION.md)', () => {
  it('case 1: VCC alone drives net to 1', () => {
    // Net 0: VCC, Net 1: Probe
    // Driver on Net 0 with value 1
    const simulator = new SwitchLevelSimulator(
      1,
      [],
      [{ id: 'vcc', net: 0, value: '1', name: 'VCC' }]
    );
    const result = simulator.evaluate();
    expect(result.isStable).toBe(true);
    expect(result.netValues[0]).toBe('1');
    expect(result.shortCircuits).toHaveLength(0);
  });

  it('case 2: GND alone drives net to 0', () => {
    const simulator = new SwitchLevelSimulator(
      1,
      [],
      [{ id: 'gnd', net: 0, value: '0', name: 'GND' }]
    );
    const result = simulator.evaluate();
    expect(result.isStable).toBe(true);
    expect(result.netValues[0]).toBe('0');
    expect(result.shortCircuits).toHaveLength(0);
  });

  it('case 3: VCC and GND on same net causes short-circuit (X) with error log', () => {
    const simulator = new SwitchLevelSimulator(
      1,
      [],
      [
        { id: 'vcc', net: 0, value: '1', name: 'VCC' },
        { id: 'gnd', net: 0, value: '0', name: 'GND' }
      ]
    );
    const result = simulator.evaluate();
    expect(result.netValues[0]).toBe('X');
    expect(result.shortCircuits).toContain(0);
    expect(
      result.logs.some((l) => l.level === 'error' && l.message.includes('Short-circuit'))
    ).toBe(true);
  });

  it('case 4: Floating net without drivers resolves to Z', () => {
    const simulator = new SwitchLevelSimulator(1, [], []);
    const result = simulator.evaluate();
    expect(result.isStable).toBe(true);
    expect(result.netValues[0]).toBe('Z');
    expect(result.floatingNets).toContain(0);
  });
});

describe('Switch-Level Engine: CMOS Logic Gates from Transistors', () => {
  /**
   * Helper to build a pure CMOS Inverter:
   * Net 0: VCC
   * Net 1: GND
   * Net 2: IN
   * Net 3: OUT
   * PMOS: gate=IN (2), source=VCC (0), drain=OUT (3)
   * NMOS: gate=IN (2), source=GND (1), drain=OUT (3)
   */
  function createInverterSimulator(initialInput: '0' | '1'): SwitchLevelSimulator {
    const netCount = 4;
    const drivers: CompiledDriver[] = [
      { id: 'vcc', net: 0, value: '1', name: 'VCC' },
      { id: 'gnd', net: 1, value: '0', name: 'GND' },
      { id: 'in', net: 2, value: initialInput, name: 'Input' }
    ];
    const transistors: CompiledTransistor[] = [
      { id: 'p1', type: 'pmos', gateNet: 2, sourceNet: 0, drainNet: 3 },
      { id: 'n1', type: 'nmos', gateNet: 2, sourceNet: 1, drainNet: 3 }
    ];
    return new SwitchLevelSimulator(netCount, transistors, drivers);
  }

  it('case 5: CMOS Inverter truth table (0 -> 1, 1 -> 0)', () => {
    // Test Input = 0 -> Output must be 1
    const sim0 = createInverterSimulator('0');
    const res0 = sim0.evaluate();
    expect(res0.isStable).toBe(true);
    expect(res0.netValues[3]).toBe('1');
    expect(res0.conductingTransistors).toContain('p1');
    expect(res0.conductingTransistors).not.toContain('n1');

    // Test Input = 1 -> Output must be 0
    const sim1 = createInverterSimulator('1');
    const res1 = sim1.evaluate();
    expect(res1.isStable).toBe(true);
    expect(res1.netValues[3]).toBe('0');
    expect(res1.conductingTransistors).toContain('n1');
    expect(res1.conductingTransistors).not.toContain('p1');
  });

  /**
   * Helper for CMOS 2-input NAND Gate:
   * Net 0: VCC
   * Net 1: GND
   * Net 2: A
   * Net 3: B
   * Net 4: OUT
   * Net 5: Internal series node between NMOS 1 and NMOS 2
   *
   * Pull-up: 2 PMOS in parallel between VCC and OUT
   * - P1: gate=A(2), source=VCC(0), drain=OUT(4)
   * - P2: gate=B(3), source=VCC(0), drain=OUT(4)
   * Pull-down: 2 NMOS in series between OUT and GND
   * - N1: gate=A(2), source=OUT(4), drain=Internal(5)
   * - N2: gate=B(3), source=Internal(5), drain=GND(1)
   */
  function testNand(a: '0' | '1', b: '0' | '1'): string {
    const drivers: CompiledDriver[] = [
      { id: 'vcc', net: 0, value: '1', name: 'VCC' },
      { id: 'gnd', net: 1, value: '0', name: 'GND' },
      { id: 'in_a', net: 2, value: a, name: 'Input A' },
      { id: 'in_b', net: 3, value: b, name: 'Input B' }
    ];
    const transistors: CompiledTransistor[] = [
      { id: 'p1', type: 'pmos', gateNet: 2, sourceNet: 0, drainNet: 4 },
      { id: 'p2', type: 'pmos', gateNet: 3, sourceNet: 0, drainNet: 4 },
      { id: 'n1', type: 'nmos', gateNet: 2, sourceNet: 4, drainNet: 5 },
      { id: 'n2', type: 'nmos', gateNet: 3, sourceNet: 5, drainNet: 1 }
    ];
    const sim = new SwitchLevelSimulator(6, transistors, drivers);
    const res = sim.evaluate();
    return res.netValues[4]!;
  }

  it('case 6: CMOS NAND truth table (00->1, 01->1, 10->1, 11->0)', () => {
    expect(testNand('0', '0')).toBe('1');
    expect(testNand('0', '1')).toBe('1');
    expect(testNand('1', '0')).toBe('1');
    expect(testNand('1', '1')).toBe('0');
  });

  /**
   * Helper for CMOS 2-input NOR Gate:
   * Net 0: VCC
   * Net 1: GND
   * Net 2: A
   * Net 3: B
   * Net 4: OUT
   * Net 5: Internal series node between PMOS 1 and PMOS 2
   *
   * Pull-up: 2 PMOS in series between VCC and OUT
   * - P1: gate=A(2), source=VCC(0), drain=Internal(5)
   * - P2: gate=B(3), source=Internal(5), drain=OUT(4)
   * Pull-down: 2 NMOS in parallel between OUT and GND
   * - N1: gate=A(2), source=OUT(4), drain=GND(1)
   * - N2: gate=B(3), source=OUT(4), drain=GND(1)
   */
  function testNor(a: '0' | '1', b: '0' | '1'): string {
    const drivers: CompiledDriver[] = [
      { id: 'vcc', net: 0, value: '1', name: 'VCC' },
      { id: 'gnd', net: 1, value: '0', name: 'GND' },
      { id: 'in_a', net: 2, value: a, name: 'Input A' },
      { id: 'in_b', net: 3, value: b, name: 'Input B' }
    ];
    const transistors: CompiledTransistor[] = [
      { id: 'p1', type: 'pmos', gateNet: 2, sourceNet: 0, drainNet: 5 },
      { id: 'p2', type: 'pmos', gateNet: 3, sourceNet: 5, drainNet: 4 },
      { id: 'n1', type: 'nmos', gateNet: 2, sourceNet: 4, drainNet: 1 },
      { id: 'n2', type: 'nmos', gateNet: 3, sourceNet: 4, drainNet: 1 }
    ];
    const sim = new SwitchLevelSimulator(6, transistors, drivers);
    const res = sim.evaluate();
    return res.netValues[4]!;
  }

  it('case 7: CMOS NOR truth table (00->1, 01->0, 10->0, 11->0)', () => {
    expect(testNor('0', '0')).toBe('1');
    expect(testNor('0', '1')).toBe('0');
    expect(testNor('1', '0')).toBe('0');
    expect(testNor('1', '1')).toBe('0');
  });
});

describe('Switch-Level Engine: Memory & Feedback Loops (Latches & Oscillators)', () => {
  /**
   * SR Latch made of 2 cross-coupled NOR gates built entirely from transistors:
   *
   * Nets:
   * 0: VCC
   * 1: GND
   * 2: S (Set)
   * 3: R (Reset)
   * 4: Q
   * 5: Q_bar
   * 6: internal NOR1 series node
   * 7: internal NOR2 series node
   *
   * NOR 1: inputs R(3) and Q_bar(5), output Q(4)
   * - PMOS 1: gate=R(3), source=VCC(0), drain=Node6(6)
   * - PMOS 2: gate=Q_bar(5), source=Node6(6), drain=Q(4)
   * - NMOS 1: gate=R(3), source=Q(4), drain=GND(1)
   * - NMOS 2: gate=Q_bar(5), source=Q(4), drain=GND(1)
   *
   * NOR 2: inputs S(2) and Q(4), output Q_bar(5)
   * - PMOS 3: gate=S(2), source=VCC(0), drain=Node7(7)
   * - PMOS 4: gate=Q(4), source=Node7(7), drain=Q_bar(5)
   * - NMOS 3: gate=S(2), source=Q_bar(5), drain=GND(1)
   * - NMOS 4: gate=Q(4), source=Q_bar(5), drain=GND(1)
   */
  it('case 8: SR Latch retains state across pulse transitions (Memory)', () => {
    const netCount = 8;
    const transistors: CompiledTransistor[] = [
      // NOR 1 (R, Q_bar -> Q)
      { id: 'p1', type: 'pmos', gateNet: 3, sourceNet: 0, drainNet: 6 },
      { id: 'p2', type: 'pmos', gateNet: 5, sourceNet: 6, drainNet: 4 },
      { id: 'n1', type: 'nmos', gateNet: 3, sourceNet: 4, drainNet: 1 },
      { id: 'n2', type: 'nmos', gateNet: 5, sourceNet: 4, drainNet: 1 },

      // NOR 2 (S, Q -> Q_bar)
      { id: 'p3', type: 'pmos', gateNet: 2, sourceNet: 0, drainNet: 7 },
      { id: 'p4', type: 'pmos', gateNet: 4, sourceNet: 7, drainNet: 5 },
      { id: 'n3', type: 'nmos', gateNet: 2, sourceNet: 5, drainNet: 1 },
      { id: 'n4', type: 'nmos', gateNet: 4, sourceNet: 5, drainNet: 1 }
    ];

    const drivers: CompiledDriver[] = [
      { id: 'vcc', net: 0, value: '1', name: 'VCC' },
      { id: 'gnd', net: 1, value: '0', name: 'GND' },
      { id: 's', net: 2, value: '0', name: 'S' },
      { id: 'r', net: 3, value: '0', name: 'R' }
    ];

    const sim = new SwitchLevelSimulator(netCount, transistors, drivers);

    // Step 1: Pulse S = 1 (Set)
    sim.setDriverValue('s', '1');
    sim.setDriverValue('r', '0');
    let res = sim.evaluate();
    expect(res.isStable).toBe(true);
    expect(res.netValues[4]).toBe('1'); // Q = 1
    expect(res.netValues[5]).toBe('0'); // Q_bar = 0

    // Step 2: Release S back to 0 -> Latch MUST HOLD Q = 1
    sim.setDriverValue('s', '0');
    sim.setDriverValue('r', '0');
    res = sim.evaluate();
    expect(res.isStable).toBe(true);
    expect(res.netValues[4]).toBe('1'); // Q still 1! (Retained in memory)
    expect(res.netValues[5]).toBe('0'); // Q_bar still 0!

    // Step 3: Pulse R = 1 (Reset)
    sim.setDriverValue('s', '0');
    sim.setDriverValue('r', '1');
    res = sim.evaluate();
    expect(res.isStable).toBe(true);
    expect(res.netValues[4]).toBe('0'); // Q = 0
    expect(res.netValues[5]).toBe('1'); // Q_bar = 1

    // Step 4: Release R back to 0 -> Latch MUST HOLD Q = 0
    sim.setDriverValue('s', '0');
    sim.setDriverValue('r', '0');
    res = sim.evaluate();
    expect(res.isStable).toBe(true);
    expect(res.netValues[4]).toBe('0'); // Q still 0! (Retained in memory)
    expect(res.netValues[5]).toBe('1'); // Q_bar still 1!
  });

  /**
   * 3-Inverter Ring Oscillator:
   * Inverter 1: input Net 2, output Net 3
   * Inverter 2: input Net 3, output Net 4
   * Inverter 3: input Net 4, output Net 2 (loop back!)
   */
  it('case 9: 3-inverter ring oscillator is correctly detected as oscillating (unstable)', () => {
    const netCount = 5;
    const drivers: CompiledDriver[] = [
      { id: 'vcc', net: 0, value: '1', name: 'VCC' },
      { id: 'gnd', net: 1, value: '0', name: 'GND' }
    ];
    const transistors: CompiledTransistor[] = [
      // Inv 1: gate=2, out=3
      { id: 'p1', type: 'pmos', gateNet: 2, sourceNet: 0, drainNet: 3 },
      { id: 'n1', type: 'nmos', gateNet: 2, sourceNet: 1, drainNet: 3 },
      // Inv 2: gate=3, out=4
      { id: 'p2', type: 'pmos', gateNet: 3, sourceNet: 0, drainNet: 4 },
      { id: 'n2', type: 'nmos', gateNet: 3, sourceNet: 1, drainNet: 4 },
      // Inv 3: gate=4, out=2 (feedback loop)
      { id: 'p3', type: 'pmos', gateNet: 4, sourceNet: 0, drainNet: 2 },
      { id: 'n3', type: 'nmos', gateNet: 4, sourceNet: 1, drainNet: 2 }
    ];

    const sim = new SwitchLevelSimulator(netCount, transistors, drivers, { maxIterations: 30 });
    // Seed initial condition
    sim.setNetValues(['1', '0', '0', '1', '0']);

    const res = sim.evaluate();
    expect(res.isStable).toBe(false);
    expect(res.iterations).toBe(30);
    expect(res.logs.some((l) => l.level === 'warn' && l.message.includes('Oscillation'))).toBe(
      true
    );
  });
});

describe('Circuit Compiler: Graphical Circuit Model to Engine', () => {
  it('compiles and simulates a full graphical CMOS inverter with wires', async () => {
    const { compileCircuit } = await import('../src/engine');
    const { createEmptyCircuit } = await import('../src/storage');

    const circuit = createEmptyCircuit('CMOS Inverter Test');
    // Add instances: VCC, GND, Switch (Input), NMOS, PMOS, LED (Output)
    circuit.instances.push(
      { id: 'vcc1', type: 'prim:vcc', x: 100, y: 50, rotation: 0 },
      { id: 'gnd1', type: 'prim:gnd', x: 100, y: 350, rotation: 0 },
      { id: 'sw1', type: 'prim:switch', x: 20, y: 200, rotation: 0, state: { value: '0' } },
      { id: 'pmos1', type: 'prim:pmos', x: 100, y: 150, rotation: 0 },
      { id: 'nmos1', type: 'prim:nmos', x: 100, y: 250, rotation: 0 },
      { id: 'led1', type: 'prim:led', x: 250, y: 200, rotation: 0 }
    );

    // Add wires
    circuit.wires.push(
      // VCC -> PMOS source
      {
        id: 'w1',
        from: { instanceId: 'vcc1', pinId: 'out' },
        to: { instanceId: 'pmos1', pinId: 'source' }
      },
      // GND -> NMOS source
      {
        id: 'w2',
        from: { instanceId: 'gnd1', pinId: 'out' },
        to: { instanceId: 'nmos1', pinId: 'source' }
      },
      // Switch -> PMOS gate
      {
        id: 'w3',
        from: { instanceId: 'sw1', pinId: 'out' },
        to: { instanceId: 'pmos1', pinId: 'gate' }
      },
      // Switch -> NMOS gate
      {
        id: 'w4',
        from: { instanceId: 'sw1', pinId: 'out' },
        to: { instanceId: 'nmos1', pinId: 'gate' }
      },
      // PMOS drain -> NMOS drain
      {
        id: 'w5',
        from: { instanceId: 'pmos1', pinId: 'drain' },
        to: { instanceId: 'nmos1', pinId: 'drain' }
      },
      // Output node (drain) -> LED in
      {
        id: 'w6',
        from: { instanceId: 'pmos1', pinId: 'drain' },
        to: { instanceId: 'led1', pinId: 'in' }
      }
    );

    // 1. With switch OFF ('0'), LED must be ON ('1')
    circuit.instances.find((i) => i.id === 'sw1')!.state = { value: '0' };
    let compiled = compileCircuit(circuit);
    let evalRes = compiled.evaluate();
    expect(evalRes.getPinValue('led1', 'in')).toBe('1');
    expect(evalRes.getWireValue('w6')).toBe('1');

    // 2. With switch ON ('1'), LED must be OFF ('0')
    circuit.instances.find((i) => i.id === 'sw1')!.state = { value: '1' };
    compiled = compileCircuit(circuit);
    evalRes = compiled.evaluate();
    expect(evalRes.getPinValue('led1', 'in')).toBe('0');
    expect(evalRes.getWireValue('w6')).toBe('0');
  });
});

describe('Marco M3: User Components, Hierarchical Flattening & Truth Table', () => {
  it('detects and prevents circular / self-referential component inclusions', async () => {
    const { flattenCircuit } = await import('../src/engine');
    const { createEmptyCircuit } = await import('../src/storage');

    const circuitA = createEmptyCircuit('Component A');
    circuitA.instances.push({ id: 'b1', type: 'comp:compB', x: 0, y: 0, rotation: 0 });

    const circuitB = createEmptyCircuit('Component B');
    circuitB.instances.push({ id: 'a1', type: 'comp:compA', x: 0, y: 0, rotation: 0 });

    const lib = new Map<string, UserComponent>();
    lib.set('compA', {
      schemaVersion: 1,
      id: 'compA',
      name: 'Component A',
      category: 'Test',
      symbolShape: 'chip',
      pins: [],
      circuit: circuitA
    });
    lib.set('compB', {
      schemaVersion: 1,
      id: 'compB',
      name: 'Component B',
      category: 'Test',
      symbolShape: 'chip',
      pins: [],
      circuit: circuitB
    });

    expect(() => flattenCircuit(circuitA, lib)).toThrow(/Circular reference detected/);
  });

  it('generates a verified truth table for an inverter component', async () => {
    const { generateTruthTable } = await import('../src/engine');
    const { createEmptyCircuit } = await import('../src/storage');

    const invCircuit = createEmptyCircuit('Inverter');
    invCircuit.instances.push(
      { id: 'vcc', type: 'prim:vcc', x: 100, y: 50, rotation: 0 },
      { id: 'gnd', type: 'prim:gnd', x: 100, y: 350, rotation: 0 },
      { id: 'in_sw', type: 'prim:switch', x: 20, y: 200, rotation: 0, label: 'A' },
      { id: 'pmos', type: 'prim:pmos', x: 100, y: 150, rotation: 0 },
      { id: 'nmos', type: 'prim:nmos', x: 100, y: 250, rotation: 0 },
      { id: 'out_led', type: 'prim:led', x: 250, y: 200, rotation: 0, label: 'Y' }
    );
    invCircuit.wires.push(
      {
        id: 'w1',
        from: { instanceId: 'vcc', pinId: 'out' },
        to: { instanceId: 'pmos', pinId: 'source' }
      },
      {
        id: 'w2',
        from: { instanceId: 'gnd', pinId: 'out' },
        to: { instanceId: 'nmos', pinId: 'source' }
      },
      {
        id: 'w3',
        from: { instanceId: 'in_sw', pinId: 'out' },
        to: { instanceId: 'pmos', pinId: 'gate' }
      },
      {
        id: 'w4',
        from: { instanceId: 'in_sw', pinId: 'out' },
        to: { instanceId: 'nmos', pinId: 'gate' }
      },
      {
        id: 'w5',
        from: { instanceId: 'pmos', pinId: 'drain' },
        to: { instanceId: 'nmos', pinId: 'drain' }
      },
      {
        id: 'w6',
        from: { instanceId: 'pmos', pinId: 'drain' },
        to: { instanceId: 'out_led', pinId: 'in' }
      }
    );

    const comp: UserComponent = {
      schemaVersion: 1,
      id: 'inv_comp',
      name: 'NOT',
      category: 'Logic Gates',
      symbolShape: 'ansi-not',
      pins: [
        { id: 'A', name: 'A', direction: 'in', edgeIndex: 0 },
        { id: 'Y', name: 'Y', direction: 'out', edgeIndex: 0 }
      ],
      circuit: invCircuit
    };

    const tt = generateTruthTable(comp);
    expect(tt.inputNames).toEqual(['A']);
    expect(tt.outputNames).toEqual(['Y']);
    expect(tt.rows).toHaveLength(2);
    // When input A=0 -> Y=1
    expect(tt.rows[0]?.inputs['A']).toBe('0');
    expect(tt.rows[0]?.outputs['Y']).toBe('1');
    // When input A=1 -> Y=0
    expect(tt.rows[1]?.inputs['A']).toBe('1');
    expect(tt.rows[1]?.outputs['Y']).toBe('0');
    expect(tt.isFullyResolved).toBe(true);
  });
});
