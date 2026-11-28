import { describe, it, expect } from 'vitest';
import { isPointNearSegment, findWireAt } from '../src/ui/canvas/routing';
import type { CircuitInstance, Wire } from '../src/model';

describe('Wire Detection and Disconnection', () => {
  it('detects if point is near horizontal or vertical line segment', () => {
    // Horizontal segment: (10, 20) to (50, 20)
    expect(isPointNearSegment(30, 20, { x: 10, y: 20 }, { x: 50, y: 20 }, 5)).toBe(true);
    expect(isPointNearSegment(30, 24, { x: 10, y: 20 }, { x: 50, y: 20 }, 5)).toBe(true);
    expect(isPointNearSegment(30, 26, { x: 10, y: 20 }, { x: 50, y: 20 }, 5)).toBe(false);
    expect(isPointNearSegment(56, 20, { x: 10, y: 20 }, { x: 50, y: 20 }, 5)).toBe(false);
    expect(isPointNearSegment(4, 20, { x: 10, y: 20 }, { x: 50, y: 20 }, 5)).toBe(false);

    // Vertical segment: (10, 20) to (10, 80)
    expect(isPointNearSegment(10, 50, { x: 10, y: 20 }, { x: 10, y: 80 }, 5)).toBe(true);
    expect(isPointNearSegment(14, 50, { x: 10, y: 20 }, { x: 10, y: 80 }, 5)).toBe(true);
    expect(isPointNearSegment(16, 50, { x: 10, y: 20 }, { x: 10, y: 80 }, 5)).toBe(false);
    expect(isPointNearSegment(10, 86, { x: 10, y: 20 }, { x: 10, y: 80 }, 5)).toBe(false);
  });

  it('finds wire under cursor between two circuit instances', () => {
    const instances: CircuitInstance[] = [
      { id: 'vcc1', type: 'prim:vcc', x: 100, y: 100, rotation: 0 },
      { id: 'nmos1', type: 'prim:nmos', x: 200, y: 100, rotation: 0 }
    ];

    const wires: Wire[] = [
      {
        id: 'w1',
        from: { instanceId: 'vcc1', pinId: 'out' },
        to: { instanceId: 'nmos1', pinId: 'drain' }
      }
    ];

    // Out pin of vcc is at (100, 124)
    // Drain pin of nmos is at (200, 72)
    // A point far away should not match
    expect(findWireAt(0, 0, wires, instances)).toBeUndefined();

    // A point near the start pin (100, 124) should match
    const foundNearStart = findWireAt(100, 124, wires, instances, undefined, 8);
    expect(foundNearStart).toBeDefined();
    expect(foundNearStart?.id).toBe('w1');
  });

  it('simulates wire deletion and pin disconnection', () => {
    let wires: Wire[] = [
      {
        id: 'w1',
        from: { instanceId: 'inst1', pinId: 'pA' },
        to: { instanceId: 'inst2', pinId: 'pB' }
      },
      {
        id: 'w2',
        from: { instanceId: 'inst1', pinId: 'pA' },
        to: { instanceId: 'inst3', pinId: 'pC' }
      },
      {
        id: 'w3',
        from: { instanceId: 'inst2', pinId: 'pX' },
        to: { instanceId: 'inst3', pinId: 'pY' }
      }
    ];

    // 1. Delete single wire 'w1'
    wires = wires.filter((w) => w.id !== 'w1');
    expect(wires.map((w) => w.id)).toEqual(['w2', 'w3']);

    // 2. Disconnect pin 'pA' on 'inst1' (removes w2)
    wires = wires.filter(
      (w) =>
        !(
          (w.from.instanceId === 'inst1' && w.from.pinId === 'pA') ||
          (w.to.instanceId === 'inst1' && w.to.pinId === 'pA')
        )
    );
    expect(wires.map((w) => w.id)).toEqual(['w3']);
  });
});
