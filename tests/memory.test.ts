import { describe, it, expect } from 'vitest';
import { compileCircuit } from '../src/engine/compiler';
import type { CircuitData } from '../src/model';

/**
 * Helper to build a CMOS NAND gate between inA, inB and out
 */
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
    { id: p1Id, type: 'prim:pmos', x: x - 20, y: y - 40, rotation: 0 },
    { id: p2Id, type: 'prim:pmos', x: x + 20, y: y - 40, rotation: 0 },
    { id: n1Id, type: 'prim:nmos', x, y: y + 20, rotation: 0 },
    { id: n2Id, type: 'prim:nmos', x, y: y + 70, rotation: 0 }
  );

  wires.push(
    // PMOS sources to VCC
    {
      id: `${prefix}_w_vcc1`,
      from: { instanceId: vccId, pinId: 'out' },
      to: { instanceId: p1Id, pinId: 'source' }
    },
    {
      id: `${prefix}_w_vcc2`,
      from: { instanceId: vccId, pinId: 'out' },
      to: { instanceId: p2Id, pinId: 'source' }
    },
    // PMOS drains to output
    {
      id: `${prefix}_w_p1_p2`,
      from: { instanceId: p1Id, pinId: 'drain' },
      to: { instanceId: p2Id, pinId: 'drain' }
    },
    {
      id: `${prefix}_w_p_n1`,
      from: { instanceId: p1Id, pinId: 'drain' },
      to: { instanceId: n1Id, pinId: 'source' }
    },
    // NMOS series: n1 drain to n2 source
    {
      id: `${prefix}_w_n1_n2`,
      from: { instanceId: n1Id, pinId: 'drain' },
      to: { instanceId: n2Id, pinId: 'source' }
    },
    // n2 drain to GND
    {
      id: `${prefix}_w_n2_gnd`,
      from: { instanceId: n2Id, pinId: 'drain' },
      to: { instanceId: gndId, pinId: 'out' }
    },
    // Inputs
    { id: `${prefix}_w_inA_p`, from: inA, to: { instanceId: p1Id, pinId: 'gate' } },
    { id: `${prefix}_w_inA_n`, from: inA, to: { instanceId: n1Id, pinId: 'gate' } },
    { id: `${prefix}_w_inB_p`, from: inB, to: { instanceId: p2Id, pinId: 'gate' } },
    { id: `${prefix}_w_inB_n`, from: inB, to: { instanceId: n2Id, pinId: 'gate' } }
  );

  return { instanceId: p1Id, pinId: 'drain' };
}

/**
 * Helper to build a CMOS Inverter
 */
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
    { id: pId, type: 'prim:pmos', x, y: y - 30, rotation: 0 },
    { id: nId, type: 'prim:nmos', x, y: y + 30, rotation: 0 }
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

describe('Marco M5: Memory Circuits Simulation & Truth Table Verification', () => {
  it('builds and validates a CMOS Gated D-Latch (transparency when E=1, latching when E=0)', () => {
    const instances: CircuitData['instances'] = [
      { id: 'vcc', type: 'prim:vcc', x: 200, y: 50, rotation: 0 },
      { id: 'gnd', type: 'prim:gnd', x: 200, y: 500, rotation: 0 },
      {
        id: 'sw_d',
        type: 'prim:switch',
        x: 50,
        y: 150,
        rotation: 0,
        state: { value: '0' },
        label: 'D'
      },
      {
        id: 'sw_e',
        type: 'prim:switch',
        x: 50,
        y: 250,
        rotation: 0,
        state: { value: '1' },
        label: 'E'
      },
      { id: 'led_q', type: 'prim:led', x: 600, y: 200, rotation: 0, label: 'Q' },
      { id: 'led_qn', type: 'prim:led', x: 600, y: 350, rotation: 0, label: 'Q̄' }
    ];
    const wires: CircuitData['wires'] = [];

    // Inverter for D -> D_bar
    const dBar = addCmosNot(instances, wires, 'inv_d', 120, 150, 'vcc', 'gnd', {
      instanceId: 'sw_d',
      pinId: 'out'
    });

    // NAND1: NAND(D, E) -> S_bar
    const sBar = addCmosNand(
      instances,
      wires,
      'nand1',
      250,
      150,
      'vcc',
      'gnd',
      { instanceId: 'sw_d', pinId: 'out' },
      { instanceId: 'sw_e', pinId: 'out' }
    );

    // NAND2: NAND(D_bar, E) -> R_bar
    const rBar = addCmosNand(instances, wires, 'nand2', 250, 350, 'vcc', 'gnd', dBar, {
      instanceId: 'sw_e',
      pinId: 'out'
    });

    // Cross-coupled NAND latch:
    // NAND3: inputs (sBar, Q_bar) -> Q
    // NAND4: inputs (rBar, Q) -> Q_bar
    const pQ = { instanceId: 'nand3_p1', pinId: 'drain' };
    const pQn = { instanceId: 'nand4_p1', pinId: 'drain' };

    addCmosNand(instances, wires, 'nand3', 420, 180, 'vcc', 'gnd', sBar, pQn);
    addCmosNand(instances, wires, 'nand4', 420, 320, 'vcc', 'gnd', pQ, rBar);

    // Outputs
    wires.push(
      { id: 'w_out_q', from: pQ, to: { instanceId: 'led_q', pinId: 'in' } },
      { id: 'w_out_qn', from: pQn, to: { instanceId: 'led_qn', pinId: 'in' } }
    );

    const circuit: CircuitData = {
      schemaVersion: 1,
      id: 'circ_d_latch_test',
      name: 'D Latch Test',
      instances,
      wires
    };

    // Phase 1: Transparent Mode with E=1, D=1 -> Q must be 1
    circuit.instances.find((i) => i.id === 'sw_e')!.state = { value: '1' };
    circuit.instances.find((i) => i.id === 'sw_d')!.state = { value: '1' };
    let compiled = compileCircuit(circuit);
    let evalRes = compiled.evaluate();
    expect(evalRes.getPinValue('led_q', 'in')).toBe('1');
    expect(evalRes.getPinValue('led_qn', 'in')).toBe('0');

    // Phase 2: Transparent Mode with E=1, D=0 -> Q must follow D and become 0
    circuit.instances.find((i) => i.id === 'sw_d')!.state = { value: '0' };
    compiled = compileCircuit(circuit);
    evalRes = compiled.evaluate();
    expect(evalRes.getPinValue('led_q', 'in')).toBe('0');
    expect(evalRes.getPinValue('led_qn', 'in')).toBe('1');

    // Phase 3: Set D=1 while E=1 -> Q becomes 1
    circuit.instances.find((i) => i.id === 'sw_d')!.state = { value: '1' };
    compiled = compileCircuit(circuit);
    evalRes = compiled.evaluate();
    expect(evalRes.getPinValue('led_q', 'in')).toBe('1');

    // Phase 4: LATCH STATE: Set E=0 -> Latch freezes state Q=1
    circuit.instances.find((i) => i.id === 'sw_e')!.state = { value: '0' };
    compiled = compileCircuit(circuit, evalRes.result.netValues);
    evalRes = compiled.evaluate();
    expect(evalRes.getPinValue('led_q', 'in')).toBe('1');

    // Phase 5: Toggle D back to 0 while E=0 -> Q MUST STILL BE 1 (Held in memory!)
    circuit.instances.find((i) => i.id === 'sw_d')!.state = { value: '0' };
    compiled = compileCircuit(circuit, evalRes.result.netValues);
    evalRes = compiled.evaluate();
    expect(evalRes.getPinValue('led_q', 'in')).toBe('1');
    expect(evalRes.getPinValue('led_qn', 'in')).toBe('0');
  });

  it('builds and validates an Edge-Triggered Master-Slave D Flip-Flop (captures strictly on rising edge)', () => {
    const instances: CircuitData['instances'] = [
      { id: 'vcc', type: 'prim:vcc', x: 200, y: 50, rotation: 0 },
      { id: 'gnd', type: 'prim:gnd', x: 200, y: 500, rotation: 0 },
      {
        id: 'sw_d',
        type: 'prim:switch',
        x: 50,
        y: 150,
        rotation: 0,
        state: { value: '0' },
        label: 'D'
      },
      {
        id: 'sw_clk',
        type: 'prim:switch',
        x: 50,
        y: 300,
        rotation: 0,
        state: { value: '0' },
        label: 'CLK'
      },
      { id: 'led_q', type: 'prim:led', x: 800, y: 200, rotation: 0, label: 'Q' }
    ];
    const wires: CircuitData['wires'] = [];

    // Inverter for CLK -> CLK_BAR
    const clkBar = addCmosNot(instances, wires, 'inv_clk', 120, 300, 'vcc', 'gnd', {
      instanceId: 'sw_clk',
      pinId: 'out'
    });

    // MASTER LATCH (enabled by clkBar)
    const dBar = addCmosNot(instances, wires, 'inv_m_d', 120, 150, 'vcc', 'gnd', {
      instanceId: 'sw_d',
      pinId: 'out'
    });
    const mSBar = addCmosNand(
      instances,
      wires,
      'm_nand1',
      220,
      150,
      'vcc',
      'gnd',
      { instanceId: 'sw_d', pinId: 'out' },
      clkBar
    );
    const mRBar = addCmosNand(instances, wires, 'm_nand2', 220, 250, 'vcc', 'gnd', dBar, clkBar);
    const mQ = { instanceId: 'm_nand3_p1', pinId: 'drain' };
    const mQn = { instanceId: 'm_nand4_p1', pinId: 'drain' };
    addCmosNand(instances, wires, 'm_nand3', 340, 180, 'vcc', 'gnd', mSBar, mQn);
    addCmosNand(instances, wires, 'm_nand4', 340, 280, 'vcc', 'gnd', mQ, mRBar);

    // SLAVE LATCH (enabled by sw_clk)
    const clkSignal = { instanceId: 'sw_clk', pinId: 'out' };
    const sSBar = addCmosNand(instances, wires, 's_nand1', 480, 150, 'vcc', 'gnd', mQ, clkSignal);
    const sRBar = addCmosNand(instances, wires, 's_nand2', 480, 250, 'vcc', 'gnd', mQn, clkSignal);
    const sQ = { instanceId: 's_nand3_p1', pinId: 'drain' };
    const sQn = { instanceId: 's_nand4_p1', pinId: 'drain' };
    addCmosNand(instances, wires, 's_nand3', 600, 180, 'vcc', 'gnd', sSBar, sQn);
    addCmosNand(instances, wires, 's_nand4', 600, 280, 'vcc', 'gnd', sQ, sRBar);

    // Connect to output LED
    wires.push({ id: 'w_ff_out_q', from: sQ, to: { instanceId: 'led_q', pinId: 'in' } });

    const circuit: CircuitData = {
      schemaVersion: 1,
      id: 'circ_dff_test',
      name: 'DFF Test',
      instances,
      wires
    };

    // 1. Initial State: CLK = 0, D = 0.
    circuit.instances.find((i) => i.id === 'sw_clk')!.state = { value: '0' };
    circuit.instances.find((i) => i.id === 'sw_d')!.state = { value: '0' };
    let compiled = compileCircuit(circuit);
    let evalRes = compiled.evaluate();

    // Pulse CLK up and down to establish known initial Q=0
    circuit.instances.find((i) => i.id === 'sw_clk')!.state = { value: '1' };
    compiled = compileCircuit(circuit, evalRes.result.netValues);
    evalRes = compiled.evaluate();
    circuit.instances.find((i) => i.id === 'sw_clk')!.state = { value: '0' };
    compiled = compileCircuit(circuit, evalRes.result.netValues);
    evalRes = compiled.evaluate();
    expect(evalRes.getPinValue('led_q', 'in')).toBe('0');

    // 2. Set D = 1 while CLK = 0.
    // Master samples D=1, but Slave must NOT update yet (Q remains 0)!
    circuit.instances.find((i) => i.id === 'sw_d')!.state = { value: '1' };
    compiled = compileCircuit(circuit, evalRes.result.netValues);
    evalRes = compiled.evaluate();
    expect(evalRes.getPinValue('led_q', 'in')).toBe('0');

    // 3. RISING EDGE: CLK transitions 0 -> 1.
    // NOW, and ONLY now, Q must capture D and become 1!
    circuit.instances.find((i) => i.id === 'sw_clk')!.state = { value: '1' };
    compiled = compileCircuit(circuit, evalRes.result.netValues);
    evalRes = compiled.evaluate();
    expect(evalRes.getPinValue('led_q', 'in')).toBe('1');

    // 4. While CLK = 1, change D back to 0.
    // Master is latched, so Q MUST REMAIN 1!
    circuit.instances.find((i) => i.id === 'sw_d')!.state = { value: '0' };
    compiled = compileCircuit(circuit, evalRes.result.netValues);
    evalRes = compiled.evaluate();
    expect(evalRes.getPinValue('led_q', 'in')).toBe('1');

    // 5. FALLING EDGE: CLK transitions 1 -> 0.
    // Slave latches Q=1, Master now samples D=0. Q MUST STILL BE 1!
    circuit.instances.find((i) => i.id === 'sw_clk')!.state = { value: '0' };
    compiled = compileCircuit(circuit, evalRes.result.netValues);
    evalRes = compiled.evaluate();
    expect(evalRes.getPinValue('led_q', 'in')).toBe('1');

    // 6. NEXT RISING EDGE: CLK transitions 0 -> 1.
    // Now D=0 is captured and Q transitions to 0!
    circuit.instances.find((i) => i.id === 'sw_clk')!.state = { value: '1' };
    compiled = compileCircuit(circuit, evalRes.result.netValues);
    evalRes = compiled.evaluate();
    expect(evalRes.getPinValue('led_q', 'in')).toBe('0');
  });

  it('builds and validates a 1-Bit Register with Load Enable (preserves data when Load=0 across clocks)', () => {
    // 2-to-1 MUX for Load Enable:
    // If Load = 1: D_in = Data
    // If Load = 0: D_in = Q (recirculation loop)
    const instances: CircuitData['instances'] = [
      { id: 'vcc', type: 'prim:vcc', x: 200, y: 50, rotation: 0 },
      { id: 'gnd', type: 'prim:gnd', x: 200, y: 500, rotation: 0 },
      {
        id: 'sw_data',
        type: 'prim:switch',
        x: 50,
        y: 120,
        rotation: 0,
        state: { value: '0' },
        label: 'DATA'
      },
      {
        id: 'sw_load',
        type: 'prim:switch',
        x: 50,
        y: 220,
        rotation: 0,
        state: { value: '1' },
        label: 'LOAD'
      },
      {
        id: 'sw_clk',
        type: 'prim:switch',
        x: 50,
        y: 320,
        rotation: 0,
        state: { value: '0' },
        label: 'CLK'
      },
      { id: 'led_q', type: 'prim:led', x: 900, y: 200, rotation: 0, label: 'Q' }
    ];
    const wires: CircuitData['wires'] = [];

    // MUX:
    // NOT(Load)
    const notLoad = addCmosNot(instances, wires, 'inv_load', 120, 220, 'vcc', 'gnd', {
      instanceId: 'sw_load',
      pinId: 'out'
    });
    // Path 1: Load AND Data -> NAND(Load, Data) into NAND
    const sQ = { instanceId: 's_nand3_p1', pinId: 'drain' };
    const nandData = addCmosNand(
      instances,
      wires,
      'mux_nand1',
      200,
      120,
      'vcc',
      'gnd',
      { instanceId: 'sw_data', pinId: 'out' },
      { instanceId: 'sw_load', pinId: 'out' }
    );
    // Path 2: NOT(Load) AND Q -> NAND(notLoad, Q)
    const nandFeedback = addCmosNand(
      instances,
      wires,
      'mux_nand2',
      200,
      240,
      'vcc',
      'gnd',
      sQ,
      notLoad
    );
    // Combine paths with NAND: NAND(nandData, nandFeedback) = (Load AND Data) OR (!Load AND Q)
    const nextD = addCmosNand(
      instances,
      wires,
      'mux_nand3',
      320,
      180,
      'vcc',
      'gnd',
      nandData,
      nandFeedback
    );

    // D Flip-Flop:
    // CLK Inverter
    const clkBar = addCmosNot(instances, wires, 'inv_clk', 320, 320, 'vcc', 'gnd', {
      instanceId: 'sw_clk',
      pinId: 'out'
    });

    // Master Latch
    const nextDBar = addCmosNot(instances, wires, 'inv_d', 420, 120, 'vcc', 'gnd', nextD);
    const mSBar = addCmosNand(instances, wires, 'm_nand1', 480, 120, 'vcc', 'gnd', nextD, clkBar);
    const mRBar = addCmosNand(
      instances,
      wires,
      'm_nand2',
      480,
      220,
      'vcc',
      'gnd',
      nextDBar,
      clkBar
    );
    const mQ = { instanceId: 'm_nand3_p1', pinId: 'drain' };
    const mQn = { instanceId: 'm_nand4_p1', pinId: 'drain' };
    addCmosNand(instances, wires, 'm_nand3', 580, 150, 'vcc', 'gnd', mSBar, mQn);
    addCmosNand(instances, wires, 'm_nand4', 580, 250, 'vcc', 'gnd', mQ, mRBar);

    // Slave Latch
    const clkSignal = { instanceId: 'sw_clk', pinId: 'out' };
    const sSBar = addCmosNand(instances, wires, 's_nand1', 680, 150, 'vcc', 'gnd', mQ, clkSignal);
    const sRBar = addCmosNand(instances, wires, 's_nand2', 680, 250, 'vcc', 'gnd', mQn, clkSignal);
    const sQn = { instanceId: 's_nand4_p1', pinId: 'drain' };
    addCmosNand(instances, wires, 's_nand3', 780, 150, 'vcc', 'gnd', sSBar, sQn);
    addCmosNand(instances, wires, 's_nand4', 780, 250, 'vcc', 'gnd', sQ, sRBar);

    wires.push({ id: 'w_reg_out', from: sQ, to: { instanceId: 'led_q', pinId: 'in' } });

    const circuit: CircuitData = {
      schemaVersion: 1,
      id: 'circ_reg_test',
      name: 'Register Test',
      instances,
      wires
    };

    // 1. Initial cycle: Load Data=1 with Load=1 on clock pulse
    circuit.instances.find((i) => i.id === 'sw_data')!.state = { value: '1' };
    circuit.instances.find((i) => i.id === 'sw_load')!.state = { value: '1' };
    circuit.instances.find((i) => i.id === 'sw_clk')!.state = { value: '0' };
    let compiled = compileCircuit(circuit);
    let evalRes = compiled.evaluate();

    // Pulse clock: 0 -> 1 -> 0
    circuit.instances.find((i) => i.id === 'sw_clk')!.state = { value: '1' };
    compiled = compileCircuit(circuit, evalRes.result.netValues);
    evalRes = compiled.evaluate();
    circuit.instances.find((i) => i.id === 'sw_clk')!.state = { value: '0' };
    compiled = compileCircuit(circuit, evalRes.result.netValues);
    evalRes = compiled.evaluate();
    expect(evalRes.getPinValue('led_q', 'in')).toBe('1'); // Register stored 1!

    // 2. DISABLE LOAD (Load = 0) and change DATA to 0!
    circuit.instances.find((i) => i.id === 'sw_load')!.state = { value: '0' };
    circuit.instances.find((i) => i.id === 'sw_data')!.state = { value: '0' };
    compiled = compileCircuit(circuit, evalRes.result.netValues);
    evalRes = compiled.evaluate();

    // Pulse clock multiple times with Data=0 while Load=0:
    for (let c = 0; c < 3; c++) {
      circuit.instances.find((i) => i.id === 'sw_clk')!.state = { value: '1' };
      compiled = compileCircuit(circuit, evalRes.result.netValues);
      evalRes = compiled.evaluate();
      circuit.instances.find((i) => i.id === 'sw_clk')!.state = { value: '0' };
      compiled = compileCircuit(circuit, evalRes.result.netValues);
      evalRes = compiled.evaluate();
      // Register MUST KEEP 1 through the recirculation feedback loop!
      expect(evalRes.getPinValue('led_q', 'in')).toBe('1');
    }

    // 3. RE-ENABLE LOAD (Load = 1) with Data = 0:
    circuit.instances.find((i) => i.id === 'sw_load')!.state = { value: '1' };
    compiled = compileCircuit(circuit, evalRes.result.netValues);
    evalRes = compiled.evaluate();

    // Pulse clock: 0 -> 1
    circuit.instances.find((i) => i.id === 'sw_clk')!.state = { value: '1' };
    compiled = compileCircuit(circuit, evalRes.result.netValues);
    evalRes = compiled.evaluate();
    expect(evalRes.getPinValue('led_q', 'in')).toBe('0'); // Now 0 is loaded!
  });
});
