import type { CircuitData, LogicValue, UserComponent } from '../model';
import { compileCircuit } from './compiler';
import { flattenCircuit } from './flatten';

export interface TruthTableRow {
  inputs: Record<string, LogicValue>;
  outputs: Record<string, LogicValue>;
}

export interface TruthTableResult {
  inputNames: string[];
  outputNames: string[];
  rows: TruthTableRow[];
  isFullyResolved: boolean;
}

/**
 * Automatically evaluates the complete truth table for a component or active circuit.
 * Supports hierarchical circuits containing user components / standard chips.
 */
export function generateTruthTable(
  component: UserComponent,
  library?: Map<string, UserComponent>
): TruthTableResult {
  const inPins = component.pins.filter((p) => p.direction === 'in');
  const outPins = component.pins.filter((p) => p.direction === 'out');

  const inputNames = inPins.map((p) => p.name || p.id);
  const outputNames = outPins.map((p) => p.name || p.id);

  if (inPins.length === 0 || inPins.length > 8) {
    // Return empty table if no inputs or too many inputs (more than 256 rows)
    return {
      inputNames,
      outputNames,
      rows: [],
      isFullyResolved: false
    };
  }

  const rowCount = 1 << inPins.length; // 2^N
  const rows: TruthTableRow[] = [];
  let isFullyResolved = true;

  for (let r = 0; r < rowCount; r++) {
    const inputMap: Record<string, LogicValue> = {};
    for (let i = 0; i < inPins.length; i++) {
      const bit: LogicValue = ((r >> (inPins.length - 1 - i)) & 1) === 1 ? '1' : '0';
      const pin = inPins[i]!;
      const key = pin.name || pin.id;
      inputMap[key] = bit;
      inputMap[pin.id] = bit;
    }

    // Clone circuit and configure input drivers
    const simCircuit: CircuitData = JSON.parse(JSON.stringify(component.circuit));

    // Update input switches / push buttons in circuit according to inputMap
    for (const inPin of inPins) {
      const bit = inputMap[inPin.id] ?? '0';
      const binaryBit: '0' | '1' = bit === '1' ? '1' : '0';
      const matchingInst = simCircuit.instances.find(
        (i) =>
          i.id === inPin.id ||
          i.label === inPin.id ||
          i.label === inPin.name ||
          (i.label && inPin.name && i.label.toLowerCase() === inPin.name.toLowerCase())
      );
      if (matchingInst) {
        if (matchingInst.type === 'prim:switch') {
          matchingInst.state = { value: binaryBit };
        } else if (matchingInst.type === 'prim:push_button') {
          matchingInst.state = { isPressed: binaryBit === '1', value: binaryBit };
        }
      }
    }

    // Flatten hierarchy if library has components
    let circuitToCompile: CircuitData = simCircuit;
    if (library && library.size > 0) {
      const hasSubComps = simCircuit.instances.some((i) => i.type.startsWith('comp:'));
      if (hasSubComps) {
        const flattened = flattenCircuit(simCircuit, library);
        circuitToCompile = {
          ...simCircuit,
          instances: flattened.flatInstances,
          wires: flattened.flatWires
        };
      }
    }

    const compiled = compileCircuit(circuitToCompile);
    const evalRes = compiled.evaluate();

    const outputMap: Record<string, LogicValue> = {};
    for (const outPin of outPins) {
      // Find instance matching output (LED or probe)
      const matchingInst = simCircuit.instances.find(
        (i) =>
          i.id === outPin.id ||
          i.label === outPin.id ||
          i.label === outPin.name ||
          (i.label && outPin.name && i.label.toLowerCase() === outPin.name.toLowerCase())
      );

      let val: LogicValue = 'Z';
      if (matchingInst) {
        val = evalRes.getPinValue(matchingInst.id, 'in');
      }

      const outKey = outPin.name || outPin.id;
      outputMap[outKey] = val;
      outputMap[outPin.id] = val;

      if (val === 'X' || val === 'Z') {
        isFullyResolved = false;
      }
    }

    rows.push({
      inputs: inputMap,
      outputs: outputMap
    });
  }

  return {
    inputNames,
    outputNames,
    rows,
    isFullyResolved
  };
}
