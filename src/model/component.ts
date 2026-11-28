import type { CircuitData } from './circuit';
import type { PinDirection } from './types';

export type SymbolShape =
  | 'ansi-and'
  | 'ansi-or'
  | 'ansi-not'
  | 'ansi-nand'
  | 'ansi-nor'
  | 'ansi-xor'
  | 'ansi-xnor'
  | 'chip';

export interface ComponentPin {
  id: string;
  name: string;
  direction: PinDirection;
  /** Relative offset or index along the left or right edge */
  edgeIndex: number;
  /** Width in bits (default 1, > 1 for multi-bit bus pin) */
  bitWidth?: number;
}

export interface UserComponent {
  schemaVersion: number;
  id: string;
  name: string;
  category: string;
  description?: string;
  symbolShape: SymbolShape;
  pins: ComponentPin[];
  circuit: CircuitData;
}

/**
 * Detects whether a component name corresponds to an ANSI standard logic gate.
 */
export function detectSymbolShape(name: string): SymbolShape {
  const norm = name.trim().toUpperCase();
  switch (norm) {
    case 'AND':
    case 'PORTA AND':
    case 'AND GATE':
      return 'ansi-and';
    case 'OR':
    case 'PORTA OR':
    case 'OR GATE':
      return 'ansi-or';
    case 'NOT':
    case 'INVERSOR':
    case 'INVERTER':
    case 'PORTA NOT':
      return 'ansi-not';
    case 'NAND':
    case 'PORTA NAND':
      return 'ansi-nand';
    case 'NOR':
    case 'PORTA NOR':
      return 'ansi-nor';
    case 'XOR':
    case 'PORTA XOR':
      return 'ansi-xor';
    case 'XNOR':
    case 'PORTA XNOR':
      return 'ansi-xnor';
    default:
      return 'chip';
  }
}
