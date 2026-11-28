import { describe, it, expect } from 'vitest';
import { compileCircuit } from '../src/engine/compiler';
import type { CircuitData } from '../src/model';

function addCmosNand(
  instances: CircuitData['instances'],
  wires: CircuitData['wires'],
  prefix: string,
  x: number,
  y: number,
  vccId: string,
  gndId: string,
  inA: { instanceId: string; pinId: string },
  inB: { instanceId: string; pinId: string }
): { instanceId: string; pinId: string } {
  const p1Id = `${prefix}_p1`;
  const p2Id = `${prefix}_p2`;
  const n1Id = `${prefix}_n1`;
  const n2Id = `${prefix}_n2`;

  instances.push(
    { id: p1Id, type: 'prim:pmos', x: x - 15, y: y - 25, rotation: 0 },
    { id: p2Id, type: 'prim:pmos', x: x + 15, y: y - 25, rotation: 0 },
    { id: n1Id, type: 'prim:nmos', x, y: y + 15, rotation: 0 },
    { id: n2Id, type: 'prim:nmos', x, y: y + 45, rotation: 0 }
  );

  wires.push(
    {
      id: `${prefix}_w_v1`,
      from: { instanceId: vccId, pinId: 'out' },
      to: { instanceId: p1Id, pinId: 'source' }
    },
    {
      id: `${prefix}_w_v2`,
      from: { instanceId: vccId, pinId: 'out' },
      to: { instanceId: p2Id, pinId: 'source' }
    },
    {
      id: `${prefix}_w_pp`,
      from: { instanceId: p1Id, pinId: 'drain' },
      to: { instanceId: p2Id, pinId: 'drain' }
    },
    {
      id: `${prefix}_w_pn`,
      from: { instanceId: p1Id, pinId: 'drain' },
      to: { instanceId: n1Id, pinId: 'source' }
    },
    {
      id: `${prefix}_w_nn`,
      from: { instanceId: n1Id, pinId: 'drain' },
      to: { instanceId: n2Id, pinId: 'source' }
    },
    {
      id: `${prefix}_w_ng`,
      from: { instanceId: n2Id, pinId: 'drain' },
      to: { instanceId: gndId, pinId: 'out' }
    },
    { id: `${prefix}_w_a_p`, from: inA, to: { instanceId: p1Id, pinId: 'gate' } },
    { id: `${prefix}_w_a_n`, from: inA, to: { instanceId: n1Id, pinId: 'gate' } },
    { id: `${prefix}_w_b_p`, from: inB, to: { instanceId: p2Id, pinId: 'gate' } },
    { id: `${prefix}_w_b_n`, from: inB, to: { instanceId: n2Id, pinId: 'gate' } }
  );

  return { instanceId: p1Id, pinId: 'drain' };
}

function addCmosNor(
  instances: CircuitData['instances'],
  wires: CircuitData['wires'],
  prefix: string,
  x: number,
  y: number,
  vccId: string,
  gndId: string,
  inA: { instanceId: string; pinId: string },
  inB: { instanceId: string; pinId: string }
): { instanceId: string; pinId: string } {
  const p1Id = `${prefix}_p1`;
  const p2Id = `${prefix}_p2`;
  const n1Id = `${prefix}_n1`;
  const n2Id = `${prefix}_n2`;

  instances.push(
    { id: p1Id, type: 'prim:pmos', x, y: y - 35, rotation: 0 },
    { id: p2Id, type: 'prim:pmos', x, y: y - 10, rotation: 0 },
    { id: n1Id, type: 'prim:nmos', x: x - 15, y: y + 25, rotation: 0 },
    { id: n2Id, type: 'prim:nmos', x: x + 15, y: y + 25, rotation: 0 }
  );

  wires.push(
    {
      id: `${prefix}_w_vcc`,
      from: { instanceId: vccId, pinId: 'out' },
      to: { instanceId: p1Id, pinId: 'source' }
    },
    {
      id: `${prefix}_w_pp`,
      from: { instanceId: p1Id, pinId: 'drain' },
      to: { instanceId: p2Id, pinId: 'source' }
    },
    {
      id: `${prefix}_w_pn1`,
      from: { instanceId: p2Id, pinId: 'drain' },
      to: { instanceId: n1Id, pinId: 'source' }
    },
    {
      id: `${prefix}_w_pn2`,
      from: { instanceId: p2Id, pinId: 'drain' },
      to: { instanceId: n2Id, pinId: 'source' }
    },
    {
      id: `${prefix}_w_n1g`,
      from: { instanceId: n1Id, pinId: 'drain' },
      to: { instanceId: gndId, pinId: 'out' }
    },
    {
      id: `${prefix}_w_n2g`,
      from: { instanceId: n2Id, pinId: 'drain' },
      to: { instanceId: gndId, pinId: 'out' }
    },
    { id: `${prefix}_w_a_p`, from: inA, to: { instanceId: p1Id, pinId: 'gate' } },
    { id: `${prefix}_w_a_n`, from: inA, to: { instanceId: n1Id, pinId: 'gate' } },
    { id: `${prefix}_w_b_p`, from: inB, to: { instanceId: p2Id, pinId: 'gate' } },
    { id: `${prefix}_w_b_n`, from: inB, to: { instanceId: n2Id, pinId: 'gate' } }
  );

  return { instanceId: p2Id, pinId: 'drain' };
}

function addCmosXor(
  instances: CircuitData['instances'],
  wires: CircuitData['wires'],
  prefix: string,
  x: number,
  y: number,
  vccId: string,
  gndId: string,
  inA: { instanceId: string; pinId: string },
  inB: { instanceId: string; pinId: string }
): { instanceId: string; pinId: string } {
  // 4-NAND XOR implementation
  const n1 = addCmosNand(instances, wires, `${prefix}_n1`, x - 30, y, vccId, gndId, inA, inB);
  const n2 = addCmosNand(instances, wires, `${prefix}_n2`, x + 30, y - 25, vccId, gndId, inA, n1);
  const n3 = addCmosNand(instances, wires, `${prefix}_n3`, x + 30, y + 25, vccId, gndId, inB, n1);
  return addCmosNand(instances, wires, `${prefix}_n4`, x + 90, y, vccId, gndId, n2, n3);
}

function addCmosNot(
  instances: CircuitData['instances'],
  wires: CircuitData['wires'],
  prefix: string,
  x: number,
  y: number,
  vccId: string,
  gndId: string,
  inSignal: { instanceId: string; pinId: string }
): { instanceId: string; pinId: string } {
  const pId = `${prefix}_p`;
  const nId = `${prefix}_n`;

  instances.push(
    { id: pId, type: 'prim:pmos', x, y: y - 20, rotation: 0 },
    { id: nId, type: 'prim:nmos', x, y: y + 20, rotation: 0 }
  );

  wires.push(
    {
      id: `${prefix}_w_vcc`,
      from: { instanceId: vccId, pinId: 'out' },
      to: { instanceId: pId, pinId: 'source' }
    },
    {
      id: `${prefix}_w_gnd`,
      from: { instanceId: gndId, pinId: 'out' },
      to: { instanceId: nId, pinId: 'drain' }
    },
    {
      id: `${prefix}_w_out`,
      from: { instanceId: pId, pinId: 'drain' },
      to: { instanceId: nId, pinId: 'source' }
    },
    { id: `${prefix}_w_in_p`, from: inSignal, to: { instanceId: pId, pinId: 'gate' } },
    { id: `${prefix}_w_in_n`, from: inSignal, to: { instanceId: nId, pinId: 'gate' } }
  );

  return { instanceId: pId, pinId: 'drain' };
}

function addCmosMuxBit(
  instances: CircuitData['instances'],
  wires: CircuitData['wires'],
  prefix: string,
  x: number,
  y: number,
  vccId: string,
  gndId: string,
  inA: { instanceId: string; pinId: string },
  inB: { instanceId: string; pinId: string },
  sel: { instanceId: string; pinId: string },
  selNot: { instanceId: string; pinId: string }
): { instanceId: string; pinId: string } {
  // NAND1: inA AND selNot
  const n1 = addCmosNand(instances, wires, `${prefix}_n1`, x, y - 25, vccId, gndId, inA, selNot);
  // NAND2: inB AND sel
  const n2 = addCmosNand(instances, wires, `${prefix}_n2`, x, y + 25, vccId, gndId, inB, sel);
  // NAND3: combines n1 and n2
  return addCmosNand(instances, wires, `${prefix}_n3`, x + 70, y, vccId, gndId, n1, n2);
}

describe('Marco M6: Bus Routing, Splitters, Joiners & Multi-Bit Data Paths', () => {
  it('transfers 4 bits through a bus from Joiner to Splitter', () => {
    // 4 Switches -> Bus Joiner (4 bits) -> 4-bit Bus Wire -> Bus Splitter (4 bits) -> 4 LEDs
    const instances: CircuitData['instances'] = [
      { id: 'sw0', type: 'prim:switch', x: 50, y: 100, rotation: 0, state: { value: '1' } },
      { id: 'sw1', type: 'prim:switch', x: 50, y: 150, rotation: 0, state: { value: '0' } },
      { id: 'sw2', type: 'prim:switch', x: 50, y: 200, rotation: 0, state: { value: '1' } },
      { id: 'sw3', type: 'prim:switch', x: 50, y: 250, rotation: 0, state: { value: '0' } },

      { id: 'joiner', type: 'prim:bus_joiner', x: 150, y: 175, rotation: 0, bitWidth: 4 },
      { id: 'splitter', type: 'prim:bus_splitter', x: 350, y: 175, rotation: 0, bitWidth: 4 },

      { id: 'led0', type: 'prim:led', x: 450, y: 100, rotation: 0 },
      { id: 'led1', type: 'prim:led', x: 450, y: 150, rotation: 0 },
      { id: 'led2', type: 'prim:led', x: 450, y: 200, rotation: 0 },
      { id: 'led3', type: 'prim:led', x: 450, y: 250, rotation: 0 }
    ];

    const wires: CircuitData['wires'] = [
      // Switches to Joiner bits
      {
        id: 'w_in0',
        from: { instanceId: 'sw0', pinId: 'out' },
        to: { instanceId: 'joiner', pinId: 'bit0' }
      },
      {
        id: 'w_in1',
        from: { instanceId: 'sw1', pinId: 'out' },
        to: { instanceId: 'joiner', pinId: 'bit1' }
      },
      {
        id: 'w_in2',
        from: { instanceId: 'sw2', pinId: 'out' },
        to: { instanceId: 'joiner', pinId: 'bit2' }
      },
      {
        id: 'w_in3',
        from: { instanceId: 'sw3', pinId: 'out' },
        to: { instanceId: 'joiner', pinId: 'bit3' }
      },

      // 4-bit Bus Wire between Joiner and Splitter
      {
        id: 'w_bus_main',
        from: { instanceId: 'joiner', pinId: 'bus' },
        to: { instanceId: 'splitter', pinId: 'bus' },
        bitWidth: 4
      },

      // Splitter bits to LEDs
      {
        id: 'w_out0',
        from: { instanceId: 'splitter', pinId: 'bit0' },
        to: { instanceId: 'led0', pinId: 'in' }
      },
      {
        id: 'w_out1',
        from: { instanceId: 'splitter', pinId: 'bit1' },
        to: { instanceId: 'led1', pinId: 'in' }
      },
      {
        id: 'w_out2',
        from: { instanceId: 'splitter', pinId: 'bit2' },
        to: { instanceId: 'led2', pinId: 'in' }
      },
      {
        id: 'w_out3',
        from: { instanceId: 'splitter', pinId: 'bit3' },
        to: { instanceId: 'led3', pinId: 'in' }
      }
    ];

    const circuit: CircuitData = {
      schemaVersion: 1,
      id: 'circ_bus_test',
      name: 'Bus Test',
      instances,
      wires
    };

    const compiled = compileCircuit(circuit);
    const evalRes = compiled.evaluate();

    // Verify all 4 bits independently preserved through the single bus
    expect(evalRes.getPinValue('led0', 'in')).toBe('1');
    expect(evalRes.getPinValue('led1', 'in')).toBe('0');
    expect(evalRes.getPinValue('led2', 'in')).toBe('1');
    expect(evalRes.getPinValue('led3', 'in')).toBe('0');
  });

  it('correctly handles 8-bit bus scale and simulates fast (< 10ms)', () => {
    const instances: CircuitData['instances'] = [];
    const wires: CircuitData['wires'] = [];

    // Create 8 switches
    for (let i = 0; i < 8; i++) {
      instances.push({
        id: `sw_${i}`,
        type: 'prim:switch',
        x: 50,
        y: 50 + i * 40,
        rotation: 0,
        state: { value: i % 2 === 0 ? '1' : '0' }
      });
    }

    instances.push(
      { id: 'joiner8', type: 'prim:bus_joiner', x: 200, y: 190, rotation: 0, bitWidth: 8 },
      { id: 'splitter8', type: 'prim:bus_splitter', x: 450, y: 190, rotation: 0, bitWidth: 8 }
    );

    // Create 8 LEDs
    for (let i = 0; i < 8; i++) {
      instances.push({
        id: `led_${i}`,
        type: 'prim:led',
        x: 600,
        y: 50 + i * 40,
        rotation: 0
      });
    }

    // Connect switches to joiner
    for (let i = 0; i < 8; i++) {
      wires.push({
        id: `w_in_${i}`,
        from: { instanceId: `sw_${i}`, pinId: 'out' },
        to: { instanceId: 'joiner8', pinId: `bit${i}` }
      });
    }

    // 8-bit Bus Wire
    wires.push({
      id: 'w_bus_8',
      from: { instanceId: 'joiner8', pinId: 'bus' },
      to: { instanceId: 'splitter8', pinId: 'bus' },
      bitWidth: 8
    });

    // Connect splitter to LEDs
    for (let i = 0; i < 8; i++) {
      wires.push({
        id: `w_out_${i}`,
        from: { instanceId: 'splitter8', pinId: `bit${i}` },
        to: { instanceId: `led_${i}`, pinId: 'in' }
      });
    }

    const circuit: CircuitData = {
      schemaVersion: 1,
      id: 'circ_8bit_bus',
      name: '8-bit Bus',
      instances,
      wires
    };

    const tStart = performance.now();
    const compiled = compileCircuit(circuit);
    const evalRes = compiled.evaluate();
    const tDuration = performance.now() - tStart;

    // Performance budget check: compilation + evaluation < 10ms
    expect(tDuration).toBeLessThan(10);

    for (let i = 0; i < 8; i++) {
      expect(evalRes.getPinValue(`led_${i}`, 'in')).toBe(i % 2 === 0 ? '1' : '0');
    }
  });

  it('builds and validates a 4-bit Bus Multiplexer (selects Bus A when SEL=0, Bus B when SEL=1)', () => {
    const instances: CircuitData['instances'] = [
      { id: 'vcc', type: 'prim:vcc', x: 200, y: 50, rotation: 0 },
      { id: 'gnd', type: 'prim:gnd', x: 200, y: 550, rotation: 0 },
      {
        id: 'sw_sel',
        type: 'prim:switch',
        x: 50,
        y: 250,
        rotation: 0,
        state: { value: '0' },
        label: 'SEL'
      }
    ];
    const wires: CircuitData['wires'] = [];

    // Bus A: 4 switches joined into busA
    for (let i = 0; i < 4; i++) {
      instances.push({
        id: `sw_a${i}`,
        type: 'prim:switch',
        x: 50,
        y: 60 + i * 35,
        rotation: 0,
        state: { value: i === 0 || i === 2 ? '1' : '0' }
      });
    }
    instances.push({
      id: 'join_a',
      type: 'prim:bus_joiner',
      x: 120,
      y: 110,
      rotation: 0,
      bitWidth: 4
    });
    for (let i = 0; i < 4; i++) {
      wires.push({
        id: `w_ja_${i}`,
        from: { instanceId: `sw_a${i}`, pinId: 'out' },
        to: { instanceId: 'join_a', pinId: `bit${i}` }
      });
    }

    // Bus B: 4 switches joined into busB
    for (let i = 0; i < 4; i++) {
      instances.push({
        id: `sw_b${i}`,
        type: 'prim:switch',
        x: 50,
        y: 350 + i * 35,
        rotation: 0,
        state: { value: i === 1 || i === 3 ? '1' : '0' }
      });
    }
    instances.push({
      id: 'join_b',
      type: 'prim:bus_joiner',
      x: 120,
      y: 400,
      rotation: 0,
      bitWidth: 4
    });
    for (let i = 0; i < 4; i++) {
      wires.push({
        id: `w_jb_${i}`,
        from: { instanceId: `sw_b${i}`, pinId: 'out' },
        to: { instanceId: 'join_b', pinId: `bit${i}` }
      });
    }

    // Splitters for internal bit operations
    instances.push(
      { id: 'split_a', type: 'prim:bus_splitter', x: 200, y: 110, rotation: 0, bitWidth: 4 },
      { id: 'split_b', type: 'prim:bus_splitter', x: 200, y: 400, rotation: 0, bitWidth: 4 }
    );
    wires.push(
      {
        id: 'w_bus_a',
        from: { instanceId: 'join_a', pinId: 'bus' },
        to: { instanceId: 'split_a', pinId: 'bus' },
        bitWidth: 4
      },
      {
        id: 'w_bus_b',
        from: { instanceId: 'join_b', pinId: 'bus' },
        to: { instanceId: 'split_b', pinId: 'bus' },
        bitWidth: 4
      }
    );

    // Joiner and Splitter for Output Y
    instances.push(
      { id: 'join_y', type: 'prim:bus_joiner', x: 500, y: 250, rotation: 0, bitWidth: 4 },
      { id: 'split_y', type: 'prim:bus_splitter', x: 650, y: 250, rotation: 0, bitWidth: 4 }
    );
    wires.push({
      id: 'w_bus_y',
      from: { instanceId: 'join_y', pinId: 'bus' },
      to: { instanceId: 'split_y', pinId: 'bus' },
      bitWidth: 4
    });

    for (let i = 0; i < 4; i++) {
      instances.push({ id: `led_y${i}`, type: 'prim:led', x: 750, y: 190 + i * 40, rotation: 0 });
      wires.push({
        id: `w_led_${i}`,
        from: { instanceId: 'split_y', pinId: `bit${i}` },
        to: { instanceId: `led_y${i}`, pinId: 'in' }
      });
    }

    // Inverter for SEL
    instances.push(
      { id: 'inv_sel_p', type: 'prim:pmos', x: 150, y: 220, rotation: 0 },
      { id: 'inv_sel_n', type: 'prim:nmos', x: 150, y: 280, rotation: 0 }
    );
    wires.push(
      {
        id: 'w_is_vcc',
        from: { instanceId: 'vcc', pinId: 'out' },
        to: { instanceId: 'inv_sel_p', pinId: 'source' }
      },
      {
        id: 'w_is_gnd',
        from: { instanceId: 'gnd', pinId: 'out' },
        to: { instanceId: 'inv_sel_n', pinId: 'drain' }
      },
      {
        id: 'w_is_pn',
        from: { instanceId: 'inv_sel_p', pinId: 'drain' },
        to: { instanceId: 'inv_sel_n', pinId: 'source' }
      },
      {
        id: 'w_is_in_p',
        from: { instanceId: 'sw_sel', pinId: 'out' },
        to: { instanceId: 'inv_sel_p', pinId: 'gate' }
      },
      {
        id: 'w_is_in_n',
        from: { instanceId: 'sw_sel', pinId: 'out' },
        to: { instanceId: 'inv_sel_n', pinId: 'gate' }
      }
    );
    const selNot = { instanceId: 'inv_sel_p', pinId: 'drain' };
    const sel = { instanceId: 'sw_sel', pinId: 'out' };

    // 4 MUX bit slices using NAND
    for (let i = 0; i < 4; i++) {
      const pY = addCmosMuxBit(
        instances,
        wires,
        `mux_${i}`,
        350,
        100 + i * 90,
        'vcc',
        'gnd',
        { instanceId: 'split_a', pinId: `bit${i}` },
        { instanceId: 'split_b', pinId: `bit${i}` },
        sel,
        selNot
      );
      wires.push({
        id: `w_out_mux_${i}`,
        from: pY,
        to: { instanceId: 'join_y', pinId: `bit${i}` }
      });
    }

    const circuit: CircuitData = {
      schemaVersion: 1,
      id: 'circ_mux_4bit',
      name: '4-bit MUX',
      instances,
      wires
    };

    // Case 1: SEL = 0 -> Y = A (which is [1, 0, 1, 0])
    circuit.instances.find((i) => i.id === 'sw_sel')!.state = { value: '0' };
    let compiled = compileCircuit(circuit);
    let evalRes = compiled.evaluate();
    expect(evalRes.getPinValue('led_y0', 'in')).toBe('1');
    expect(evalRes.getPinValue('led_y1', 'in')).toBe('0');
    expect(evalRes.getPinValue('led_y2', 'in')).toBe('1');
    expect(evalRes.getPinValue('led_y3', 'in')).toBe('0');

    // Case 2: SEL = 1 -> Y = B (which is [0, 1, 0, 1])
    circuit.instances.find((i) => i.id === 'sw_sel')!.state = { value: '1' };
    compiled = compileCircuit(circuit);
    evalRes = compiled.evaluate();
    expect(evalRes.getPinValue('led_y0', 'in')).toBe('0');
    expect(evalRes.getPinValue('led_y1', 'in')).toBe('1');
    expect(evalRes.getPinValue('led_y2', 'in')).toBe('0');
    expect(evalRes.getPinValue('led_y3', 'in')).toBe('1');
  });

  it('builds and validates a 2-to-4 Line Decoder (binary number activates one line)', () => {
    const instances: CircuitData['instances'] = [
      { id: 'vcc', type: 'prim:vcc', x: 200, y: 50, rotation: 0 },
      { id: 'gnd', type: 'prim:gnd', x: 200, y: 550, rotation: 0 },
      {
        id: 'sw_a0',
        type: 'prim:switch',
        x: 50,
        y: 150,
        rotation: 0,
        state: { value: '0' },
        label: 'A0'
      },
      {
        id: 'sw_a1',
        type: 'prim:switch',
        x: 50,
        y: 300,
        rotation: 0,
        state: { value: '0' },
        label: 'A1'
      },
      { id: 'led_y0', type: 'prim:led', x: 500, y: 100, rotation: 0, label: 'Y0' },
      { id: 'led_y1', type: 'prim:led', x: 500, y: 200, rotation: 0, label: 'Y1' },
      { id: 'led_y2', type: 'prim:led', x: 500, y: 300, rotation: 0, label: 'Y2' },
      { id: 'led_y3', type: 'prim:led', x: 500, y: 400, rotation: 0, label: 'Y3' }
    ];
    const wires: CircuitData['wires'] = [];

    // Inverter for A0 -> notA0
    const notA0 = addCmosNot(instances, wires, 'inv_a0', 120, 150, 'vcc', 'gnd', {
      instanceId: 'sw_a0',
      pinId: 'out'
    });
    // Inverter for A1 -> notA1
    const notA1 = addCmosNot(instances, wires, 'inv_a1', 120, 300, 'vcc', 'gnd', {
      instanceId: 'sw_a1',
      pinId: 'out'
    });

    const a0 = { instanceId: 'sw_a0', pinId: 'out' };
    const a1 = { instanceId: 'sw_a1', pinId: 'out' };

    // Y0 = notA1 AND notA0 -> NAND(notA1, notA0) then NOT
    const nand0 = addCmosNand(instances, wires, 'dec_n0', 250, 100, 'vcc', 'gnd', notA1, notA0);
    const y0 = addCmosNot(instances, wires, 'dec_inv0', 350, 100, 'vcc', 'gnd', nand0);
    wires.push({ id: 'w_y0', from: y0, to: { instanceId: 'led_y0', pinId: 'in' } });

    // Y1 = notA1 AND a0
    const nand1 = addCmosNand(instances, wires, 'dec_n1', 250, 200, 'vcc', 'gnd', notA1, a0);
    const y1 = addCmosNot(instances, wires, 'dec_inv1', 350, 200, 'vcc', 'gnd', nand1);
    wires.push({ id: 'w_y1', from: y1, to: { instanceId: 'led_y1', pinId: 'in' } });

    // Y2 = a1 AND notA0
    const nand2 = addCmosNand(instances, wires, 'dec_n2', 250, 300, 'vcc', 'gnd', a1, notA0);
    const y2 = addCmosNot(instances, wires, 'dec_inv2', 350, 300, 'vcc', 'gnd', nand2);
    wires.push({ id: 'w_y2', from: y2, to: { instanceId: 'led_y2', pinId: 'in' } });

    // Y3 = a1 AND a0
    const nand3 = addCmosNand(instances, wires, 'dec_n3', 250, 400, 'vcc', 'gnd', a1, a0);
    const y3 = addCmosNot(instances, wires, 'dec_inv3', 350, 400, 'vcc', 'gnd', nand3);
    wires.push({ id: 'w_y3', from: y3, to: { instanceId: 'led_y3', pinId: 'in' } });

    const circuit: CircuitData = {
      schemaVersion: 1,
      id: 'circ_dec_test',
      name: 'Decoder 2:4',
      instances,
      wires
    };

    const checkDecoder = (in1: '0' | '1', in0: '0' | '1') => {
      circuit.instances.find((i) => i.id === 'sw_a1')!.state = { value: in1 };
      circuit.instances.find((i) => i.id === 'sw_a0')!.state = { value: in0 };
      const compiled = compileCircuit(circuit);
      const res = compiled.evaluate();
      return [
        res.getPinValue('led_y0', 'in'),
        res.getPinValue('led_y1', 'in'),
        res.getPinValue('led_y2', 'in'),
        res.getPinValue('led_y3', 'in')
      ];
    };

    expect(checkDecoder('0', '0')).toEqual(['1', '0', '0', '0']);
    expect(checkDecoder('0', '1')).toEqual(['0', '1', '0', '0']);
    expect(checkDecoder('1', '0')).toEqual(['0', '0', '1', '0']);
    expect(checkDecoder('1', '1')).toEqual(['0', '0', '0', '1']);
  });

  it('builds and validates a 4-bit Arithmetic Logic Unit (ALU) with Bus inputs and outputs', () => {
    // 4-bit ALU with Operations:
    // OP=00: AND, OP=01: OR, OP=10: ADD
    const instances: CircuitData['instances'] = [
      { id: 'vcc', type: 'prim:vcc', x: 200, y: 50, rotation: 0 },
      { id: 'gnd', type: 'prim:gnd', x: 200, y: 650, rotation: 0 },
      {
        id: 'sw_op0',
        type: 'prim:switch',
        x: 50,
        y: 300,
        rotation: 0,
        state: { value: '0' },
        label: 'OP0'
      },
      {
        id: 'sw_op1',
        type: 'prim:switch',
        x: 50,
        y: 350,
        rotation: 0,
        state: { value: '1' },
        label: 'OP1'
      },
      { id: 'join_a', type: 'prim:bus_joiner', x: 120, y: 150, rotation: 0, bitWidth: 4 },
      { id: 'join_b', type: 'prim:bus_joiner', x: 120, y: 450, rotation: 0, bitWidth: 4 },
      { id: 'split_a', type: 'prim:bus_splitter', x: 200, y: 150, rotation: 0, bitWidth: 4 },
      { id: 'split_b', type: 'prim:bus_splitter', x: 200, y: 450, rotation: 0, bitWidth: 4 },
      { id: 'join_y', type: 'prim:bus_joiner', x: 700, y: 250, rotation: 0, bitWidth: 4 },
      { id: 'split_y', type: 'prim:bus_splitter', x: 800, y: 250, rotation: 0, bitWidth: 4 }
    ];
    const wires: CircuitData['wires'] = [];

    // Inputs A and B
    for (let i = 0; i < 4; i++) {
      instances.push(
        {
          id: `sw_a${i}`,
          type: 'prim:switch',
          x: 50,
          y: 80 + i * 35,
          rotation: 0,
          state: { value: '0' }
        },
        {
          id: `sw_b${i}`,
          type: 'prim:switch',
          x: 50,
          y: 400 + i * 35,
          rotation: 0,
          state: { value: '0' }
        },
        { id: `led_y${i}`, type: 'prim:led', x: 900, y: 200 + i * 35, rotation: 0 }
      );
      wires.push(
        {
          id: `w_ina_${i}`,
          from: { instanceId: `sw_a${i}`, pinId: 'out' },
          to: { instanceId: 'join_a', pinId: `bit${i}` }
        },
        {
          id: `w_inb_${i}`,
          from: { instanceId: `sw_b${i}`, pinId: 'out' },
          to: { instanceId: 'join_b', pinId: `bit${i}` }
        },
        {
          id: `w_outy_${i}`,
          from: { instanceId: 'split_y', pinId: `bit${i}` },
          to: { instanceId: `led_y${i}`, pinId: 'in' }
        }
      );
    }

    // Bus connections
    wires.push(
      {
        id: 'w_bus_a',
        from: { instanceId: 'join_a', pinId: 'bus' },
        to: { instanceId: 'split_a', pinId: 'bus' },
        bitWidth: 4
      },
      {
        id: 'w_bus_b',
        from: { instanceId: 'join_b', pinId: 'bus' },
        to: { instanceId: 'split_b', pinId: 'bus' },
        bitWidth: 4
      },
      {
        id: 'w_bus_y',
        from: { instanceId: 'join_y', pinId: 'bus' },
        to: { instanceId: 'split_y', pinId: 'bus' },
        bitWidth: 4
      }
    );

    // Build 4 ALU bit slices (Adder, AND, OR, MUX)
    let cIn: { instanceId: string; pinId: string } = { instanceId: 'gnd', pinId: 'out' };
    for (let i = 0; i < 4; i++) {
      const bitA = { instanceId: 'split_a', pinId: `bit${i}` };
      const bitB = { instanceId: 'split_b', pinId: `bit${i}` };

      // Bitwise AND
      const nandAB = addCmosNand(
        instances,
        wires,
        `alu_nand_${i}`,
        320,
        100 + i * 120,
        'vcc',
        'gnd',
        bitA,
        bitB
      );
      const andRes = addCmosNot(
        instances,
        wires,
        `alu_and_${i}`,
        400,
        100 + i * 120,
        'vcc',
        'gnd',
        nandAB
      );

      // Bitwise OR: NOR(A, B) -> NOT
      const norAB = addCmosNor(
        instances,
        wires,
        `alu_nor_${i}`,
        320,
        140 + i * 120,
        'vcc',
        'gnd',
        bitA,
        bitB
      );
      const orRes = addCmosNot(
        instances,
        wires,
        `alu_or_${i}`,
        400,
        140 + i * 120,
        'vcc',
        'gnd',
        norAB
      );

      // Full Adder Sum & Carry
      // A XOR B
      const xorAB = addCmosXor(
        instances,
        wires,
        `alu_xab_${i}`,
        350,
        180 + i * 120,
        'vcc',
        'gnd',
        bitA,
        bitB
      );
      // Sum = xorAB XOR cIn
      const sumRes = addCmosXor(
        instances,
        wires,
        `alu_sum_${i}`,
        480,
        180 + i * 120,
        'vcc',
        'gnd',
        xorAB,
        cIn
      );

      // Carry Out = (A AND B) OR (cIn AND xorAB)
      const c1 = addCmosNand(
        instances,
        wires,
        `alu_c1_${i}`,
        480,
        220 + i * 120,
        'vcc',
        'gnd',
        cIn,
        xorAB
      );
      const nextCarry = addCmosNand(
        instances,
        wires,
        `alu_cout_${i}`,
        560,
        200 + i * 120,
        'vcc',
        'gnd',
        nandAB,
        c1
      );
      cIn = nextCarry;

      // Select between AND/OR (OP0) then between Logic/ADD (OP1)
      const op0Not = addCmosNot(
        instances,
        wires,
        `alu_op0not_${i}`,
        480,
        120 + i * 120,
        'vcc',
        'gnd',
        { instanceId: 'sw_op0', pinId: 'out' }
      );
      const logicMux = addCmosMuxBit(
        instances,
        wires,
        `alu_lmux_${i}`,
        550,
        120 + i * 120,
        'vcc',
        'gnd',
        andRes,
        orRes,
        { instanceId: 'sw_op0', pinId: 'out' },
        op0Not
      );

      const op1Not = addCmosNot(
        instances,
        wires,
        `alu_op1not_${i}`,
        580,
        160 + i * 120,
        'vcc',
        'gnd',
        { instanceId: 'sw_op1', pinId: 'out' }
      );
      const bitOut = addCmosMuxBit(
        instances,
        wires,
        `alu_finalmux_${i}`,
        650,
        140 + i * 120,
        'vcc',
        'gnd',
        logicMux,
        sumRes,
        { instanceId: 'sw_op1', pinId: 'out' },
        op1Not
      );

      wires.push({
        id: `w_to_joiny_${i}`,
        from: bitOut,
        to: { instanceId: 'join_y', pinId: `bit${i}` }
      });
    }

    // Carry out LED
    instances.push({
      id: 'led_cout',
      type: 'prim:led',
      x: 900,
      y: 350,
      rotation: 0,
      label: 'CARRY'
    });
    wires.push({ id: 'w_cout', from: cIn, to: { instanceId: 'led_cout', pinId: 'in' } });

    const circuit: CircuitData = {
      schemaVersion: 1,
      id: 'circ_alu_4bit',
      name: '4-bit ALU',
      instances,
      wires
    };

    // Test 1: ADD (OP=10): 3 (0011) + 5 (0101) = 8 (1000)
    circuit.instances.find((i) => i.id === 'sw_op1')!.state = { value: '1' };
    circuit.instances.find((i) => i.id === 'sw_op0')!.state = { value: '0' };
    // A = 3 -> bits: 1, 1, 0, 0
    circuit.instances.find((i) => i.id === 'sw_a0')!.state = { value: '1' };
    circuit.instances.find((i) => i.id === 'sw_a1')!.state = { value: '1' };
    circuit.instances.find((i) => i.id === 'sw_a2')!.state = { value: '0' };
    circuit.instances.find((i) => i.id === 'sw_a3')!.state = { value: '0' };
    // B = 5 -> bits: 1, 0, 1, 0
    circuit.instances.find((i) => i.id === 'sw_b0')!.state = { value: '1' };
    circuit.instances.find((i) => i.id === 'sw_b1')!.state = { value: '0' };
    circuit.instances.find((i) => i.id === 'sw_b2')!.state = { value: '1' };
    circuit.instances.find((i) => i.id === 'sw_b3')!.state = { value: '0' };

    let compiled = compileCircuit(circuit);
    let evalRes = compiled.evaluate();

    // 3 + 5 = 8 -> bit0=0, bit1=0, bit2=0, bit3=1, Cout=0
    expect(evalRes.getPinValue('led_y0', 'in')).toBe('0');
    expect(evalRes.getPinValue('led_y1', 'in')).toBe('0');
    expect(evalRes.getPinValue('led_y2', 'in')).toBe('0');
    expect(evalRes.getPinValue('led_y3', 'in')).toBe('1');
    expect(evalRes.getPinValue('led_cout', 'in')).toBe('0');

    // Test 2: AND (OP=00): 3 (0011) AND 5 (0101) = 1 (0001)
    circuit.instances.find((i) => i.id === 'sw_op1')!.state = { value: '0' };
    circuit.instances.find((i) => i.id === 'sw_op0')!.state = { value: '0' };
    compiled = compileCircuit(circuit);
    evalRes = compiled.evaluate();
    expect(evalRes.getPinValue('led_y0', 'in')).toBe('1');
    expect(evalRes.getPinValue('led_y1', 'in')).toBe('0');
    expect(evalRes.getPinValue('led_y2', 'in')).toBe('0');
    expect(evalRes.getPinValue('led_y3', 'in')).toBe('0');

    // Test 3: OR (OP=01): 3 (0011) OR 5 (0101) = 7 (0111)
    circuit.instances.find((i) => i.id === 'sw_op1')!.state = { value: '0' };
    circuit.instances.find((i) => i.id === 'sw_op0')!.state = { value: '1' };
    compiled = compileCircuit(circuit);
    evalRes = compiled.evaluate();
    expect(evalRes.getPinValue('led_y0', 'in')).toBe('1');
    expect(evalRes.getPinValue('led_y1', 'in')).toBe('1');
    expect(evalRes.getPinValue('led_y2', 'in')).toBe('1');
    expect(evalRes.getPinValue('led_y3', 'in')).toBe('0');
  });

  it('builds and validates an 8-bit ALU with 8-bit Buses (performance budget & scale check)', () => {
    // 8-bit ALU: Adds 8-bit number A and 8-bit number B
    const instances: CircuitData['instances'] = [
      { id: 'vcc', type: 'prim:vcc', x: 200, y: 50, rotation: 0 },
      { id: 'gnd', type: 'prim:gnd', x: 200, y: 800, rotation: 0 },
      { id: 'join_a8', type: 'prim:bus_joiner', x: 120, y: 200, rotation: 0, bitWidth: 8 },
      { id: 'join_b8', type: 'prim:bus_joiner', x: 120, y: 500, rotation: 0, bitWidth: 8 },
      { id: 'split_a8', type: 'prim:bus_splitter', x: 200, y: 200, rotation: 0, bitWidth: 8 },
      { id: 'split_b8', type: 'prim:bus_splitter', x: 200, y: 500, rotation: 0, bitWidth: 8 },
      { id: 'join_y8', type: 'prim:bus_joiner', x: 700, y: 350, rotation: 0, bitWidth: 8 },
      { id: 'split_y8', type: 'prim:bus_splitter', x: 800, y: 350, rotation: 0, bitWidth: 8 }
    ];
    const wires: CircuitData['wires'] = [];

    // Inputs: A = 42 (00101010), B = 15 (00001111) -> Expected Sum = 57 (00111001)
    const valA = [0, 1, 0, 1, 0, 1, 0, 0]; // 42 in binary (LSB first: 0,1,0,1,0,1,0,0)
    const valB = [1, 1, 1, 1, 0, 0, 0, 0]; // 15 in binary (LSB first: 1,1,1,1,0,0,0,0)

    for (let i = 0; i < 8; i++) {
      instances.push(
        {
          id: `sw_a8_${i}`,
          type: 'prim:switch',
          x: 50,
          y: 80 + i * 30,
          rotation: 0,
          state: { value: valA[i] ? '1' : '0' }
        },
        {
          id: `sw_b8_${i}`,
          type: 'prim:switch',
          x: 50,
          y: 380 + i * 30,
          rotation: 0,
          state: { value: valB[i] ? '1' : '0' }
        },
        { id: `led_y8_${i}`, type: 'prim:led', x: 900, y: 230 + i * 30, rotation: 0 }
      );
      wires.push(
        {
          id: `w_ina8_${i}`,
          from: { instanceId: `sw_a8_${i}`, pinId: 'out' },
          to: { instanceId: 'join_a8', pinId: `bit${i}` }
        },
        {
          id: `w_inb8_${i}`,
          from: { instanceId: `sw_b8_${i}`, pinId: 'out' },
          to: { instanceId: 'join_b8', pinId: `bit${i}` }
        },
        {
          id: `w_outy8_${i}`,
          from: { instanceId: 'split_y8', pinId: `bit${i}` },
          to: { instanceId: `led_y8_${i}`, pinId: 'in' }
        }
      );
    }

    // 8-bit Bus Wires
    wires.push(
      {
        id: 'w_bus_a8',
        from: { instanceId: 'join_a8', pinId: 'bus' },
        to: { instanceId: 'split_a8', pinId: 'bus' },
        bitWidth: 8
      },
      {
        id: 'w_bus_b8',
        from: { instanceId: 'join_b8', pinId: 'bus' },
        to: { instanceId: 'split_b8', pinId: 'bus' },
        bitWidth: 8
      },
      {
        id: 'w_bus_y8',
        from: { instanceId: 'join_y8', pinId: 'bus' },
        to: { instanceId: 'split_y8', pinId: 'bus' },
        bitWidth: 8
      }
    );

    // 8-bit ripple carry adder slices
    let cIn: { instanceId: string; pinId: string } = { instanceId: 'gnd', pinId: 'out' };
    for (let i = 0; i < 8; i++) {
      const bitA = { instanceId: 'split_a8', pinId: `bit${i}` };
      const bitB = { instanceId: 'split_b8', pinId: `bit${i}` };

      // A XOR B
      const xorAB = addCmosXor(
        instances,
        wires,
        `alu8_xab_${i}`,
        320,
        80 + i * 75,
        'vcc',
        'gnd',
        bitA,
        bitB
      );
      // Sum = xorAB XOR cIn
      const sum = addCmosXor(
        instances,
        wires,
        `alu8_sum_${i}`,
        480,
        80 + i * 75,
        'vcc',
        'gnd',
        xorAB,
        cIn
      );

      // Carry Out = (A AND B) OR (cIn AND xorAB)
      const nandAB = addCmosNand(
        instances,
        wires,
        `alu8_nab_${i}`,
        420,
        110 + i * 75,
        'vcc',
        'gnd',
        bitA,
        bitB
      );
      const c1 = addCmosNand(
        instances,
        wires,
        `alu8_c1_${i}`,
        540,
        110 + i * 75,
        'vcc',
        'gnd',
        cIn,
        xorAB
      );
      cIn = addCmosNand(
        instances,
        wires,
        `alu8_cout_${i}`,
        620,
        100 + i * 75,
        'vcc',
        'gnd',
        nandAB,
        c1
      );

      wires.push({
        id: `w_to_joiny8_${i}`,
        from: sum,
        to: { instanceId: 'join_y8', pinId: `bit${i}` }
      });
    }

    const circuit: CircuitData = {
      schemaVersion: 1,
      id: 'circ_alu_8bit',
      name: '8-bit ALU',
      instances,
      wires
    };

    const tStart = performance.now();
    const compiled = compileCircuit(circuit);
    const evalRes = compiled.evaluate();
    const duration = performance.now() - tStart;

    // Verify 42 + 15 = 57 (00111001 in binary -> LSB: 1, 0, 0, 1, 1, 1, 0, 0)
    const expected = ['1', '0', '0', '1', '1', '1', '0', '0'];
    for (let i = 0; i < 8; i++) {
      expect(evalRes.getPinValue(`led_y8_${i}`, 'in')).toBe(expected[i]);
    }

    // Verify performance budget: < 150ms to compile & evaluate hundreds of CMOS transistors on cold JIT
    expect(duration).toBeLessThan(150);
  });
});
