import type { CircuitData, LogicValue } from '../model';
import { DisjointSetUnion } from './dsu';
import { SwitchLevelSimulator } from './simulation';
import type { CompiledTransistor, CompiledDriver, SimulationResult } from './types';

export interface CompiledCircuit {
  simulator: SwitchLevelSimulator;
  pinToNet: Map<string, number>;
  netCount: number;
  evaluate: () => CompiledCircuitEvaluation;
  step: () => CompiledCircuitEvaluation;
  setDriverValue: (driverId: string, value: '0' | '1') => void;
}

export interface CompiledCircuitEvaluation {
  result: SimulationResult;
  getPinValue: (instanceId: string, pinId: string, bitIndex?: number) => LogicValue;
  getWireValue: (wireId: string) => LogicValue;
  pinValues: Record<string, LogicValue>;
  wireValues: Record<string, LogicValue>;
}

export function compileCircuit(
  circuit: CircuitData,
  initialNetValues?: LogicValue[]
): CompiledCircuit {
  // 1. Assign a unique integer identifier to every pin of every instance
  const pinKeyList: string[] = [];
  const pinKeyToIndex = new Map<string, number>();

  function registerPin(instanceId: string, pinId: string, bitIndex?: number): number {
    const key =
      bitIndex !== undefined ? `${instanceId}:${pinId}:${bitIndex}` : `${instanceId}:${pinId}`;
    let idx = pinKeyToIndex.get(key);
    if (idx === undefined) {
      idx = pinKeyList.length;
      pinKeyList.push(key);
      pinKeyToIndex.set(key, idx);
    }
    return idx;
  }

  // Pre-register all pins of all instances
  for (const inst of circuit.instances) {
    switch (inst.type) {
      case 'prim:vcc':
      case 'prim:gnd':
      case 'prim:switch':
      case 'prim:push_button':
      case 'prim:clock':
        registerPin(inst.id, 'out');
        break;
      case 'prim:led':
      case 'prim:probe':
        registerPin(inst.id, 'in');
        break;
      case 'prim:seven_segment':
        registerPin(inst.id, 'a');
        registerPin(inst.id, 'b');
        registerPin(inst.id, 'c');
        registerPin(inst.id, 'd');
        registerPin(inst.id, 'e');
        registerPin(inst.id, 'f');
        registerPin(inst.id, 'g');
        registerPin(inst.id, 'dp');
        break;
      case 'prim:nmos':
      case 'prim:pmos':
        registerPin(inst.id, 'gate');
        registerPin(inst.id, 'source');
        registerPin(inst.id, 'drain');
        break;
      case 'prim:bus_splitter':
      case 'prim:bus_joiner': {
        const width = inst.bitWidth || 4;
        for (let i = 0; i < width; i++) {
          registerPin(inst.id, 'bus', i);
          registerPin(inst.id, `bit${i}`);
        }
        break;
      }
    }
  }

  // Also register any pins referenced in wires (even if floating)
  for (const wire of circuit.wires) {
    const wWidth = wire.bitWidth || 1;
    if (wWidth > 1) {
      for (let i = 0; i < wWidth; i++) {
        const fromBit = wire.from.bitIndex !== undefined ? wire.from.bitIndex : i;
        const toBit = wire.to.bitIndex !== undefined ? wire.to.bitIndex : i;
        registerPin(wire.from.instanceId, wire.from.pinId, fromBit);
        registerPin(wire.to.instanceId, wire.to.pinId, toBit);
      }
    } else {
      registerPin(wire.from.instanceId, wire.from.pinId, wire.from.bitIndex);
      registerPin(wire.to.instanceId, wire.to.pinId, wire.to.bitIndex);
    }
  }

  const totalPins = pinKeyList.length;
  const dsu = new DisjointSetUnion(Math.max(totalPins, 1));

  // Connect internal bus tap pins in splitters and joiners:
  for (const inst of circuit.instances) {
    if (inst.type === 'prim:bus_splitter' || inst.type === 'prim:bus_joiner') {
      const width = inst.bitWidth || 4;
      for (let i = 0; i < width; i++) {
        const busKey = `${inst.id}:bus:${i}`;
        const bitKey = `${inst.id}:bit${i}`;
        const busIdx = pinKeyToIndex.get(busKey);
        const bitIdx = pinKeyToIndex.get(bitKey);
        if (busIdx !== undefined && bitIdx !== undefined) {
          dsu.union(busIdx, bitIdx);
        }
      }
    }
  }

  // 2. Merge pins connected by wires
  for (const wire of circuit.wires) {
    const wWidth = wire.bitWidth || 1;
    if (wWidth > 1) {
      for (let i = 0; i < wWidth; i++) {
        const fromBit = wire.from.bitIndex !== undefined ? wire.from.bitIndex : i;
        const toBit = wire.to.bitIndex !== undefined ? wire.to.bitIndex : i;
        const fromIdx = pinKeyToIndex.get(`${wire.from.instanceId}:${wire.from.pinId}:${fromBit}`);
        const toIdx = pinKeyToIndex.get(`${wire.to.instanceId}:${wire.to.pinId}:${toBit}`);
        if (fromIdx !== undefined && toIdx !== undefined) {
          dsu.union(fromIdx, toIdx);
        }
      }
    } else {
      const fromKey =
        wire.from.bitIndex !== undefined
          ? `${wire.from.instanceId}:${wire.from.pinId}:${wire.from.bitIndex}`
          : `${wire.from.instanceId}:${wire.from.pinId}`;
      const toKey =
        wire.to.bitIndex !== undefined
          ? `${wire.to.instanceId}:${wire.to.pinId}:${wire.to.bitIndex}`
          : `${wire.to.instanceId}:${wire.to.pinId}`;
      const fromIdx = pinKeyToIndex.get(fromKey);
      const toIdx = pinKeyToIndex.get(toKey);
      if (fromIdx !== undefined && toIdx !== undefined) {
        dsu.union(fromIdx, toIdx);
      }
    }
  }

  // 3. Map each DSU root to a compact netIndex (0..netCount-1)
  const rootToNetIndex = new Map<number, number>();
  let netCounter = 0;

  for (let pinIdx = 0; pinIdx < totalPins; pinIdx++) {
    const root = dsu.find(pinIdx);
    if (!rootToNetIndex.has(root)) {
      rootToNetIndex.set(root, netCounter++);
    }
  }

  const pinToNet = new Map<string, number>();
  for (let pinIdx = 0; pinIdx < totalPins; pinIdx++) {
    const root = dsu.find(pinIdx);
    const net = rootToNetIndex.get(root)!;
    pinToNet.set(pinKeyList[pinIdx]!, net);
  }

  const netCount = Math.max(netCounter, 1);

  // 4. Build drivers and transistors
  const drivers: CompiledDriver[] = [];
  const transistors: CompiledTransistor[] = [];

  for (const inst of circuit.instances) {
    switch (inst.type) {
      case 'prim:vcc': {
        const net = pinToNet.get(`${inst.id}:out`);
        if (net !== undefined) {
          drivers.push({ id: inst.id, net, value: '1', name: `VCC_${inst.id}` });
        }
        break;
      }
      case 'prim:gnd': {
        const net = pinToNet.get(`${inst.id}:out`);
        if (net !== undefined) {
          drivers.push({ id: inst.id, net, value: '0', name: `GND_${inst.id}` });
        }
        break;
      }
      case 'prim:switch': {
        const net = pinToNet.get(`${inst.id}:out`);
        if (net !== undefined) {
          const val = inst.state?.value === '1' ? '1' : '0';
          drivers.push({ id: inst.id, net, value: val, name: `Switch_${inst.id}` });
        }
        break;
      }
      case 'prim:push_button': {
        const net = pinToNet.get(`${inst.id}:out`);
        if (net !== undefined) {
          const val = inst.state?.isPressed ? '1' : '0';
          drivers.push({ id: inst.id, net, value: val, name: `Button_${inst.id}` });
        }
        break;
      }
      case 'prim:clock': {
        const net = pinToNet.get(`${inst.id}:out`);
        if (net !== undefined) {
          const val = inst.state?.value === '1' ? '1' : '0';
          drivers.push({ id: inst.id, net, value: val, name: `Clock_${inst.id}` });
        }
        break;
      }
      case 'prim:nmos':
      case 'prim:pmos': {
        const gateNet = pinToNet.get(`${inst.id}:gate`);
        const sourceNet = pinToNet.get(`${inst.id}:source`);
        const drainNet = pinToNet.get(`${inst.id}:drain`);
        if (gateNet !== undefined && sourceNet !== undefined && drainNet !== undefined) {
          transistors.push({
            id: inst.id,
            type: inst.type === 'prim:nmos' ? 'nmos' : 'pmos',
            gateNet,
            sourceNet,
            drainNet
          });
        }
        break;
      }
    }
  }

  const simulator = new SwitchLevelSimulator(netCount, transistors, drivers);
  if (initialNetValues && initialNetValues.length === netCount) {
    simulator.setNetValues(initialNetValues);
  }

  function createEvaluation(result: SimulationResult): CompiledCircuitEvaluation {
    const pinValues: Record<string, LogicValue> = {};
    for (const [key, netIdx] of pinToNet.entries()) {
      pinValues[key] = result.netValues[netIdx] ?? 'Z';
    }

    const wireValues: Record<string, LogicValue> = {};
    for (const wire of circuit.wires) {
      const wWidth = wire.bitWidth || 1;
      if (wWidth > 1) {
        let hasConflict = false;
        let has1 = false;
        let has0 = false;
        for (let i = 0; i < wWidth; i++) {
          const key =
            wire.from.bitIndex !== undefined
              ? `${wire.from.instanceId}:${wire.from.pinId}:${wire.from.bitIndex}`
              : `${wire.from.instanceId}:${wire.from.pinId}:${i}`;
          const netIdx = pinToNet.get(key);
          const val = netIdx !== undefined ? result.netValues[netIdx] : 'Z';
          if (val === 'X') hasConflict = true;
          if (val === '1') has1 = true;
          if (val === '0') has0 = true;
        }
        wireValues[wire.id] = hasConflict ? 'X' : has1 && !has0 ? '1' : !has1 && has0 ? '0' : 'Z';
      } else {
        const key =
          wire.from.bitIndex !== undefined
            ? `${wire.from.instanceId}:${wire.from.pinId}:${wire.from.bitIndex}`
            : `${wire.from.instanceId}:${wire.from.pinId}`;
        const netIdx = pinToNet.get(key);
        wireValues[wire.id] = netIdx !== undefined ? (result.netValues[netIdx] ?? 'Z') : 'Z';
      }
    }

    return {
      result,
      getPinValue: (instanceId: string, pinId: string, bitIndex?: number) => {
        const key =
          bitIndex !== undefined ? `${instanceId}:${pinId}:${bitIndex}` : `${instanceId}:${pinId}`;
        const net = pinToNet.get(key);
        return net !== undefined ? (result.netValues[net] ?? 'Z') : 'Z';
      },
      getWireValue: (wireId: string) => wireValues[wireId] ?? 'Z',
      pinValues,
      wireValues
    };
  }

  return {
    simulator,
    pinToNet,
    netCount,
    setDriverValue: (driverId: string, value: '0' | '1') => {
      simulator.setDriverValue(driverId, value);
    },
    evaluate: () => {
      const result = simulator.evaluate();
      return createEvaluation(result);
    },
    step: () => {
      const stepRes = simulator.step();
      const simResult: SimulationResult = {
        isStable: !stepRes.changed,
        iterations: 1,
        netValues: stepRes.nextNetValues,
        conductingTransistors: stepRes.conductingTransistorIds,
        shortCircuits: stepRes.shortCircuitNets,
        floatingNets: stepRes.floatingNets,
        logs: []
      };
      return createEvaluation(simResult);
    }
  };
}
