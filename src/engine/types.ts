import type { LogicValue } from '../model/types';

export type TransistorType = 'nmos' | 'pmos';

export interface CompiledTransistor {
  id: string;
  type: TransistorType;
  gateNet: number;
  sourceNet: number;
  drainNet: number;
}

export interface CompiledDriver {
  id: string;
  net: number;
  value: '0' | '1';
  name: string;
}

export interface DiagnosticLog {
  step: number;
  level: 'info' | 'warn' | 'error';
  message: string;
  details?: Record<string, unknown>;
}

export interface SimulationResult {
  /** Array of resolved logic values per net index */
  netValues: LogicValue[];
  /** Whether the circuit reached a stable state */
  isStable: boolean;
  /** Number of iterations executed */
  iterations: number;
  /** IDs of transistors currently conducting */
  conductingTransistors: string[];
  /** Net indices suffering from short circuit (both VCC and GND) */
  shortCircuits: number[];
  /** Net indices that are floating with no active drivers */
  floatingNets: number[];
  /** Diagnostic log history */
  logs: DiagnosticLog[];
}
