import { describe, it, expect } from 'vitest';
import {
  evaluateInstanceFastDoubleClick,
  FAST_DOUBLE_CLICK_MS
} from '../src/ui/canvas/interaction';
import type { CircuitInstance, UserComponent } from '../src/model';

describe('Canvas Fast Double-Click Component Inspection', () => {
  const validComp: UserComponent = {
    schemaVersion: 1,
    id: 'comp_not',
    name: 'NOT',
    category: 'Portas Lógicas',
    symbolShape: 'ansi-not',
    pins: [
      { id: 'in', name: 'A', direction: 'in', edgeIndex: 0 },
      { id: 'out', name: 'OUT', direction: 'out', edgeIndex: 0 }
    ],
    circuit: {
      schemaVersion: 1,
      id: 'c_not',
      name: 'NOT',
      instances: [{ id: 'p1', type: 'prim:pmos', x: 100, y: 100, rotation: 0 }],
      wires: []
    }
  };

  const emptyComp: UserComponent = {
    ...validComp,
    id: 'comp_empty',
    circuit: { schemaVersion: 1, id: 'c_empty', name: 'Empty', instances: [], wires: [] }
  };

  const library = new Map<string, UserComponent>([
    [validComp.id, validComp],
    [emptyComp.id, emptyComp]
  ]);

  it('never triggers anything on primitives (no label edit on double-click)', () => {
    const sw: CircuitInstance = { id: 'sw1', type: 'prim:switch', x: 100, y: 100, rotation: 0 };
    const first = evaluateInstanceFastDoubleClick(sw, null, 1000, 50, 50, false, library);
    expect(first.nextClick).toBeNull();
    expect(first.openComponentId).toBeUndefined();

    const second = evaluateInstanceFastDoubleClick(
      sw,
      first.nextClick,
      1100,
      50,
      50,
      false,
      library
    );
    expect(second.openComponentId).toBeUndefined();
  });

  it('opens a component only when double-clicked very fast (<= FAST_DOUBLE_CLICK_MS)', () => {
    const gate: CircuitInstance = { id: 'g1', type: 'comp:comp_not', x: 200, y: 200, rotation: 0 };

    // Slow second click (320ms > 220ms) -> does NOT open, starts a fresh click record
    const c1 = evaluateInstanceFastDoubleClick(gate, null, 1000, 120, 140, false, library);
    expect(c1.openComponentId).toBeUndefined();
    expect(c1.nextClick).not.toBeNull();

    const slowSecond = evaluateInstanceFastDoubleClick(
      gate,
      c1.nextClick,
      1000 + FAST_DOUBLE_CLICK_MS + 100,
      120,
      140,
      false,
      library
    );
    expect(slowSecond.openComponentId).toBeUndefined();
    expect(slowSecond.nextClick).not.toBeNull();

    // Very fast second click (140ms <= 220ms) -> opens 'comp_not'
    const fastSecond = evaluateInstanceFastDoubleClick(
      gate,
      slowSecond.nextClick,
      1000 + FAST_DOUBLE_CLICK_MS + 100 + 140,
      121,
      141,
      false,
      library
    );
    expect(fastSecond.openComponentId).toBe('comp_not');
    expect(fastSecond.nextClick).toBeNull();
  });

  it('does not open a component if it has no inner circuit or if dragged', () => {
    const emptyInst: CircuitInstance = {
      id: 'e1',
      type: 'comp:comp_empty',
      x: 200,
      y: 200,
      rotation: 0
    };
    const c1 = evaluateInstanceFastDoubleClick(emptyInst, null, 500, 80, 80, false, library);
    expect(c1.nextClick).toBeNull();
    expect(c1.openComponentId).toBeUndefined();

    const gate: CircuitInstance = { id: 'g1', type: 'comp:comp_not', x: 200, y: 200, rotation: 0 };
    const first = evaluateInstanceFastDoubleClick(gate, null, 500, 80, 80, false, library);
    const draggedSecond = evaluateInstanceFastDoubleClick(
      gate,
      first.nextClick,
      600,
      80,
      80,
      true,
      library
    );
    expect(draggedSecond.openComponentId).toBeUndefined();
  });
});
