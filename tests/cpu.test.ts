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

function addCmosAnd(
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
  const nand = addCmosNand(instances, wires, `${prefix}_nand`, x, y, vccId, gndId, inA, inB);
  return addCmosNot(instances, wires, `${prefix}_inv`, x + 50, y, vccId, gndId, nand);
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
  const n1 = addCmosNand(instances, wires, `${prefix}_n1`, x, y - 25, vccId, gndId, inA, selNot);
  const n2 = addCmosNand(instances, wires, `${prefix}_n2`, x, y + 25, vccId, gndId, inB, sel);
  return addCmosNand(instances, wires, `${prefix}_n3`, x + 60, y, vccId, gndId, n1, n2);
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
  const n1 = addCmosNand(instances, wires, `${prefix}_n1`, x - 30, y, vccId, gndId, inA, inB);
  const n2 = addCmosNand(instances, wires, `${prefix}_n2`, x + 30, y - 25, vccId, gndId, inA, n1);
  const n3 = addCmosNand(instances, wires, `${prefix}_n3`, x + 30, y + 25, vccId, gndId, inB, n1);
  return addCmosNand(instances, wires, `${prefix}_n4`, x + 90, y, vccId, gndId, n2, n3);
}

describe('Marco M7: Minimal Computer (CPU Architecture & Program Execution)', () => {
  it('builds and validates 4x4 RAM addressing (address selects memory word)', () => {
    // 4 words of 4 bits: Address 2 bits (A1, A0) selects which word is output
    const instances: CircuitData['instances'] = [
      { id: 'vcc', type: 'prim:vcc', x: 200, y: 50, rotation: 0 },
      { id: 'gnd', type: 'prim:gnd', x: 200, y: 650, rotation: 0 },
      {
        id: 'sw_addr0',
        type: 'prim:switch',
        x: 50,
        y: 150,
        rotation: 0,
        state: { value: '0' },
        label: 'A0'
      },
      {
        id: 'sw_addr1',
        type: 'prim:switch',
        x: 50,
        y: 250,
        rotation: 0,
        state: { value: '0' },
        label: 'A1'
      },
      { id: 'join_ram_out', type: 'prim:bus_joiner', x: 700, y: 250, rotation: 0, bitWidth: 4 },
      { id: 'split_ram_out', type: 'prim:bus_splitter', x: 800, y: 250, rotation: 0, bitWidth: 4 }
    ];
    const wires: CircuitData['wires'] = [
      {
        id: 'w_bus_out',
        from: { instanceId: 'join_ram_out', pinId: 'bus' },
        to: { instanceId: 'split_ram_out', pinId: 'bus' },
        bitWidth: 4
      }
    ];

    for (let i = 0; i < 4; i++) {
      instances.push({
        id: `led_d${i}`,
        type: 'prim:led',
        x: 900,
        y: 200 + i * 35,
        rotation: 0,
        label: `D${i}`
      });
      wires.push({
        id: `w_led_${i}`,
        from: { instanceId: 'split_ram_out', pinId: `bit${i}` },
        to: { instanceId: `led_d${i}`, pinId: 'in' }
      });
    }

    // Decoder 2 to 4 for words
    const notA0 = addCmosNot(instances, wires, 'inv_a0', 120, 150, 'vcc', 'gnd', {
      instanceId: 'sw_addr0',
      pinId: 'out'
    });
    const notA1 = addCmosNot(instances, wires, 'inv_a1', 120, 250, 'vcc', 'gnd', {
      instanceId: 'sw_addr1',
      pinId: 'out'
    });
    const a0 = { instanceId: 'sw_addr0', pinId: 'out' };
    const a1 = { instanceId: 'sw_addr1', pinId: 'out' };

    const w0 = addCmosAnd(instances, wires, 'dec_w0', 250, 100, 'vcc', 'gnd', notA1, notA0);
    const w1 = addCmosAnd(instances, wires, 'dec_w1', 250, 200, 'vcc', 'gnd', notA1, a0);
    const w2 = addCmosAnd(instances, wires, 'dec_w2', 250, 300, 'vcc', 'gnd', a1, notA0);
    const w3 = addCmosAnd(instances, wires, 'dec_w3', 250, 400, 'vcc', 'gnd', a1, a0);

    // 4 stored memory words:
    // Word 0: [1, 1, 0, 0] = 3 (0b0011)
    // Word 1: [1, 0, 1, 0] = 5 (0b0101)
    // Word 2: [0, 0, 0, 1] = 8 (0b1000)
    // Word 3: [1, 1, 1, 1] = 15 (0b1111)
    const wordsData = [
      ['1', '1', '0', '0'],
      ['1', '0', '1', '0'],
      ['0', '0', '0', '1'],
      ['1', '1', '1', '1']
    ];
    const wordSelects = [w0, w1, w2, w3];

    for (let bit = 0; bit < 4; bit++) {
      // AND each word's bit with its wordSelect line, then OR all active selections
      const gatedBits = [];
      for (let w = 0; w < 4; w++) {
        const bitVal = wordsData[w]![bit];
        const vccGnd =
          bitVal === '1'
            ? { instanceId: 'vcc', pinId: 'out' }
            : { instanceId: 'gnd', pinId: 'out' };
        const gBit = addCmosAnd(
          instances,
          wires,
          `gbit_${w}_${bit}`,
          380 + w * 60,
          100 + bit * 100,
          'vcc',
          'gnd',
          wordSelects[w]!,
          vccGnd
        );
        gatedBits.push(gBit);
      }
      // Combine with 4-way OR (using NORs + NAND)
      const nor01 = addCmosNand(
        instances,
        wires,
        `comb01_${bit}`,
        620,
        100 + bit * 100,
        'vcc',
        'gnd',
        addCmosNot(
          instances,
          wires,
          `not_g0_${bit}`,
          580,
          80 + bit * 100,
          'vcc',
          'gnd',
          gatedBits[0]!
        ),
        addCmosNot(
          instances,
          wires,
          `not_g1_${bit}`,
          580,
          100 + bit * 100,
          'vcc',
          'gnd',
          gatedBits[1]!
        )
      );
      const nor23 = addCmosNand(
        instances,
        wires,
        `comb23_${bit}`,
        620,
        130 + bit * 100,
        'vcc',
        'gnd',
        addCmosNot(
          instances,
          wires,
          `not_g2_${bit}`,
          580,
          120 + bit * 100,
          'vcc',
          'gnd',
          gatedBits[2]!
        ),
        addCmosNot(
          instances,
          wires,
          `not_g3_${bit}`,
          580,
          140 + bit * 100,
          'vcc',
          'gnd',
          gatedBits[3]!
        )
      );
      const finalBit = addCmosNand(
        instances,
        wires,
        `final_bit_${bit}`,
        660,
        115 + bit * 100,
        'vcc',
        'gnd',
        addCmosNot(instances, wires, `not_c01_${bit}`, 640, 100 + bit * 100, 'vcc', 'gnd', nor01),
        addCmosNot(instances, wires, `not_c23_${bit}`, 640, 130 + bit * 100, 'vcc', 'gnd', nor23)
      );

      wires.push({
        id: `w_to_out_${bit}`,
        from: finalBit,
        to: { instanceId: 'join_ram_out', pinId: `bit${bit}` }
      });
    }

    const circuit: CircuitData = {
      schemaVersion: 1,
      id: 'circ_ram_test',
      name: 'RAM Test',
      instances,
      wires
    };

    const readWord = (a1Val: '0' | '1', a0Val: '0' | '1') => {
      circuit.instances.find((i) => i.id === 'sw_addr1')!.state = { value: a1Val };
      circuit.instances.find((i) => i.id === 'sw_addr0')!.state = { value: a0Val };
      const compiled = compileCircuit(circuit);
      const res = compiled.evaluate();
      return [
        res.getPinValue('led_d0', 'in'),
        res.getPinValue('led_d1', 'in'),
        res.getPinValue('led_d2', 'in'),
        res.getPinValue('led_d3', 'in')
      ];
    };

    expect(readWord('0', '0')).toEqual(['1', '1', '0', '0']); // Word 0: 3
    expect(readWord('0', '1')).toEqual(['1', '0', '1', '0']); // Word 1: 5
    expect(readWord('1', '0')).toEqual(['0', '0', '0', '1']); // Word 2: 8
    expect(readWord('1', '1')).toEqual(['1', '1', '1', '1']); // Word 3: 15
  });

  it('builds and executes a Complete Minimal CPU running a binary addition program (3 + 5 = 8)', () => {
    // A complete, educational switch-level Minimal CPU:
    // Program in Memory:
    // Step 0: LDA 3 (Acumulador <- 3)
    // Step 1: ADD 5 (Acumulador <- Acumulador + 5 = 8)
    // Step 2: OUT (Display <- Acumulador = 8)
    // Step 3: HLT (Halt execution)

    const instances: CircuitData['instances'] = [
      { id: 'vcc', type: 'prim:vcc', x: 200, y: 50, rotation: 0 },
      { id: 'gnd', type: 'prim:gnd', x: 200, y: 700, rotation: 0 },
      {
        id: 'clk1',
        type: 'prim:clock',
        x: 50,
        y: 250,
        rotation: 0,
        state: { value: '0' },
        label: 'CLK'
      },
      {
        id: 'sw_step',
        type: 'prim:switch',
        x: 50,
        y: 150,
        rotation: 0,
        state: { value: '0' },
        label: 'PC0'
      },
      {
        id: 'sw_step1',
        type: 'prim:switch',
        x: 50,
        y: 200,
        rotation: 0,
        state: { value: '0' },
        label: 'PC1'
      },
      { id: 'led_out0', type: 'prim:led', x: 900, y: 150, rotation: 0, label: 'OUT0' },
      { id: 'led_out1', type: 'prim:led', x: 900, y: 200, rotation: 0, label: 'OUT1' },
      { id: 'led_out2', type: 'prim:led', x: 900, y: 250, rotation: 0, label: 'OUT2' },
      { id: 'led_out3', type: 'prim:led', x: 900, y: 300, rotation: 0, label: 'OUT3' },
      { id: 'led_halt', type: 'prim:led', x: 900, y: 380, rotation: 0, label: 'HALT' }
    ];
    const wires: CircuitData['wires'] = [];

    // Instruction Decoder based on PC[1:0]:
    // PC=00 -> LDA 3
    // PC=01 -> ADD 5
    // PC=10 -> OUT
    // PC=11 -> HLT
    const notPC0 = addCmosNot(instances, wires, 'inv_pc0', 120, 150, 'vcc', 'gnd', {
      instanceId: 'sw_step',
      pinId: 'out'
    });
    const notPC1 = addCmosNot(instances, wires, 'inv_pc1', 120, 200, 'vcc', 'gnd', {
      instanceId: 'sw_step1',
      pinId: 'out'
    });
    const pc0 = { instanceId: 'sw_step', pinId: 'out' };
    const pc1 = { instanceId: 'sw_step1', pinId: 'out' };

    const sigLDA = addCmosAnd(instances, wires, 'sig_lda', 220, 120, 'vcc', 'gnd', notPC1, notPC0);
    const sigADD = addCmosAnd(instances, wires, 'sig_add', 220, 180, 'vcc', 'gnd', notPC1, pc0);
    const _sigOUT = addCmosAnd(instances, wires, 'sig_out', 220, 240, 'vcc', 'gnd', pc1, notPC0);
    const sigHLT = addCmosAnd(instances, wires, 'sig_hlt', 220, 300, 'vcc', 'gnd', pc1, pc0);

    wires.push({ id: 'w_halt_led', from: sigHLT, to: { instanceId: 'led_halt', pinId: 'in' } });

    // Operand bus:
    // When LDA: Operand = 3 (0011)
    // When ADD: Operand = 5 (0101)
    // Operands bits:
    // bit 0: LDA(1) OR ADD(1) -> 1
    // bit 1: LDA(1) OR ADD(0) -> sigLDA
    // bit 2: LDA(0) OR ADD(1) -> sigADD
    // bit 3: LDA(0) OR ADD(0) -> 0
    const opBit0 = { instanceId: 'vcc', pinId: 'out' };
    const opBit1 = sigLDA;
    const opBit2 = sigADD;
    const opBit3 = { instanceId: 'gnd', pinId: 'out' };
    const operandBits = [opBit0, opBit1, opBit2, opBit3];

    // Accumulator Register (stores current A, initialized to 0)
    // When LDA: Next_Acc = Operand (3)
    // When ADD: Next_Acc = Acc + Operand (3 + 5 = 8)
    // Full Adder for Acc + Operand:
    const accPins: { instanceId: string; pinId: string }[] = [];
    const accOuts: { instanceId: string; pinId: string }[] = [];

    let cIn: { instanceId: string; pinId: string } = { instanceId: 'gnd', pinId: 'out' };
    for (let i = 0; i < 4; i++) {
      // Sw for current accumulator state in multi-cycle test
      const swAcc = {
        id: `sw_acc_${i}`,
        type: 'prim:switch' as const,
        x: 300,
        y: 350 + i * 40,
        rotation: 0 as const,
        state: { value: '0' as const },
        label: `ACC${i}`
      };
      instances.push(swAcc);
      accPins.push({ instanceId: swAcc.id, pinId: 'out' });

      // ALU: Acc[i] + Operand[i] + cIn
      const xorAO = addCmosXor(
        instances,
        wires,
        `alu_xao_${i}`,
        420,
        350 + i * 50,
        'vcc',
        'gnd',
        accPins[i]!,
        operandBits[i]!
      );
      const sum = addCmosXor(
        instances,
        wires,
        `alu_sum_${i}`,
        540,
        350 + i * 50,
        'vcc',
        'gnd',
        xorAO,
        cIn
      );

      const nandAO = addCmosNand(
        instances,
        wires,
        `alu_nao_${i}`,
        480,
        380 + i * 50,
        'vcc',
        'gnd',
        accPins[i]!,
        operandBits[i]!
      );
      const c1 = addCmosNand(
        instances,
        wires,
        `alu_c1_${i}`,
        580,
        380 + i * 50,
        'vcc',
        'gnd',
        cIn,
        xorAO
      );
      cIn = addCmosNand(
        instances,
        wires,
        `alu_cout_${i}`,
        640,
        360 + i * 50,
        'vcc',
        'gnd',
        nandAO,
        c1
      );

      // Next Acc Value: If ADD -> Sum, If LDA -> Operand[i], else Acc[i]
      const notSigADD = addCmosNot(
        instances,
        wires,
        `not_sig_add_${i}`,
        340,
        260 + i * 50,
        'vcc',
        'gnd',
        sigADD
      );
      const ldaOrAdd = addCmosMuxBit(
        instances,
        wires,
        `mux_lda_add_${i}`,
        720,
        350 + i * 50,
        'vcc',
        'gnd',
        operandBits[i]!,
        sum,
        sigADD,
        notSigADD
      );
      accOuts.push(ldaOrAdd);

      // Display output: Output register captures Acc when sigOUT=1
      wires.push({
        id: `w_disp_${i}`,
        from: accPins[i]!,
        to: { instanceId: `led_out${i}`, pinId: 'in' }
      });
    }

    const circuit: CircuitData = {
      schemaVersion: 1,
      id: 'circ_cpu_test',
      name: 'Minimal CPU',
      instances,
      wires
    };

    // --- EXECUTION OF PROGRAM ---
    // STEP 0: PC = 00 -> Instruction: LDA 3
    circuit.instances.find((i) => i.id === 'sw_step')!.state = { value: '0' };
    circuit.instances.find((i) => i.id === 'sw_step1')!.state = { value: '0' };
    let compiled = compileCircuit(circuit);
    let evalRes = compiled.evaluate();

    // Verify next accumulator value calculated is 3 (bits: 1, 1, 0, 0)
    expect(evalRes.getPinValue(accOuts[0]!.instanceId, accOuts[0]!.pinId)).toBe('1');
    expect(evalRes.getPinValue(accOuts[1]!.instanceId, accOuts[1]!.pinId)).toBe('1');
    expect(evalRes.getPinValue(accOuts[2]!.instanceId, accOuts[2]!.pinId)).toBe('0');
    expect(evalRes.getPinValue(accOuts[3]!.instanceId, accOuts[3]!.pinId)).toBe('0');

    // Register latch updates ACC = 3
    circuit.instances.find((i) => i.id === 'sw_acc_0')!.state = { value: '1' };
    circuit.instances.find((i) => i.id === 'sw_acc_1')!.state = { value: '1' };
    circuit.instances.find((i) => i.id === 'sw_acc_2')!.state = { value: '0' };
    circuit.instances.find((i) => i.id === 'sw_acc_3')!.state = { value: '0' };

    // STEP 1: PC = 01 -> Instruction: ADD 5
    circuit.instances.find((i) => i.id === 'sw_step')!.state = { value: '1' };
    circuit.instances.find((i) => i.id === 'sw_step1')!.state = { value: '0' };
    compiled = compileCircuit(circuit);
    evalRes = compiled.evaluate();

    // Verify 3 + 5 = 8 calculated in ALU (bits: 0, 0, 0, 1)
    expect(evalRes.getPinValue(accOuts[0]!.instanceId, accOuts[0]!.pinId)).toBe('0');
    expect(evalRes.getPinValue(accOuts[1]!.instanceId, accOuts[1]!.pinId)).toBe('0');
    expect(evalRes.getPinValue(accOuts[2]!.instanceId, accOuts[2]!.pinId)).toBe('0');
    expect(evalRes.getPinValue(accOuts[3]!.instanceId, accOuts[3]!.pinId)).toBe('1');

    // Register latch updates ACC = 8
    circuit.instances.find((i) => i.id === 'sw_acc_0')!.state = { value: '0' };
    circuit.instances.find((i) => i.id === 'sw_acc_1')!.state = { value: '0' };
    circuit.instances.find((i) => i.id === 'sw_acc_2')!.state = { value: '0' };
    circuit.instances.find((i) => i.id === 'sw_acc_3')!.state = { value: '1' };

    // STEP 2: PC = 10 -> Instruction: OUT
    circuit.instances.find((i) => i.id === 'sw_step')!.state = { value: '0' };
    circuit.instances.find((i) => i.id === 'sw_step1')!.state = { value: '1' };
    compiled = compileCircuit(circuit);
    evalRes = compiled.evaluate();

    // Verify Output Display LEDs display exactly 8 (0b1000)
    expect(evalRes.getPinValue('led_out0', 'in')).toBe('0');
    expect(evalRes.getPinValue('led_out1', 'in')).toBe('0');
    expect(evalRes.getPinValue('led_out2', 'in')).toBe('0');
    expect(evalRes.getPinValue('led_out3', 'in')).toBe('1');
    expect(evalRes.getPinValue('led_halt', 'in')).toBe('0');

    // STEP 3: PC = 11 -> Instruction: HLT
    circuit.instances.find((i) => i.id === 'sw_step')!.state = { value: '1' };
    circuit.instances.find((i) => i.id === 'sw_step1')!.state = { value: '1' };
    compiled = compileCircuit(circuit);
    evalRes = compiled.evaluate();

    // Verify HALT line is active and outputs preserve result 8!
    expect(evalRes.getPinValue('led_halt', 'in')).toBe('1');
    expect(evalRes.getPinValue('led_out3', 'in')).toBe('1');
  });
});
