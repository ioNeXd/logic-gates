import type { LogicValue } from '../model/types';
import type { CompiledTransistor, CompiledDriver, DiagnosticLog, SimulationResult } from './types';
import { DisjointSetUnion } from './dsu';

export interface SimulatorOptions {
  maxIterations?: number;
}

export class SwitchLevelSimulator {
  private netCount: number;
  private transistors: CompiledTransistor[];
  private drivers: CompiledDriver[];
  private currentNetValues: LogicValue[];
  private logs: DiagnosticLog[] = [];
  private maxIterations: number;

  constructor(
    netCount: number,
    transistors: CompiledTransistor[] = [],
    drivers: CompiledDriver[] = [],
    options: SimulatorOptions = {}
  ) {
    this.netCount = netCount;
    this.transistors = transistors;
    this.drivers = drivers;
    this.currentNetValues = new Array<LogicValue>(netCount).fill('Z');
    this.maxIterations = options.maxIterations ?? 50;
  }

  /**
   * Set or update drivers in the circuit (e.g. toggle switch or push button).
   */
  setDrivers(drivers: CompiledDriver[]): void {
    this.drivers = drivers;
  }

  /**
   * Update an existing driver's value by ID.
   */
  setDriverValue(driverId: string, value: '0' | '1'): void {
    const driver = this.drivers.find((d) => d.id === driverId);
    if (driver) {
      driver.value = value;
    }
  }

  /**
   * Directly set or override current net values (useful for step-by-step or warm start).
   */
  setNetValues(values: LogicValue[]): void {
    if (values.length !== this.netCount) {
      throw new Error(`Expected ${this.netCount} net values, got ${values.length}`);
    }
    this.currentNetValues = [...values];
  }

  getNetValues(): LogicValue[] {
    return [...this.currentNetValues];
  }

  getLogs(): DiagnosticLog[] {
    return [...this.logs];
  }

  clearLogs(): void {
    this.logs = [];
  }

  private addLog(
    step: number,
    level: 'info' | 'warn' | 'error',
    message: string,
    details?: Record<string, unknown>
  ): void {
    this.logs.push({ step, level, message, details });
  }

  /**
   * Executes a single simulation step.
   * Evaluates transistor conductance, merges connected nets, resolves group values.
   */
  step(currentIteration = 1): {
    nextNetValues: LogicValue[];
    conductingTransistorIds: string[];
    shortCircuitNets: number[];
    floatingNets: number[];
    changed: boolean;
  } {
    const dsu = new DisjointSetUnion(this.netCount);
    const conductingTransistorIds: string[] = [];

    // Step 1: determine which transistors are conducting
    for (const t of this.transistors) {
      const gateVal = this.currentNetValues[t.gateNet] ?? 'Z';

      let isConducting = false;
      if (t.type === 'nmos') {
        if (gateVal === '1') {
          isConducting = true;
        } else if (gateVal === 'Z' || gateVal === 'X') {
          this.addLog(
            currentIteration,
            'warn',
            `NMOS ${t.id} gate is in '${gateVal}' state; not conducting.`,
            { transistorId: t.id, gateNet: t.gateNet, state: gateVal }
          );
        }
      } else {
        // PMOS
        if (gateVal === '0') {
          isConducting = true;
        } else if (gateVal === 'Z' || gateVal === 'X') {
          this.addLog(
            currentIteration,
            'warn',
            `PMOS ${t.id} gate is in '${gateVal}' state; not conducting.`,
            { transistorId: t.id, gateNet: t.gateNet, state: gateVal }
          );
        }
      }

      if (isConducting) {
        conductingTransistorIds.push(t.id);
        dsu.union(t.sourceNet, t.drainNet);
      }
    }

    // Step 2: identify root drivers for each merged group
    const groupPower = new Uint8Array(this.netCount);
    const groupGround = new Uint8Array(this.netCount);

    for (const d of this.drivers) {
      if (d.net < 0 || d.net >= this.netCount) continue;
      const root = dsu.find(d.net);
      if (d.value === '1') {
        groupPower[root] = 1;
      } else if (d.value === '0') {
        groupGround[root] = 1;
      }
    }

    // Step 3: assign resolved values to each net
    const nextNetValues: LogicValue[] = new Array<LogicValue>(this.netCount);
    const shortCircuitNets: number[] = [];
    const floatingNets: number[] = [];

    for (let net = 0; net < this.netCount; net++) {
      const root = dsu.find(net);
      const hasPower = groupPower[root] === 1;
      const hasGround = groupGround[root] === 1;

      let val: LogicValue;
      if (hasPower && hasGround) {
        val = 'X';
        shortCircuitNets.push(net);
      } else if (hasPower) {
        val = '1';
      } else if (hasGround) {
        val = '0';
      } else {
        val = 'Z';
        floatingNets.push(net);
      }
      nextNetValues[net] = val;
    }

    if (shortCircuitNets.length > 0) {
      this.addLog(
        currentIteration,
        'error',
        `Short-circuit conflict (X) detected across ${shortCircuitNets.length} net(s).`,
        { nets: shortCircuitNets }
      );
    }

    // Step 4: check if net values changed
    let changed = false;
    for (let i = 0; i < this.netCount; i++) {
      if (this.currentNetValues[i] !== nextNetValues[i]) {
        changed = true;
        break;
      }
    }

    this.currentNetValues = nextNetValues;

    return {
      nextNetValues,
      conductingTransistorIds,
      shortCircuitNets,
      floatingNets,
      changed
    };
  }

  /**
   * Run simulation iteratively until stabilization or maximum iterations reached.
   */
  evaluate(): SimulationResult {
    let iteration = 0;
    let isStable = false;
    let lastConducting: string[] = [];
    let lastShortCircuits: number[] = [];
    let lastFloating: number[] = [];

    while (iteration < this.maxIterations) {
      iteration++;
      const stepRes = this.step(iteration);
      lastConducting = stepRes.conductingTransistorIds;
      lastShortCircuits = stepRes.shortCircuitNets;
      lastFloating = stepRes.floatingNets;

      if (!stepRes.changed) {
        isStable = true;
        this.addLog(iteration, 'info', `Circuit stabilized cleanly in ${iteration} iteration(s).`);
        break;
      }
    }

    if (!isStable) {
      this.addLog(
        iteration,
        'warn',
        `Circuit did not stabilize within ${this.maxIterations} iterations. Oscillation or feedback loop detected.`
      );
    }

    return {
      netValues: [...this.currentNetValues],
      isStable,
      iterations: iteration,
      conductingTransistors: lastConducting,
      shortCircuits: lastShortCircuits,
      floatingNets: lastFloating,
      logs: [...this.logs]
    };
  }
}
