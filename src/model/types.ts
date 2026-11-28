/**
 * Logic signal levels in a 4-state switch-level simulation.
 * - '0': Low / Ground (GND)
 * - '1': High / Power (VCC)
 * - 'Z': High-impedance / Floating / Disconnected
 * - 'X': Conflict / Short-circuit / Undefined
 */
export type LogicValue = '0' | '1' | 'Z' | 'X';

/**
 * Built-in primitive types.
 * Pure logic primitives: VCC, GND, NMOS, PMOS.
 * Interaction primitives: switch, push button, LED, probe, clock.
 * Logic gates (AND, OR, NOT...) are NEVER primitives.
 */
export type PrimitiveType =
  | 'prim:vcc'
  | 'prim:gnd'
  | 'prim:nmos'
  | 'prim:pmos'
  | 'prim:switch'
  | 'prim:push_button'
  | 'prim:led'
  | 'prim:probe'
  | 'prim:clock'
  | 'prim:seven_segment'
  | 'prim:bus_splitter'
  | 'prim:bus_joiner';

export type PinDirection = 'in' | 'out' | 'inout';

export interface PinDefinition {
  id: string;
  name: string;
  direction: PinDirection;
  bitWidth?: number;
}

export interface PrimitiveDefinition {
  type: PrimitiveType;
  name: string;
  pins: PinDefinition[];
}

export const PRIMITIVE_DEFINITIONS: Record<PrimitiveType, PrimitiveDefinition> = {
  'prim:vcc': {
    type: 'prim:vcc',
    name: 'VCC',
    pins: [{ id: 'out', name: 'VCC', direction: 'out' }]
  },
  'prim:gnd': {
    type: 'prim:gnd',
    name: 'GND',
    pins: [{ id: 'out', name: 'GND', direction: 'out' }]
  },
  'prim:nmos': {
    type: 'prim:nmos',
    name: 'NMOS Transistor',
    pins: [
      { id: 'gate', name: 'Gate (Control)', direction: 'in' },
      { id: 'source', name: 'Source', direction: 'inout' },
      { id: 'drain', name: 'Drain', direction: 'inout' }
    ]
  },
  'prim:pmos': {
    type: 'prim:pmos',
    name: 'PMOS Transistor',
    pins: [
      { id: 'gate', name: 'Gate (Control)', direction: 'in' },
      { id: 'source', name: 'Source', direction: 'inout' },
      { id: 'drain', name: 'Drain', direction: 'inout' }
    ]
  },
  'prim:switch': {
    type: 'prim:switch',
    name: 'Toggle Switch',
    pins: [{ id: 'out', name: 'Out', direction: 'out' }]
  },
  'prim:push_button': {
    type: 'prim:push_button',
    name: 'Push Button',
    pins: [{ id: 'out', name: 'Out', direction: 'out' }]
  },
  'prim:led': {
    type: 'prim:led',
    name: 'LED',
    pins: [{ id: 'in', name: 'In', direction: 'in' }]
  },
  'prim:probe': {
    type: 'prim:probe',
    name: 'Digital Probe',
    pins: [{ id: 'in', name: 'In', direction: 'in' }]
  },
  'prim:clock': {
    type: 'prim:clock',
    name: 'Clock Generator',
    pins: [{ id: 'out', name: 'Out', direction: 'out' }]
  },
  'prim:seven_segment': {
    type: 'prim:seven_segment',
    name: '7-Segment Display',
    pins: [
      { id: 'a', name: 'A (Top)', direction: 'in' },
      { id: 'b', name: 'B (Top Right)', direction: 'in' },
      { id: 'c', name: 'C (Bottom Right)', direction: 'in' },
      { id: 'd', name: 'D (Bottom)', direction: 'in' },
      { id: 'e', name: 'E (Bottom Left)', direction: 'in' },
      { id: 'f', name: 'F (Top Left)', direction: 'in' },
      { id: 'g', name: 'G (Middle)', direction: 'in' },
      { id: 'dp', name: 'DP / Minus (-)', direction: 'in' }
    ]
  },
  'prim:bus_splitter': {
    type: 'prim:bus_splitter',
    name: 'Bus Splitter',
    pins: [
      { id: 'bus', name: 'Bus In', direction: 'in', bitWidth: 4 },
      { id: 'bit0', name: 'Bit 0', direction: 'out' },
      { id: 'bit1', name: 'Bit 1', direction: 'out' },
      { id: 'bit2', name: 'Bit 2', direction: 'out' },
      { id: 'bit3', name: 'Bit 3', direction: 'out' }
    ]
  },
  'prim:bus_joiner': {
    type: 'prim:bus_joiner',
    name: 'Bus Joiner',
    pins: [
      { id: 'bit0', name: 'Bit 0', direction: 'in' },
      { id: 'bit1', name: 'Bit 1', direction: 'in' },
      { id: 'bit2', name: 'Bit 2', direction: 'in' },
      { id: 'bit3', name: 'Bit 3', direction: 'in' },
      { id: 'bus', name: 'Bus Out', direction: 'out', bitWidth: 4 }
    ]
  }
};
