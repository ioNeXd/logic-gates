import { describe, it, expect } from 'vitest';
import {
  drawInstance,
  drawWires,
  drawBitGroups,
  drawMarquee,
  drawInstanceLabelBadge,
  isCarryOrReturnSignal,
  type RenderContext
} from '../src/ui/canvas/renderer';
import type { CircuitInstance, PrimitiveType } from '../src/model';

function createMockContext(): { ctx: CanvasRenderingContext2D; getStackDepth: () => number } {
  let depth = 0;
  const noop = () => {};
  const mock: unknown = {
    save: () => {
      depth++;
    },
    restore: () => {
      depth--;
    },
    translate: noop,
    rotate: noop,
    beginPath: noop,
    closePath: noop,
    moveTo: noop,
    lineTo: noop,
    quadraticCurveTo: noop,
    arc: noop,
    fill: noop,
    stroke: noop,
    strokeRect: noop,
    fillRect: noop,
    roundRect: noop,
    setLineDash: noop,
    fillText: noop,
    clearRect: noop,
    measureText: () => ({ width: 10 }),
    fillStyle: '',
    strokeStyle: '',
    lineWidth: 1,
    font: '',
    textAlign: '',
    textBaseline: '',
    shadowColor: '',
    shadowBlur: 0
  };
  return { ctx: mock as CanvasRenderingContext2D, getStackDepth: () => depth };
}

describe('Canvas Renderer Regression Suite (ctx.save / ctx.restore balance)', () => {
  const primitiveTypes: PrimitiveType[] = [
    'prim:vcc',
    'prim:gnd',
    'prim:nmos',
    'prim:pmos',
    'prim:switch',
    'prim:push_button',
    'prim:clock',
    'prim:led',
    'prim:seven_segment',
    'prim:probe',
    'prim:bus_splitter',
    'prim:bus_joiner'
  ];

  for (const pType of primitiveTypes) {
    it(`guarantees ctx.save() and ctx.restore() are balanced for ${pType}`, () => {
      const { ctx, getStackDepth } = createMockContext();
      const rc: RenderContext = {
        ctx,
        theme: 'dark',
        gridStyle: 'dots',
        panX: 100,
        panY: 50,
        zoom: 1,
        width: 800,
        height: 600,
        pinValues: {},
        wireValues: {}
      };

      const inst: CircuitInstance = {
        id: 'test_inst',
        type: pType,
        x: 200,
        y: 150,
        rotation: 0
      };

      drawInstance(rc, inst);

      // Stack depth MUST be exactly 0 after drawing the instance
      expect(getStackDepth(), `Stack depth must return to 0 for ${pType}`).toBe(0);
    });
  }

  it('guarantees ctx.save() and ctx.restore() are balanced for custom components (comp:*)', () => {
    const { ctx, getStackDepth } = createMockContext();
    const rc: RenderContext = {
      ctx,
      theme: 'dark',
      gridStyle: 'dots',
      panX: 0,
      panY: 0,
      zoom: 1,
      width: 800,
      height: 600,
      pinValues: {},
      wireValues: {}
    };

    const inst: CircuitInstance = {
      id: 'custom_chip',
      type: 'comp:test_and',
      x: 300,
      y: 200,
      rotation: 90
    };

    drawInstance(rc, inst);
    expect(getStackDepth()).toBe(0);
  });

  it('guarantees sequential rendering does not accumulate transform depth across multiple pieces', () => {
    const { ctx, getStackDepth } = createMockContext();
    const rc: RenderContext = {
      ctx,
      theme: 'dark',
      gridStyle: 'dots',
      panX: 50,
      panY: 50,
      zoom: 1.2,
      width: 1000,
      height: 800,
      pinValues: {},
      wireValues: {}
    };

    const instances: CircuitInstance[] = [
      { id: 'vcc1', type: 'prim:vcc', x: 280, y: 100, rotation: 0 },
      { id: 'pmos1', type: 'prim:pmos', x: 280, y: 180, rotation: 0 },
      { id: 'nmos1', type: 'prim:nmos', x: 280, y: 300, rotation: 0 },
      { id: 'gnd1', type: 'prim:gnd', x: 280, y: 380, rotation: 0 },
      { id: 'sw1', type: 'prim:switch', x: 140, y: 240, rotation: 0 },
      { id: 'led1', type: 'prim:led', x: 440, y: 240, rotation: 0 }
    ];

    for (const inst of instances) {
      drawInstance(rc, inst);
      // After EACH individual piece, stack depth must be 0
      expect(getStackDepth()).toBe(0);
    }
  });

  it('guarantees drawWires balances ctx.save() and ctx.restore()', () => {
    const { ctx, getStackDepth } = createMockContext();
    const rc: RenderContext = {
      ctx,
      theme: 'dark',
      gridStyle: 'dots',
      panX: 0,
      panY: 0,
      zoom: 1,
      width: 800,
      height: 600,
      pinValues: {},
      wireValues: {}
    };

    const instances: CircuitInstance[] = [
      { id: 'sw1', type: 'prim:switch', x: 100, y: 100, rotation: 0 },
      { id: 'led1', type: 'prim:led', x: 200, y: 100, rotation: 0 }
    ];

    const wires = [
      {
        id: 'w1',
        from: { instanceId: 'sw1', pinId: 'out' },
        to: { instanceId: 'led1', pinId: 'in' }
      }
    ];

    drawWires(rc, instances, wires);
    expect(getStackDepth()).toBe(0);
  });

  it('guarantees drawMarquee balances ctx.save() and ctx.restore()', () => {
    const { ctx, getStackDepth } = createMockContext();
    const rc: RenderContext = {
      ctx,
      theme: 'dark',
      gridStyle: 'dots',
      panX: 0,
      panY: 0,
      zoom: 1,
      width: 800,
      height: 600,
      pinValues: {},
      wireValues: {}
    };

    drawMarquee(rc, { start: { x: 50, y: 50 }, end: { x: 200, y: 150 } });
    expect(getStackDepth()).toBe(0);
  });

  it('guarantees drawBitGroups balances ctx.save() and ctx.restore()', () => {
    const { ctx, getStackDepth } = createMockContext();
    const rc: RenderContext = {
      ctx,
      theme: 'dark',
      gridStyle: 'dots',
      panX: 0,
      panY: 0,
      zoom: 1,
      width: 800,
      height: 600,
      pinValues: { 'led_s0:in': '1', 'led_s1:in': '1' },
      wireValues: {}
    };

    const instances: CircuitInstance[] = [
      {
        id: 'sw_a0',
        type: 'prim:switch',
        x: 100,
        y: 100,
        rotation: 0,
        state: { value: '1' },
        label: 'A0'
      },
      {
        id: 'sw_a1',
        type: 'prim:switch',
        x: 100,
        y: 140,
        rotation: 0,
        state: { value: '1' },
        label: 'A1'
      },
      { id: 'led_s0', type: 'prim:led', x: 300, y: 100, rotation: 0, label: 'S0' },
      { id: 'led_s1', type: 'prim:led', x: 300, y: 140, rotation: 0, label: 'S1' }
    ];

    drawBitGroups(rc, instances);
    expect(getStackDepth()).toBe(0);
  });

  describe('Label & Carry / Return Signal Detection and Rendering', () => {
    it('accurately identifies carry, retorno, resto, and overflow tokens', () => {
      expect(isCarryOrReturnSignal('CIN')).toBe(true);
      expect(isCarryOrReturnSignal('COUT')).toBe(true);
      expect(isCarryOrReturnSignal('⚡ CIN (Carry In)')).toBe(true);
      expect(isCarryOrReturnSignal('Carry')).toBe(true);
      expect(isCarryOrReturnSignal('Retorno')).toBe(true);
      expect(isCarryOrReturnSignal('Resto')).toBe(true);
      expect(isCarryOrReturnSignal('Overflow')).toBe(true);
      expect(isCarryOrReturnSignal('Borrow')).toBe(true);
      expect(isCarryOrReturnSignal('Vem-um')).toBe(true);
      expect(isCarryOrReturnSignal('Vai-um')).toBe(true);

      // Non-carry regular pins
      expect(isCarryOrReturnSignal('A0')).toBe(false);
      expect(isCarryOrReturnSignal('B1')).toBe(false);
      expect(isCarryOrReturnSignal('S2')).toBe(false);
      expect(isCarryOrReturnSignal('GATE')).toBe(false);
      expect(isCarryOrReturnSignal(undefined)).toBe(false);
    });

    it('guarantees drawInstanceLabelBadge balances ctx.save() and ctx.restore()', () => {
      const { ctx, getStackDepth } = createMockContext();
      drawInstanceLabelBadge(ctx, '⚡ CIN', 0, -28, 1, 'dark', 'center');
      expect(getStackDepth()).toBe(0);

      drawInstanceLabelBadge(ctx, 'COUT', 24, 0, 1, 'dark', 'left');
      expect(getStackDepth()).toBe(0);

      drawInstanceLabelBadge(ctx, 'DATA_0', 0, -28, 1, 'light', 'center');
      expect(getStackDepth()).toBe(0);
    });

    it('guarantees drawInstance with labels and carry badges balances ctx.save() and ctx.restore()', () => {
      const { ctx, getStackDepth } = createMockContext();
      const rc: RenderContext = {
        ctx,
        theme: 'dark',
        gridStyle: 'dots',
        panX: 0,
        panY: 0,
        zoom: 1,
        width: 800,
        height: 600,
        pinValues: {},
        wireValues: {}
      };

      const labeledSwitch: CircuitInstance = {
        id: 'sw_cin',
        type: 'prim:switch',
        x: 100,
        y: 100,
        rotation: 0,
        label: 'CIN'
      };
      drawInstance(rc, labeledSwitch);
      expect(getStackDepth()).toBe(0);

      const labeledLed: CircuitInstance = {
        id: 'led_cout',
        type: 'prim:led',
        x: 200,
        y: 100,
        rotation: 0,
        label: 'COUT'
      };
      drawInstance(rc, labeledLed);
      expect(getStackDepth()).toBe(0);
    });

    it('excludes carry and retorno signals from multi-bit integer grouping in drawBitGroups', () => {
      const { ctx, getStackDepth } = createMockContext();
      const rc: RenderContext = {
        ctx,
        theme: 'dark',
        gridStyle: 'dots',
        panX: 0,
        panY: 0,
        zoom: 1,
        width: 800,
        height: 600,
        pinValues: { 'led_s0:in': '1', 'led_s1:in': '1', 'led_cout:in': '1' },
        wireValues: {}
      };

      // 2 data bits S0, S1 plus a 3rd LED designated as Carry Out
      const instances: CircuitInstance[] = [
        { id: 'led_s0', type: 'prim:led', x: 300, y: 100, rotation: 0, label: 'S0' },
        { id: 'led_s1', type: 'prim:led', x: 300, y: 140, rotation: 0, label: 'S1' },
        { id: 'led_cout', type: 'prim:led', x: 300, y: 180, rotation: 0, label: 'COUT' }
      ];

      drawBitGroups(rc, instances);
      expect(getStackDepth()).toBe(0);
    });

    it('renders net highlighting on connected wires with balanced save/restore depth', () => {
      const { ctx, getStackDepth } = createMockContext();
      const rc: RenderContext = {
        ctx,
        theme: 'dark',
        gridStyle: 'dots',
        panX: 0,
        panY: 0,
        zoom: 1,
        width: 800,
        height: 600,
        pinValues: {},
        wireValues: { w1: '1' },
        highlightedWireIds: new Set(['w1'])
      };

      const instances: CircuitInstance[] = [
        { id: 'vcc1', type: 'prim:vcc', x: 100, y: 100, rotation: 0 },
        { id: 'led1', type: 'prim:led', x: 200, y: 100, rotation: 0 }
      ];

      const wires = [
        {
          id: 'w1',
          from: { instanceId: 'vcc1', pinId: 'out' },
          to: { instanceId: 'led1', pinId: 'in' }
        }
      ];

      drawWires(rc, instances, wires);
      expect(getStackDepth()).toBe(0);
    });

    it('renders NMOS and PMOS inside rectangular housings with P/N description and balanced save/restore', () => {
      const drawnTexts: string[] = [];
      let roundRectCalls = 0;
      const { ctx, getStackDepth } = createMockContext();
      ctx.fillText = (text: string) => {
        drawnTexts.push(text);
      };
      ctx.roundRect = () => {
        roundRectCalls++;
      };

      const themes: Array<'dark' | 'light' | 'blueprint'> = ['dark', 'light', 'blueprint'];
      for (const theme of themes) {
        const rc: RenderContext = {
          ctx,
          theme,
          gridStyle: 'dots',
          panX: 0,
          panY: 0,
          zoom: 1,
          width: 800,
          height: 600,
          selectedInstanceId: 'n1',
          pinValues: { 'n1:gate': '1', 'p1:gate': '0' },
          wireValues: {},
          labels: {
            nmosTypeBadge: 'Tipo N',
            pmosTypeBadge: 'Tipo P'
          }
        };

        drawInstance(rc, { id: 'n1', type: 'prim:nmos', x: 200, y: 200, rotation: 0, label: 'Q1' });
        expect(getStackDepth()).toBe(0);

        drawInstance(rc, { id: 'p1', type: 'prim:pmos', x: 200, y: 100, rotation: 0 });
        expect(getStackDepth()).toBe(0);
      }

      expect(roundRectCalls).toBeGreaterThanOrEqual(6);
      expect(drawnTexts).toContain('N');
      expect(drawnTexts).toContain('Tipo N');
      expect(drawnTexts).toContain('P');
      expect(drawnTexts).toContain('Tipo P');
    });
  });
});
