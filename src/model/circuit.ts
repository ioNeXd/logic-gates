import type { PrimitiveType, LogicValue } from './types';

export interface PinEndpoint {
  instanceId: string;
  pinId: string;
  bitIndex?: number;
}

export interface Wire {
  id: string;
  from: PinEndpoint;
  to: PinEndpoint;
  /** Width in bits: 1 for single wire, > 1 for multi-bit bus */
  bitWidth?: number;
  /** Optional custom orthogonal route waypoints */
  waypoints?: Array<{ x: number; y: number }>;
}

export type InstanceType = PrimitiveType | `comp:${string}`;

export interface CircuitInstance {
  id: string;
  type: InstanceType;
  x: number;
  y: number;
  rotation: 0 | 90 | 180 | 270;
  label?: string;
  /** Multi-bit width for bus splitters/joiners (e.g. 2, 4, 8) */
  bitWidth?: number;
  /** Optional grouping for numerical decimal display (e.g. 'A', 'B', 'RESULT') */
  bitGroup?: string;
  /** Internal interactive state, e.g. switch on/off */
  state?: {
    value?: '0' | '1';
    isPressed?: boolean;
    busValues?: LogicValue[];
  };
}

export interface CircuitData {
  schemaVersion: number;
  id: string;
  name: string;
  description?: string;
  instances: CircuitInstance[];
  wires: Wire[];
}

export interface CircuitStateSnapshot {
  netValues: Record<string, LogicValue>;
  conductingTransistorIds: string[];
  shortCircuitNets: number[];
}
