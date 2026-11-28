import type { CircuitInstance, UserComponent } from '../../model';

export const FAST_DOUBLE_CLICK_MS = 220;
export const FAST_DOUBLE_CLICK_MAX_DIST_PX = 6;

export interface ClickRecord {
  instanceId: string;
  time: number;
  x: number;
  y: number;
}

/**
 * Evaluates a stationary left-click release on an instance.
 * Never triggers label editing on double-click; only returns `componentId` to open
 * when the instance is a `comp:*` with an internal circuit and two clicks occur within
 * `FAST_DOUBLE_CLICK_MS` (very fast double-click).
 */
export function evaluateInstanceFastDoubleClick(
  inst: CircuitInstance,
  prevClick: ClickRecord | null,
  nowMs: number,
  clientX: number,
  clientY: number,
  hasDragged: boolean,
  library?: Map<string, UserComponent>
): { nextClick: ClickRecord | null; openComponentId?: string } {
  if (hasDragged || !inst.type.startsWith('comp:')) {
    return { nextClick: null };
  }

  const compId = inst.type.slice('comp:'.length);
  const compDef = library?.get(compId);
  const hasInnerCircuit =
    !!compDef && Array.isArray(compDef.circuit?.instances) && compDef.circuit.instances.length > 0;

  if (!hasInnerCircuit) {
    return { nextClick: null };
  }

  if (
    prevClick &&
    prevClick.instanceId === inst.id &&
    nowMs - prevClick.time >= 0 &&
    nowMs - prevClick.time <= FAST_DOUBLE_CLICK_MS &&
    Math.hypot(clientX - prevClick.x, clientY - prevClick.y) <= FAST_DOUBLE_CLICK_MAX_DIST_PX
  ) {
    return { nextClick: null, openComponentId: compId };
  }

  return {
    nextClick: {
      instanceId: inst.id,
      time: nowMs,
      x: clientX,
      y: clientY
    }
  };
}
