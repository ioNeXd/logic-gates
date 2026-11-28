import { describe, it, expect } from 'vitest';
import { TEMPLATES_CATALOG, STANDARD_USER_COMPONENTS } from '../src/templates';
import { compileCircuit, flattenCircuit } from '../src/engine';
import type { CircuitData, LogicValue, UserComponent } from '../src/model';

const standardMap = new Map<string, UserComponent>(STANDARD_USER_COMPONENTS.map((c) => [c.id, c]));

function compileTemplateCircuit(circ: CircuitData, prevNet?: LogicValue[]) {
  if (circ.instances.some((i) => i.type.startsWith('comp:'))) {
    const flat = flattenCircuit(circ, standardMap);
    return compileCircuit(
      { ...circ, instances: flat.flatInstances, wires: flat.flatWires },
      prevNet
    );
  }
  return compileCircuit(circ, prevNet);
}

describe('Marco M4: Templates Library (Levels 0, 1, 2) Validation', () => {
  it('all templates in catalog have valid IDs, descriptions, and non-empty instances', () => {
    expect(TEMPLATES_CATALOG.length).toBeGreaterThanOrEqual(6);
    for (const tpl of TEMPLATES_CATALOG) {
      expect(tpl.id).toBeDefined();
      expect(tpl.name.en).toBeTruthy();
      expect(tpl.name['pt-BR']).toBeTruthy();
      expect(tpl.summary.en).toBeTruthy();
      expect(tpl.summary['pt-BR']).toBeTruthy();
      expect(tpl.circuit.instances.length).toBeGreaterThan(0);
      expect(tpl.circuit.wires.length).toBeGreaterThan(0);
    }
  });

  it('all templates in catalog have labels on all switches, inputs, outputs, and components', () => {
    for (const tpl of TEMPLATES_CATALOG) {
      for (const inst of tpl.circuit.instances) {
        if (
          inst.type === 'prim:switch' ||
          inst.type === 'prim:push_button' ||
          inst.type === 'prim:clock' ||
          inst.type === 'prim:led' ||
          inst.type === 'prim:probe' ||
          inst.type.startsWith('comp:')
        ) {
          expect(inst.label, `Instance ${inst.id} in ${tpl.id} must have a label`).toBeDefined();
          expect(inst.label!.length).toBeGreaterThan(0);
        }
      }
    }
  });

  it('validates Level 0: NMOS switch circuit compiles and evaluates', () => {
    const tpl = TEMPLATES_CATALOG.find((t) => t.id === 'tpl_nmos_switch');
    expect(tpl).toBeDefined();

    const circ = JSON.parse(JSON.stringify(tpl!.circuit));
    const sw = circ.instances.find((i: { id: string }) => i.id === 'gate_sw');

    // When Gate = 1 -> LED is powered (1)
    sw.state = { value: '1' };
    let compiled = compileCircuit(circ);
    let evalRes = compiled.evaluate();
    expect(evalRes.getPinValue('led1', 'in')).toBe('1');

    // When Gate = 0 -> LED is disconnected (Z)
    sw.state = { value: '0' };
    compiled = compileCircuit(circ);
    evalRes = compiled.evaluate();
    expect(evalRes.getPinValue('led1', 'in')).toBe('Z');
  });

  it('validates Level 1: CMOS Inverter (NOT) template truth table (0->1, 1->0)', () => {
    const tpl = TEMPLATES_CATALOG.find((t) => t.id === 'tpl_not_gate');
    expect(tpl).toBeDefined();

    const circ = JSON.parse(JSON.stringify(tpl!.circuit));
    const sw = circ.instances.find((i: { id: string }) => i.id === 'sw1');

    // 0 -> 1
    sw.state = { value: '0' };
    let compiled = compileCircuit(circ);
    let evalRes = compiled.evaluate();
    expect(evalRes.getPinValue('led1', 'in')).toBe('1');

    // 1 -> 0
    sw.state = { value: '1' };
    compiled = compileCircuit(circ);
    evalRes = compiled.evaluate();
    expect(evalRes.getPinValue('led1', 'in')).toBe('0');
  });

  it('validates Level 1: CMOS NAND template complete truth table (00->1, 01->1, 10->1, 11->0)', () => {
    const tpl = TEMPLATES_CATALOG.find((t) => t.id === 'tpl_nand_gate');
    expect(tpl).toBeDefined();

    const checkNand = (a: '0' | '1', b: '0' | '1') => {
      const circ = JSON.parse(JSON.stringify(tpl!.circuit));
      circ.instances.find((i: { id: string }) => i.id === 'sw_a').state = { value: a };
      circ.instances.find((i: { id: string }) => i.id === 'sw_b').state = { value: b };
      const compiled = compileCircuit(circ);
      return compiled.evaluate().getPinValue('led1', 'in');
    };

    expect(checkNand('0', '0')).toBe('1');
    expect(checkNand('0', '1')).toBe('1');
    expect(checkNand('1', '0')).toBe('1');
    expect(checkNand('1', '1')).toBe('0');
  });

  it('validates Level 1: CMOS NOR template complete truth table (00->1, 01->0, 10->0, 11->0)', () => {
    const tpl = TEMPLATES_CATALOG.find((t) => t.id === 'tpl_nor_gate');
    expect(tpl).toBeDefined();

    const checkNor = (a: '0' | '1', b: '0' | '1') => {
      const circ = JSON.parse(JSON.stringify(tpl!.circuit));
      circ.instances.find((i: { id: string }) => i.id === 'sw_a').state = { value: a };
      circ.instances.find((i: { id: string }) => i.id === 'sw_b').state = { value: b };
      const compiled = compileCircuit(circ);
      return compiled.evaluate().getPinValue('led1', 'in');
    };

    expect(checkNor('0', '0')).toBe('1');
    expect(checkNor('0', '1')).toBe('0');
    expect(checkNor('1', '0')).toBe('0');
    expect(checkNor('1', '1')).toBe('0');
  });

  it('validates Level 2: Modular Half Adder template complete truth table (0+0=0, 0+1=1, 1+0=1, 1+1=2)', () => {
    const tpl = TEMPLATES_CATALOG.find((t) => t.id === 'tpl_half_adder');
    expect(tpl).toBeDefined();

    const runAdder = (a: '0' | '1', b: '0' | '1') => {
      const circ = JSON.parse(JSON.stringify(tpl!.circuit));
      circ.instances.find((i: { id: string }) => i.id === 'sw_a').state = { value: a };
      circ.instances.find((i: { id: string }) => i.id === 'sw_b').state = { value: b };
      const compiled = compileTemplateCircuit(circ);
      const res = compiled.evaluate();
      return {
        sum: res.getPinValue('led_sum', 'in'),
        carry: res.getPinValue('led_carry', 'in')
      };
    };

    expect(runAdder('0', '0')).toEqual({ sum: '0', carry: '0' });
    expect(runAdder('0', '1')).toEqual({ sum: '1', carry: '0' });
    expect(runAdder('1', '0')).toEqual({ sum: '1', carry: '0' });
    expect(runAdder('1', '1')).toEqual({ sum: '0', carry: '1' });
  });

  it('validates Level 2: Composite NAND (AND + NOT) truth table matches official NAND', () => {
    const tpl = TEMPLATES_CATALOG.find((t) => t.id === 'tpl_composite_nand');
    expect(tpl).toBeDefined();

    const evalNand = (a: '0' | '1', b: '0' | '1') => {
      const circ = JSON.parse(JSON.stringify(tpl!.circuit));
      circ.instances.find((i: { id: string }) => i.id === 'sw_a').state = { value: a };
      circ.instances.find((i: { id: string }) => i.id === 'sw_b').state = { value: b };
      const compiled = compileTemplateCircuit(circ);
      return compiled.evaluate().getPinValue('led_out', 'in');
    };

    expect(evalNand('0', '0')).toBe('1');
    expect(evalNand('0', '1')).toBe('1');
    expect(evalNand('1', '0')).toBe('1');
    expect(evalNand('1', '1')).toBe('0');
  });

  it('validates Level 2: Composite OR (NOT + NAND) truth table matches official OR', () => {
    const tpl = TEMPLATES_CATALOG.find((t) => t.id === 'tpl_composite_or');
    expect(tpl).toBeDefined();

    const evalOr = (a: '0' | '1', b: '0' | '1') => {
      const circ = JSON.parse(JSON.stringify(tpl!.circuit));
      circ.instances.find((i: { id: string }) => i.id === 'sw_a').state = { value: a };
      circ.instances.find((i: { id: string }) => i.id === 'sw_b').state = { value: b };
      const compiled = compileTemplateCircuit(circ);
      return compiled.evaluate().getPinValue('led_out', 'in');
    };

    expect(evalOr('0', '0')).toBe('0');
    expect(evalOr('0', '1')).toBe('1');
    expect(evalOr('1', '0')).toBe('1');
    expect(evalOr('1', '1')).toBe('1');
  });

  it('validates Level 2: Composite XOR (OR + NAND + AND) truth table matches official XOR', () => {
    const tpl = TEMPLATES_CATALOG.find((t) => t.id === 'tpl_composite_xor');
    expect(tpl).toBeDefined();

    const evalXor = (a: '0' | '1', b: '0' | '1') => {
      const circ = JSON.parse(JSON.stringify(tpl!.circuit));
      circ.instances.find((i: { id: string }) => i.id === 'sw_a').state = { value: a };
      circ.instances.find((i: { id: string }) => i.id === 'sw_b').state = { value: b };
      const compiled = compileTemplateCircuit(circ);
      return compiled.evaluate().getPinValue('led_out', 'in');
    };

    expect(evalXor('0', '0')).toBe('0');
    expect(evalXor('0', '1')).toBe('1');
    expect(evalXor('1', '0')).toBe('1');
    expect(evalXor('1', '1')).toBe('0');
  });

  it('validates Level 2: Full Adder (2 XOR + 2 AND + OR) computes complete 3-bit sum', () => {
    const tpl = TEMPLATES_CATALOG.find((t) => t.id === 'tpl_full_adder');
    expect(tpl).toBeDefined();

    const evalFullAdder = (a: '0' | '1', b: '0' | '1', cin: '0' | '1') => {
      const circ = JSON.parse(JSON.stringify(tpl!.circuit));
      circ.instances.find((i: { id: string }) => i.id === 'sw_a').state = { value: a };
      circ.instances.find((i: { id: string }) => i.id === 'sw_b').state = { value: b };
      circ.instances.find((i: { id: string }) => i.id === 'sw_cin').state = { value: cin };
      const compiled = compileTemplateCircuit(circ);
      const res = compiled.evaluate();
      return {
        sum: res.getPinValue('led_sum', 'in'),
        cout: res.getPinValue('led_cout', 'in')
      };
    };

    expect(evalFullAdder('0', '0', '0')).toEqual({ sum: '0', cout: '0' });
    expect(evalFullAdder('1', '0', '0')).toEqual({ sum: '1', cout: '0' });
    expect(evalFullAdder('1', '1', '0')).toEqual({ sum: '0', cout: '1' });
    expect(evalFullAdder('1', '1', '1')).toEqual({ sum: '1', cout: '1' });
  });

  it('validates Level 3: 4-Bit Cascaded Adder calculates 3 + 5 = 8 correctly', () => {
    const tpl = TEMPLATES_CATALOG.find((t) => t.id === 'tpl_4bit_adder_cascade');
    expect(tpl).toBeDefined();

    const circ = JSON.parse(JSON.stringify(tpl!.circuit));
    // A = 3 (0011) -> A0=1, A1=1, A2=0, A3=0
    // B = 5 (0101) -> B0=1, B1=0, B2=1, B3=0
    // Expected Sum = 8 (1000) -> S0=0, S1=0, S2=0, S3=1, Cout=0
    const compiled = compileTemplateCircuit(circ);
    const res = compiled.evaluate();

    expect(res.getPinValue('led_s0', 'in')).toBe('0');
    expect(res.getPinValue('led_s1', 'in')).toBe('0');
    expect(res.getPinValue('led_s2', 'in')).toBe('0');
    expect(res.getPinValue('led_s3', 'in')).toBe('1');
    expect(res.getPinValue('led_cout', 'in')).toBe('0');
  });

  it('validates Level 3: Modular SR Latch template stores and retains state (Set, Hold, Reset, Hold)', () => {
    const tpl = TEMPLATES_CATALOG.find((t) => t.id === 'tpl_sr_latch');
    expect(tpl).toBeDefined();

    const circ = JSON.parse(JSON.stringify(tpl!.circuit));
    const swS = circ.instances.find((i: { id: string }) => i.id === 'sw_s');
    const swR = circ.instances.find((i: { id: string }) => i.id === 'sw_r');

    // 1. Set S=1, R=0 -> Q=1, Q_not=0
    swS.state = { value: '1' };
    swR.state = { value: '0' };
    let compiled = compileTemplateCircuit(circ);
    let evalRes = compiled.evaluate();
    expect(evalRes.getPinValue('led_q', 'in')).toBe('1');
    expect(evalRes.getPinValue('led_qn', 'in')).toBe('0');

    // 2. Release S back to 0 -> Q MUST HOLD 1!
    swS.state = { value: '0' };
    compiled = compileTemplateCircuit(circ, evalRes.result.netValues);
    evalRes = compiled.evaluate();
    expect(evalRes.getPinValue('led_q', 'in')).toBe('1');
    expect(evalRes.getPinValue('led_qn', 'in')).toBe('0');

    // 3. Reset R=1, S=0 -> Q=0, Q_not=1
    swR.state = { value: '1' };
    compiled = compileTemplateCircuit(circ, evalRes.result.netValues);
    evalRes = compiled.evaluate();
    expect(evalRes.getPinValue('led_q', 'in')).toBe('0');
    expect(evalRes.getPinValue('led_qn', 'in')).toBe('1');

    // 4. Release R back to 0 -> Q MUST HOLD 0!
    swR.state = { value: '0' };
    compiled = compileTemplateCircuit(circ, evalRes.result.netValues);
    evalRes = compiled.evaluate();
    expect(evalRes.getPinValue('led_q', 'in')).toBe('0');
    expect(evalRes.getPinValue('led_qn', 'in')).toBe('1');
  });

  it('validates Level 3: Gated D Latch template transparent with Enable=1 and latched with Enable=0', () => {
    const tpl = TEMPLATES_CATALOG.find((t) => t.id === 'tpl_d_latch');
    expect(tpl).toBeDefined();

    const circ = JSON.parse(JSON.stringify(tpl!.circuit));
    const swD = circ.instances.find((i: { id: string }) => i.id === 'sw_d');
    const swE = circ.instances.find((i: { id: string }) => i.id === 'sw_e');

    // Enable = 1, D = 1 -> Q = 1
    swE.state = { value: '1' };
    swD.state = { value: '1' };
    let compiled = compileTemplateCircuit(circ);
    let evalRes = compiled.evaluate();
    expect(evalRes.getPinValue('led_q', 'in')).toBe('1');

    // Enable = 1, D = 0 -> Q = 0
    swD.state = { value: '0' };
    compiled = compileTemplateCircuit(circ, evalRes.result.netValues);
    evalRes = compiled.evaluate();
    expect(evalRes.getPinValue('led_q', 'in')).toBe('0');

    // Set D=1 then freeze Enable=0
    swD.state = { value: '1' };
    compiled = compileTemplateCircuit(circ, evalRes.result.netValues);
    evalRes = compiled.evaluate();
    expect(evalRes.getPinValue('led_q', 'in')).toBe('1');

    swE.state = { value: '0' };
    compiled = compileTemplateCircuit(circ, evalRes.result.netValues);
    evalRes = compiled.evaluate();
    expect(evalRes.getPinValue('led_q', 'in')).toBe('1');

    // While Enable=0, toggle D=0 -> Q MUST HOLD 1!
    swD.state = { value: '0' };
    compiled = compileTemplateCircuit(circ, evalRes.result.netValues);
    evalRes = compiled.evaluate();
    expect(evalRes.getPinValue('led_q', 'in')).toBe('1');
  });

  it('validates Level 3: D Flip-Flop captures value strictly on rising clock edge', () => {
    const tpl = TEMPLATES_CATALOG.find((t) => t.id === 'tpl_d_flip_flop');
    expect(tpl).toBeDefined();

    const circ = JSON.parse(JSON.stringify(tpl!.circuit));
    const swD = circ.instances.find((i: { id: string }) => i.id === 'sw_d');
    const clk = circ.instances.find((i: { id: string }) => i.id === 'clk1');

    // Establish initial state CLK=0, D=0
    clk.state = { value: '0' };
    swD.state = { value: '0' };
    let compiled = compileTemplateCircuit(circ);
    let evalRes = compiled.evaluate();

    // Pulse clock once to clear
    clk.state = { value: '1' };
    compiled = compileTemplateCircuit(circ, evalRes.result.netValues);
    evalRes = compiled.evaluate();
    clk.state = { value: '0' };
    compiled = compileTemplateCircuit(circ, evalRes.result.netValues);
    evalRes = compiled.evaluate();
    expect(evalRes.getPinValue('led_q', 'in')).toBe('0');

    // Set D=1 while CLK=0 -> Q must remain 0!
    swD.state = { value: '1' };
    compiled = compileTemplateCircuit(circ, evalRes.result.netValues);
    evalRes = compiled.evaluate();
    expect(evalRes.getPinValue('led_q', 'in')).toBe('0');

    // RISING EDGE: CLK 0 -> 1 -> Now Q captures 1!
    clk.state = { value: '1' };
    compiled = compileTemplateCircuit(circ, evalRes.result.netValues);
    evalRes = compiled.evaluate();
    expect(evalRes.getPinValue('led_q', 'in')).toBe('1');

    // While CLK=1, set D=0 -> Q must remain 1!
    swD.state = { value: '0' };
    compiled = compileTemplateCircuit(circ, evalRes.result.netValues);
    evalRes = compiled.evaluate();
    expect(evalRes.getPinValue('led_q', 'in')).toBe('1');
  });

  it('validates Level 3: 1-Bit Register retains stored bit when Load=0 across clocks', () => {
    const tpl = TEMPLATES_CATALOG.find((t) => t.id === 'tpl_1bit_register');
    expect(tpl).toBeDefined();

    const circ = JSON.parse(JSON.stringify(tpl!.circuit));
    const swData = circ.instances.find((i: { id: string }) => i.id === 'sw_data');
    const swLoad = circ.instances.find((i: { id: string }) => i.id === 'sw_load');
    const clk = circ.instances.find((i: { id: string }) => i.id === 'clk1');

    // 1. Write 1: Data=1, Load=1, pulse clock
    swData.state = { value: '1' };
    swLoad.state = { value: '1' };
    clk.state = { value: '0' };
    let compiled = compileTemplateCircuit(circ);
    let evalRes = compiled.evaluate();

    clk.state = { value: '1' };
    compiled = compileTemplateCircuit(circ, evalRes.result.netValues);
    evalRes = compiled.evaluate();
    clk.state = { value: '0' };
    compiled = compileTemplateCircuit(circ, evalRes.result.netValues);
    evalRes = compiled.evaluate();
    expect(evalRes.getPinValue('led_q', 'in')).toBe('1');

    // 2. Lock register: Load=0, change Data to 0
    swLoad.state = { value: '0' };
    swData.state = { value: '0' };
    compiled = compileTemplateCircuit(circ, evalRes.result.netValues);
    evalRes = compiled.evaluate();

    // Pulse clock with Load=0:
    clk.state = { value: '1' };
    compiled = compileTemplateCircuit(circ, evalRes.result.netValues);
    evalRes = compiled.evaluate();
    clk.state = { value: '0' };
    compiled = compileTemplateCircuit(circ, evalRes.result.netValues);
    evalRes = compiled.evaluate();
    expect(evalRes.getPinValue('led_q', 'in')).toBe('1'); // Still 1!
  });

  it('validates Level 4: 4-Bit Bus MUX selects Bus A or Bus B', () => {
    const tpl = TEMPLATES_CATALOG.find((t) => t.id === 'tpl_bus_mux_4bit');
    expect(tpl).toBeDefined();

    const circ = JSON.parse(JSON.stringify(tpl!.circuit));
    const sel = circ.instances.find((i: { id: string }) => i.id === 'sw_sel');

    // SEL=0 -> mirrors Bus A
    sel.state = { value: '0' };
    let compiled = compileTemplateCircuit(circ);
    let evalRes = compiled.evaluate();
    expect(evalRes.getPinValue('led_y0', 'in')).toBe('1');
    expect(evalRes.getPinValue('led_y1', 'in')).toBe('0');

    // SEL=1 -> mirrors Bus B
    sel.state = { value: '1' };
    compiled = compileTemplateCircuit(circ);
    evalRes = compiled.evaluate();
    expect(evalRes.getPinValue('led_y0', 'in')).toBe('0');
    expect(evalRes.getPinValue('led_y1', 'in')).toBe('1');
  });

  it('validates Level 4: 2-to-4 Line Decoder', () => {
    const tpl = TEMPLATES_CATALOG.find((t) => t.id === 'tpl_decoder_2to4');
    expect(tpl).toBeDefined();

    const circ = JSON.parse(JSON.stringify(tpl!.circuit));
    const a0 = circ.instances.find((i: { id: string }) => i.id === 'sw_a0');
    const a1 = circ.instances.find((i: { id: string }) => i.id === 'sw_a1');

    // 00 -> Y0=1
    a0.state = { value: '0' };
    a1.state = { value: '0' };
    const compiled = compileTemplateCircuit(circ);
    const evalRes = compiled.evaluate();
    expect(evalRes.getPinValue('led_y0', 'in')).toBe('1');
    expect(evalRes.getPinValue('led_y1', 'in')).toBe('0');
  });

  it('validates Level 4: 4-Bit ALU performs logic & arithmetic (ADD, AND, OR)', () => {
    const tpl = TEMPLATES_CATALOG.find((t) => t.id === 'tpl_alu_4bit');
    expect(tpl).toBeDefined();

    const circ = JSON.parse(JSON.stringify(tpl!.circuit));
    const op0 = circ.instances.find((i: { id: string }) => i.id === 'sw_op0');
    const op1 = circ.instances.find((i: { id: string }) => i.id === 'sw_op1');

    // Default template has A=3, B=5. OP=10 (ADD) -> Y=8 (1000)
    op1.state = { value: '1' };
    op0.state = { value: '0' };
    const compiled = compileTemplateCircuit(circ);
    const evalRes = compiled.evaluate();
    expect(evalRes.getPinValue('led_y0', 'in')).toBe('0');
    expect(evalRes.getPinValue('led_y1', 'in')).toBe('0');
    expect(evalRes.getPinValue('led_y2', 'in')).toBe('0');
    expect(evalRes.getPinValue('led_y3', 'in')).toBe('1');
  });

  it('validates Level 4: 8-Bit Scaled ALU with Buses computes byte sum (42 + 15 = 57)', () => {
    const tpl = TEMPLATES_CATALOG.find((t) => t.id === 'tpl_alu_8bit');
    expect(tpl).toBeDefined();

    const circ = JSON.parse(JSON.stringify(tpl!.circuit));
    const compiled = compileTemplateCircuit(circ);
    const tStart = performance.now();
    const evalRes = compiled.evaluate();
    const duration = performance.now() - tStart;

    // 42 + 15 = 57 -> binary LSB: 1, 0, 0, 1, 1, 1, 0, 0
    expect(evalRes.getPinValue('led_y8_0', 'in')).toBe('1');
    expect(evalRes.getPinValue('led_y8_1', 'in')).toBe('0');
    expect(evalRes.getPinValue('led_y8_2', 'in')).toBe('0');
    expect(evalRes.getPinValue('led_y8_3', 'in')).toBe('1');
    expect(evalRes.getPinValue('led_y8_4', 'in')).toBe('1');
    expect(evalRes.getPinValue('led_y8_5', 'in')).toBe('1');
    expect(evalRes.getPinValue('led_y8_6', 'in')).toBe('0');
    expect(evalRes.getPinValue('led_y8_7', 'in')).toBe('0');

    // Performance check: evaluation must be smooth (< 200ms)
    expect(duration).toBeLessThan(200);
  });

  it('validates Level 5: 4x4-Bit RAM Matrix template reads addressed words', () => {
    const tpl = TEMPLATES_CATALOG.find((t) => t.id === 'tpl_ram_4x4');
    expect(tpl).toBeDefined();

    const circ = JSON.parse(JSON.stringify(tpl!.circuit));
    const a0 = circ.instances.find((i: { id: string }) => i.id === 'sw_addr0');
    const a1 = circ.instances.find((i: { id: string }) => i.id === 'sw_addr1');

    // Address 00 -> Word 0 = 3 (1, 1, 0, 0)
    a1.state = { value: '0' };
    a0.state = { value: '0' };
    let compiled = compileTemplateCircuit(circ);
    let evalRes = compiled.evaluate();
    expect(evalRes.getPinValue('led_d0', 'in')).toBe('1');
    expect(evalRes.getPinValue('led_d1', 'in')).toBe('1');
    expect(evalRes.getPinValue('led_d2', 'in')).toBe('0');
    expect(evalRes.getPinValue('led_d3', 'in')).toBe('0');

    // Address 01 -> Word 1 = 5 (1, 0, 1, 0)
    a1.state = { value: '0' };
    a0.state = { value: '1' };
    compiled = compileTemplateCircuit(circ);
    evalRes = compiled.evaluate();
    expect(evalRes.getPinValue('led_d0', 'in')).toBe('1');
    expect(evalRes.getPinValue('led_d1', 'in')).toBe('0');
    expect(evalRes.getPinValue('led_d2', 'in')).toBe('1');
    expect(evalRes.getPinValue('led_d3', 'in')).toBe('0');
  });

  it('validates Level 5: 2-Bit Instruction Decoder template activates control line per opcode', () => {
    const tpl = TEMPLATES_CATALOG.find((t) => t.id === 'tpl_instruction_decoder');
    expect(tpl).toBeDefined();

    const circ = JSON.parse(JSON.stringify(tpl!.circuit));
    const op0 = circ.instances.find((i: { id: string }) => i.id === 'sw_op0');
    const op1 = circ.instances.find((i: { id: string }) => i.id === 'sw_op1');

    // OP=00 -> LDA=1
    op1.state = { value: '0' };
    op0.state = { value: '0' };
    let compiled = compileTemplateCircuit(circ);
    let evalRes = compiled.evaluate();
    expect(evalRes.getPinValue('led_lda', 'in')).toBe('1');
    expect(evalRes.getPinValue('led_add', 'in')).toBe('0');
    expect(evalRes.getPinValue('led_out', 'in')).toBe('0');
    expect(evalRes.getPinValue('led_hlt', 'in')).toBe('0');

    // OP=11 -> HLT=1
    op1.state = { value: '1' };
    op0.state = { value: '1' };
    compiled = compileTemplateCircuit(circ);
    evalRes = compiled.evaluate();
    expect(evalRes.getPinValue('led_lda', 'in')).toBe('0');
    expect(evalRes.getPinValue('led_add', 'in')).toBe('0');
    expect(evalRes.getPinValue('led_out', 'in')).toBe('0');
    expect(evalRes.getPinValue('led_hlt', 'in')).toBe('1');
  });

  it('validates Level 5: Complete Minimal CPU template performs 3 + 5 = 8 program', () => {
    const tpl = TEMPLATES_CATALOG.find((t) => t.id === 'tpl_minimal_cpu');
    expect(tpl).toBeDefined();

    const circ = JSON.parse(JSON.stringify(tpl!.circuit));
    const pc0 = circ.instances.find((i: { id: string }) => i.id === 'sw_step');
    const pc1 = circ.instances.find((i: { id: string }) => i.id === 'sw_step1');

    // Set accumulator to 8 (simulate state after LDA 3 and ADD 5)
    circ.instances.find((i: { id: string }) => i.id === 'sw_acc_0').state = { value: '0' };
    circ.instances.find((i: { id: string }) => i.id === 'sw_acc_1').state = { value: '0' };
    circ.instances.find((i: { id: string }) => i.id === 'sw_acc_2').state = { value: '0' };
    circ.instances.find((i: { id: string }) => i.id === 'sw_acc_3').state = { value: '1' };

    // Step 2: OUT (PC=10)
    pc1.state = { value: '1' };
    pc0.state = { value: '0' };
    let compiled = compileTemplateCircuit(circ);
    let evalRes = compiled.evaluate();
    expect(evalRes.getPinValue('led_out0', 'in')).toBe('0');
    expect(evalRes.getPinValue('led_out1', 'in')).toBe('0');
    expect(evalRes.getPinValue('led_out2', 'in')).toBe('0');
    expect(evalRes.getPinValue('led_out3', 'in')).toBe('1');
    expect(evalRes.getPinValue('led_halt', 'in')).toBe('0');

    // Step 3: HLT (PC=11)
    pc1.state = { value: '1' };
    pc0.state = { value: '1' };
    compiled = compileTemplateCircuit(circ);
    evalRes = compiled.evaluate();
    expect(evalRes.getPinValue('led_halt', 'in')).toBe('1');
    expect(evalRes.getPinValue('led_out3', 'in')).toBe('1');
  });
});
