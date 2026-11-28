import type { CircuitInstance, UserComponent, Wire } from '../../model';
import { getPinCanvasPosition } from './pinPositions';

export interface Point {
  x: number;
  y: number;
}

/**
 * Calculates a clean 90-degree orthogonal route (Manhattan routing) between two points.
 * Guarantees that every single segment is strictly horizontal or strictly vertical (0 or 90 degrees),
 * never producing diagonal or slanted wire segments.
 */
export function calculateOrthogonalRoute(start: Point, end: Point, gridSize = 20): Point[] {
  // If perfectly or almost perfectly aligned horizontally
  if (Math.abs(start.y - end.y) < 1e-3) {
    return [
      { x: start.x, y: start.y },
      { x: end.x, y: start.y }
    ];
  }

  // If perfectly or almost perfectly aligned vertically
  if (Math.abs(start.x - end.x) < 1e-3) {
    return [
      { x: start.x, y: start.y },
      { x: start.x, y: end.y }
    ];
  }

  // Standard forward Manhattan route (start is to the left of end)
  if (end.x >= start.x + 16) {
    let midX = Math.round((start.x + end.x) / 2 / gridSize) * gridSize;
    // Keep midX strictly between start and end with clearance
    midX = Math.max(start.x + 10, Math.min(end.x - 10, midX));

    return [
      { x: start.x, y: start.y },
      { x: midX, y: start.y },
      { x: midX, y: end.y },
      { x: end.x, y: end.y }
    ];
  }

  // Backward or tight route: leave start to the right, route through clearance channel, enter end from left
  const exitX = start.x + 20;
  const enterX = end.x - 20;
  const midY = (start.y + end.y) / 2;

  return [
    { x: start.x, y: start.y },
    { x: exitX, y: start.y },
    { x: exitX, y: midY },
    { x: enterX, y: midY },
    { x: enterX, y: end.y },
    { x: end.x, y: end.y }
  ];
}

/**
 * Checks if a point (px, py) is within `tolerance` distance of a line segment p0-p1.
 */
export function isPointNearSegment(
  px: number,
  py: number,
  p0: Point,
  p1: Point,
  tolerance = 8
): boolean {
  const minX = Math.min(p0.x, p1.x) - tolerance;
  const maxX = Math.max(p0.x, p1.x) + tolerance;
  const minY = Math.min(p0.y, p1.y) - tolerance;
  const maxY = Math.max(p0.y, p1.y) + tolerance;

  if (px < minX || px > maxX || py < minY || py > maxY) {
    return false;
  }

  // Horizontal segment
  if (Math.abs(p0.y - p1.y) <= 1) {
    return Math.abs(py - p0.y) <= tolerance;
  }
  // Vertical segment
  if (Math.abs(p0.x - p1.x) <= 1) {
    return Math.abs(px - p0.x) <= tolerance;
  }

  // Fallback distance to arbitrary line segment
  const dx = p1.x - p0.x;
  const dy = p1.y - p0.y;
  const lenSq = dx * dx + dy * dy;
  if (lenSq === 0) {
    return Math.hypot(px - p0.x, py - p0.y) <= tolerance;
  }
  const t = Math.max(0, Math.min(1, ((px - p0.x) * dx + (py - p0.y) * dy) / lenSq));
  const projX = p0.x + t * dx;
  const projY = p0.y + t * dy;
  return Math.hypot(px - projX, py - projY) <= tolerance;
}

/**
 * Finds the wire closest to world coordinates (wx, wy) within tolerance.
 */
export function findWireAt(
  wx: number,
  wy: number,
  wires: Wire[],
  instances: CircuitInstance[],
  library?: Map<string, UserComponent>,
  tolerance = 8
): Wire | undefined {
  const instMap = new Map<string, CircuitInstance>(instances.map((i) => [i.id, i]));
  // Search in reverse order (top-most wire first)
  for (let i = wires.length - 1; i >= 0; i--) {
    const wire = wires[i]!;
    const fromInst = instMap.get(wire.from.instanceId);
    const toInst = instMap.get(wire.to.instanceId);
    if (!fromInst || !toInst) continue;

    const startPos = getPinCanvasPosition(fromInst, wire.from.pinId, library);
    const endPos = getPinCanvasPosition(toInst, wire.to.pinId, library);
    const route = calculateOrthogonalRoute(startPos, endPos, 20);

    for (let k = 0; k < route.length - 1; k++) {
      if (isPointNearSegment(wx, wy, route[k]!, route[k + 1]!, tolerance)) {
        return wire;
      }
    }
  }
  return undefined;
}
