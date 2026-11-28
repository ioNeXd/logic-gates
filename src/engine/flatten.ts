import type { CircuitData, CircuitInstance, UserComponent, Wire } from '../model';

export interface FlattenOptions {
  library: Map<string, UserComponent>;
}

/**
 * Recursively flattens a hierarchical circuit containing user components
 * into a single flat circuit with only primitives and wires.
 * Detects and prevents circular / self-referential inclusions.
 */
export function flattenCircuit(
  circuit: CircuitData,
  library: Map<string, UserComponent>,
  ancestorChain: Set<string> = new Set(),
  prefix = ''
): { flatInstances: CircuitInstance[]; flatWires: Wire[] } {
  const flatInstances: CircuitInstance[] = [];
  const flatWires: Wire[] = [];

  const compInstanceMap = new Map<string, { compDef: UserComponent; subPrefix: string }>();

  for (const inst of circuit.instances) {
    if (inst.type.startsWith('comp:')) {
      const compId = inst.type.replace('comp:', '');
      if (ancestorChain.has(compId)) {
        throw new Error(
          `Circular reference detected: Component '${compId}' contains itself in its hierarchy.`
        );
      }

      const componentDef = library.get(compId);
      if (!componentDef) {
        throw new Error(`Component definition for '${compId}' not found in library.`);
      }

      // Add to ancestor chain for recursive check
      const nextChain = new Set(ancestorChain);
      nextChain.add(compId);

      const subPrefix = `${prefix}${inst.id}/`;
      compInstanceMap.set(inst.id, { compDef: componentDef, subPrefix });

      const subFlattened = flattenCircuit(componentDef.circuit, library, nextChain, subPrefix);

      flatInstances.push(...subFlattened.flatInstances);
      flatWires.push(...subFlattened.flatWires);
    } else {
      // If sub-flattening into a parent circuit, skip internal input switches/buttons
      // so they do not conflict with external driving signals!
      if (prefix !== '' && (inst.type === 'prim:switch' || inst.type === 'prim:push_button')) {
        continue;
      }

      // Primitive instance
      flatInstances.push({
        ...inst,
        id: `${prefix}${inst.id}`
      });
    }
  }

  // Helper to resolve an endpoint that may connect to a component boundary pin
  function resolveEndpoint(endpoint: { instanceId: string; pinId: string; bitIndex?: number }) {
    const compEntry = compInstanceMap.get(endpoint.instanceId);
    if (!compEntry) {
      return {
        instanceId: `${prefix}${endpoint.instanceId}`,
        pinId: endpoint.pinId,
        bitIndex: endpoint.bitIndex
      };
    }

    const { compDef, subPrefix } = compEntry;
    // Check if component's internal circuit has an instance matching this pin
    const internalInst = compDef.circuit.instances.find(
      (i) => i.id === endpoint.pinId || i.label === endpoint.pinId
    );

    if (internalInst) {
      if (internalInst.type === 'prim:switch' || internalInst.type === 'prim:push_button') {
        return {
          instanceId: `${subPrefix}${internalInst.id}`,
          pinId: 'out',
          bitIndex: endpoint.bitIndex
        };
      }
      if (
        internalInst.type === 'prim:led' ||
        internalInst.type === 'prim:probe' ||
        internalInst.type === 'prim:seven_segment'
      ) {
        return {
          instanceId: `${subPrefix}${internalInst.id}`,
          pinId: 'in',
          bitIndex: endpoint.bitIndex
        };
      }
    }

    // Default pin node (matches internal wires connecting to the pinId directly)
    return {
      instanceId: `${subPrefix}${endpoint.pinId}`,
      pinId: endpoint.pinId,
      bitIndex: endpoint.bitIndex
    };
  }

  // Map wires, adjusting endpoints if they connect to/from component pins
  for (const wire of circuit.wires) {
    flatWires.push({
      ...wire,
      id: `${prefix}${wire.id}`,
      from: resolveEndpoint(wire.from),
      to: resolveEndpoint(wire.to)
    });
  }

  return { flatInstances, flatWires };
}
