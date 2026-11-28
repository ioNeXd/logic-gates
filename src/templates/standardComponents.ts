import type { UserComponent } from '../model';

export const STANDARD_USER_COMPONENTS: UserComponent[] = [
  // ==========================================
  // 1. CMOS INVERTER (NOT)
  // ==========================================
  {
    schemaVersion: 1,
    id: 'comp_not',
    name: 'NOT',
    category: 'Portas Lógicas',
    description: 'Porta NOT (Inversor CMOS)',
    symbolShape: 'ansi-not',
    pins: [
      { id: 'in', name: 'A', direction: 'in', edgeIndex: 0 },
      { id: 'out', name: 'OUT', direction: 'out', edgeIndex: 0 }
    ],
    circuit: {
      schemaVersion: 1,
      id: 'circ_comp_not',
      name: 'NOT Gate (CMOS Inverter)',
      instances: [
        {
          id: 'in',
          type: 'prim:switch',
          x: 60,
          y: 200,
          rotation: 0,
          state: { value: '0' },
          label: 'A'
        },
        { id: 'vcc', type: 'prim:vcc', x: 200, y: 60, rotation: 0 },
        { id: 'pmos', type: 'prim:pmos', x: 200, y: 140, rotation: 0 },
        { id: 'nmos', type: 'prim:nmos', x: 200, y: 260, rotation: 0 },
        { id: 'gnd', type: 'prim:gnd', x: 200, y: 340, rotation: 0 },
        { id: 'out', type: 'prim:led', x: 340, y: 200, rotation: 0, label: 'OUT' }
      ],
      wires: [
        {
          id: 'w1',
          from: { instanceId: 'vcc', pinId: 'out' },
          to: { instanceId: 'pmos', pinId: 'source' }
        },
        {
          id: 'w2',
          from: { instanceId: 'gnd', pinId: 'out' },
          to: { instanceId: 'nmos', pinId: 'source' }
        },
        {
          id: 'w3',
          from: { instanceId: 'in', pinId: 'out' },
          to: { instanceId: 'pmos', pinId: 'gate' }
        },
        {
          id: 'w4',
          from: { instanceId: 'in', pinId: 'out' },
          to: { instanceId: 'nmos', pinId: 'gate' }
        },
        {
          id: 'w5',
          from: { instanceId: 'pmos', pinId: 'drain' },
          to: { instanceId: 'nmos', pinId: 'drain' }
        },
        {
          id: 'w6',
          from: { instanceId: 'pmos', pinId: 'drain' },
          to: { instanceId: 'out', pinId: 'in' }
        }
      ]
    }
  },

  // ==========================================
  // 2. CMOS AND GATE (PURE TRANSISTORS)
  // ==========================================
  {
    schemaVersion: 1,
    id: 'comp_and',
    name: 'AND',
    category: 'Portas Lógicas',
    description: 'Porta AND CMOS construída diretamente com transistores',
    symbolShape: 'ansi-and',
    pins: [
      { id: 'in1', name: 'A', direction: 'in', edgeIndex: 0 },
      { id: 'in2', name: 'B', direction: 'in', edgeIndex: 1 },
      { id: 'out', name: 'OUT', direction: 'out', edgeIndex: 0 }
    ],
    circuit: {
      schemaVersion: 1,
      id: 'circ_comp_and',
      name: 'CMOS AND Gate',
      instances: [
        {
          id: 'in1',
          type: 'prim:switch',
          x: 40,
          y: 140,
          rotation: 0,
          state: { value: '0' },
          label: 'A'
        },
        {
          id: 'in2',
          type: 'prim:switch',
          x: 40,
          y: 240,
          rotation: 0,
          state: { value: '0' },
          label: 'B'
        },
        { id: 'vcc', type: 'prim:vcc', x: 220, y: 60, rotation: 0 },
        { id: 'pmos1', type: 'prim:pmos', x: 160, y: 140, rotation: 0 },
        { id: 'pmos2', type: 'prim:pmos', x: 280, y: 140, rotation: 0 },
        { id: 'nmos1', type: 'prim:nmos', x: 220, y: 240, rotation: 0 },
        { id: 'nmos2', type: 'prim:nmos', x: 220, y: 340, rotation: 0 },
        { id: 'gnd', type: 'prim:gnd', x: 220, y: 420, rotation: 0 },
        { id: 'pmos_inv', type: 'prim:pmos', x: 380, y: 160, rotation: 0 },
        { id: 'nmos_inv', type: 'prim:nmos', x: 380, y: 300, rotation: 0 },
        { id: 'out', type: 'prim:led', x: 480, y: 230, rotation: 0, label: 'OUT' }
      ],
      wires: [
        {
          id: 'w1',
          from: { instanceId: 'vcc', pinId: 'out' },
          to: { instanceId: 'pmos1', pinId: 'source' }
        },
        {
          id: 'w2',
          from: { instanceId: 'vcc', pinId: 'out' },
          to: { instanceId: 'pmos2', pinId: 'source' }
        },
        {
          id: 'w3',
          from: { instanceId: 'vcc', pinId: 'out' },
          to: { instanceId: 'pmos_inv', pinId: 'source' }
        },
        {
          id: 'w4',
          from: { instanceId: 'gnd', pinId: 'out' },
          to: { instanceId: 'nmos2', pinId: 'source' }
        },
        {
          id: 'w5',
          from: { instanceId: 'gnd', pinId: 'out' },
          to: { instanceId: 'nmos_inv', pinId: 'source' }
        },
        {
          id: 'w6',
          from: { instanceId: 'pmos1', pinId: 'drain' },
          to: { instanceId: 'pmos2', pinId: 'drain' }
        },
        {
          id: 'w7',
          from: { instanceId: 'pmos1', pinId: 'drain' },
          to: { instanceId: 'nmos1', pinId: 'drain' }
        },
        {
          id: 'w8',
          from: { instanceId: 'nmos1', pinId: 'source' },
          to: { instanceId: 'nmos2', pinId: 'drain' }
        },
        {
          id: 'w9',
          from: { instanceId: 'in1', pinId: 'out' },
          to: { instanceId: 'pmos1', pinId: 'gate' }
        },
        {
          id: 'w10',
          from: { instanceId: 'in1', pinId: 'out' },
          to: { instanceId: 'nmos1', pinId: 'gate' }
        },
        {
          id: 'w11',
          from: { instanceId: 'in2', pinId: 'out' },
          to: { instanceId: 'pmos2', pinId: 'gate' }
        },
        {
          id: 'w12',
          from: { instanceId: 'in2', pinId: 'out' },
          to: { instanceId: 'nmos2', pinId: 'gate' }
        },
        {
          id: 'w13',
          from: { instanceId: 'pmos1', pinId: 'drain' },
          to: { instanceId: 'pmos_inv', pinId: 'gate' }
        },
        {
          id: 'w14',
          from: { instanceId: 'pmos1', pinId: 'drain' },
          to: { instanceId: 'nmos_inv', pinId: 'gate' }
        },
        {
          id: 'w15',
          from: { instanceId: 'pmos_inv', pinId: 'drain' },
          to: { instanceId: 'nmos_inv', pinId: 'drain' }
        },
        {
          id: 'w16',
          from: { instanceId: 'pmos_inv', pinId: 'drain' },
          to: { instanceId: 'out', pinId: 'in' }
        }
      ]
    }
  },

  // ==========================================
  // 3. NAND GATE (AND + NOT)
  // ==========================================
  {
    schemaVersion: 1,
    id: 'comp_nand',
    name: 'NAND',
    category: 'Portas Lógicas',
    description: 'Porta NAND formada por AND e NOT',
    symbolShape: 'ansi-nand',
    pins: [
      { id: 'in1', name: 'A', direction: 'in', edgeIndex: 0 },
      { id: 'in2', name: 'B', direction: 'in', edgeIndex: 1 },
      { id: 'out', name: 'OUT', direction: 'out', edgeIndex: 0 }
    ],
    circuit: {
      schemaVersion: 1,
      id: 'circ_comp_nand',
      name: 'NAND Gate',
      instances: [
        {
          id: 'in1',
          type: 'prim:switch',
          x: 40,
          y: 120,
          rotation: 0,
          state: { value: '0' },
          label: 'A'
        },
        {
          id: 'in2',
          type: 'prim:switch',
          x: 40,
          y: 180,
          rotation: 0,
          state: { value: '0' },
          label: 'B'
        },
        { id: 'and', type: 'comp:comp_and', x: 220, y: 150, rotation: 0 },
        { id: 'not', type: 'comp:comp_not', x: 380, y: 150, rotation: 0 },
        { id: 'out', type: 'prim:led', x: 500, y: 150, rotation: 0, label: 'OUT' }
      ],
      wires: [
        {
          id: 'w1',
          from: { instanceId: 'in1', pinId: 'out' },
          to: { instanceId: 'and', pinId: 'in1' }
        },
        {
          id: 'w2',
          from: { instanceId: 'in2', pinId: 'out' },
          to: { instanceId: 'and', pinId: 'in2' }
        },
        {
          id: 'w3',
          from: { instanceId: 'and', pinId: 'out' },
          to: { instanceId: 'not', pinId: 'in' }
        },
        {
          id: 'w4',
          from: { instanceId: 'not', pinId: 'out' },
          to: { instanceId: 'out', pinId: 'in' }
        }
      ]
    }
  },

  // ==========================================
  // 4. OR GATE (NOT + NOT + NAND)
  // ==========================================
  {
    schemaVersion: 1,
    id: 'comp_or',
    name: 'OR',
    category: 'Portas Lógicas',
    description: 'Porta OR formada por NOT, NOT e NAND (De Morgan)',
    symbolShape: 'ansi-or',
    pins: [
      { id: 'in1', name: 'A', direction: 'in', edgeIndex: 0 },
      { id: 'in2', name: 'B', direction: 'in', edgeIndex: 1 },
      { id: 'out', name: 'OUT', direction: 'out', edgeIndex: 0 }
    ],
    circuit: {
      schemaVersion: 1,
      id: 'circ_comp_or',
      name: 'OR Gate',
      instances: [
        {
          id: 'in1',
          type: 'prim:switch',
          x: 40,
          y: 120,
          rotation: 0,
          state: { value: '0' },
          label: 'A'
        },
        {
          id: 'in2',
          type: 'prim:switch',
          x: 40,
          y: 200,
          rotation: 0,
          state: { value: '0' },
          label: 'B'
        },
        { id: 'not1', type: 'comp:comp_not', x: 180, y: 120, rotation: 0 },
        { id: 'not2', type: 'comp:comp_not', x: 180, y: 200, rotation: 0 },
        { id: 'nand', type: 'comp:comp_nand', x: 340, y: 160, rotation: 0 },
        { id: 'out', type: 'prim:led', x: 480, y: 160, rotation: 0, label: 'OUT' }
      ],
      wires: [
        {
          id: 'w1',
          from: { instanceId: 'in1', pinId: 'out' },
          to: { instanceId: 'not1', pinId: 'in' }
        },
        {
          id: 'w2',
          from: { instanceId: 'in2', pinId: 'out' },
          to: { instanceId: 'not2', pinId: 'in' }
        },
        {
          id: 'w3',
          from: { instanceId: 'not1', pinId: 'out' },
          to: { instanceId: 'nand', pinId: 'in1' }
        },
        {
          id: 'w4',
          from: { instanceId: 'not2', pinId: 'out' },
          to: { instanceId: 'nand', pinId: 'in2' }
        },
        {
          id: 'w5',
          from: { instanceId: 'nand', pinId: 'out' },
          to: { instanceId: 'out', pinId: 'in' }
        }
      ]
    }
  },

  // ==========================================
  // 5. NOR GATE (OR + NOT)
  // ==========================================
  {
    schemaVersion: 1,
    id: 'comp_nor',
    name: 'NOR',
    category: 'Portas Lógicas',
    description: 'Porta NOR formada por OR e NOT',
    symbolShape: 'ansi-nor',
    pins: [
      { id: 'in1', name: 'A', direction: 'in', edgeIndex: 0 },
      { id: 'in2', name: 'B', direction: 'in', edgeIndex: 1 },
      { id: 'out', name: 'OUT', direction: 'out', edgeIndex: 0 }
    ],
    circuit: {
      schemaVersion: 1,
      id: 'circ_comp_nor',
      name: 'NOR Gate',
      instances: [
        {
          id: 'in1',
          type: 'prim:switch',
          x: 40,
          y: 120,
          rotation: 0,
          state: { value: '0' },
          label: 'A'
        },
        {
          id: 'in2',
          type: 'prim:switch',
          x: 40,
          y: 180,
          rotation: 0,
          state: { value: '0' },
          label: 'B'
        },
        { id: 'or', type: 'comp:comp_or', x: 220, y: 150, rotation: 0 },
        { id: 'not', type: 'comp:comp_not', x: 380, y: 150, rotation: 0 },
        { id: 'out', type: 'prim:led', x: 500, y: 150, rotation: 0, label: 'OUT' }
      ],
      wires: [
        {
          id: 'w1',
          from: { instanceId: 'in1', pinId: 'out' },
          to: { instanceId: 'or', pinId: 'in1' }
        },
        {
          id: 'w2',
          from: { instanceId: 'in2', pinId: 'out' },
          to: { instanceId: 'or', pinId: 'in2' }
        },
        {
          id: 'w3',
          from: { instanceId: 'or', pinId: 'out' },
          to: { instanceId: 'not', pinId: 'in' }
        },
        {
          id: 'w4',
          from: { instanceId: 'not', pinId: 'out' },
          to: { instanceId: 'out', pinId: 'in' }
        }
      ]
    }
  },

  // ==========================================
  // 6. XOR GATE (OR + NAND + AND)
  // ==========================================
  {
    schemaVersion: 1,
    id: 'comp_xor',
    name: 'XOR',
    category: 'Portas Lógicas',
    description: 'Porta XOR formada por OR, NAND e AND',
    symbolShape: 'ansi-xor',
    pins: [
      { id: 'in1', name: 'A', direction: 'in', edgeIndex: 0 },
      { id: 'in2', name: 'B', direction: 'in', edgeIndex: 1 },
      { id: 'out', name: 'OUT', direction: 'out', edgeIndex: 0 }
    ],
    circuit: {
      schemaVersion: 1,
      id: 'circ_comp_xor',
      name: 'XOR Gate',
      instances: [
        {
          id: 'in1',
          type: 'prim:switch',
          x: 40,
          y: 100,
          rotation: 0,
          state: { value: '0' },
          label: 'A'
        },
        {
          id: 'in2',
          type: 'prim:switch',
          x: 40,
          y: 180,
          rotation: 0,
          state: { value: '0' },
          label: 'B'
        },
        { id: 'or', type: 'comp:comp_or', x: 220, y: 100, rotation: 0 },
        { id: 'nand', type: 'comp:comp_nand', x: 220, y: 200, rotation: 0 },
        { id: 'and', type: 'comp:comp_and', x: 380, y: 150, rotation: 0 },
        { id: 'out', type: 'prim:led', x: 500, y: 150, rotation: 0, label: 'OUT' }
      ],
      wires: [
        {
          id: 'w1',
          from: { instanceId: 'in1', pinId: 'out' },
          to: { instanceId: 'or', pinId: 'in1' }
        },
        {
          id: 'w2',
          from: { instanceId: 'in1', pinId: 'out' },
          to: { instanceId: 'nand', pinId: 'in1' }
        },
        {
          id: 'w3',
          from: { instanceId: 'in2', pinId: 'out' },
          to: { instanceId: 'or', pinId: 'in2' }
        },
        {
          id: 'w4',
          from: { instanceId: 'in2', pinId: 'out' },
          to: { instanceId: 'nand', pinId: 'in2' }
        },
        {
          id: 'w5',
          from: { instanceId: 'or', pinId: 'out' },
          to: { instanceId: 'and', pinId: 'in1' }
        },
        {
          id: 'w6',
          from: { instanceId: 'nand', pinId: 'out' },
          to: { instanceId: 'and', pinId: 'in2' }
        },
        {
          id: 'w7',
          from: { instanceId: 'and', pinId: 'out' },
          to: { instanceId: 'out', pinId: 'in' }
        }
      ]
    }
  },

  // ==========================================
  // 7. HALF ADDER
  // ==========================================
  {
    schemaVersion: 1,
    id: 'comp_half_adder',
    name: 'HALF ADDER',
    category: 'Aritmética',
    description: 'Meio Somador de 1 bit (Soma e Carry)',
    symbolShape: 'chip',
    pins: [
      { id: 'in1', name: 'A', direction: 'in', edgeIndex: 0 },
      { id: 'in2', name: 'B', direction: 'in', edgeIndex: 1 },
      { id: 'out1', name: 'SUM', direction: 'out', edgeIndex: 0 },
      { id: 'out2', name: 'CARRY', direction: 'out', edgeIndex: 1 }
    ],
    circuit: {
      schemaVersion: 1,
      id: 'circ_comp_half_adder',
      name: 'Half Adder',
      instances: [
        {
          id: 'in1',
          type: 'prim:switch',
          x: 40,
          y: 80,
          rotation: 0,
          state: { value: '0' },
          label: 'A'
        },
        {
          id: 'in2',
          type: 'prim:switch',
          x: 40,
          y: 160,
          rotation: 0,
          state: { value: '0' },
          label: 'B'
        },
        { id: 'xor', type: 'comp:comp_xor', x: 180, y: 80, rotation: 0, label: 'XOR' },
        { id: 'and', type: 'comp:comp_and', x: 180, y: 180, rotation: 0, label: 'AND' },
        { id: 'out1', type: 'prim:led', x: 320, y: 80, rotation: 0, label: 'SUM' },
        { id: 'out2', type: 'prim:led', x: 320, y: 180, rotation: 0, label: 'CARRY' }
      ],
      wires: [
        {
          id: 'w1',
          from: { instanceId: 'in1', pinId: 'out' },
          to: { instanceId: 'xor', pinId: 'in1' }
        },
        {
          id: 'w2',
          from: { instanceId: 'in1', pinId: 'out' },
          to: { instanceId: 'and', pinId: 'in1' }
        },
        {
          id: 'w3',
          from: { instanceId: 'in2', pinId: 'out' },
          to: { instanceId: 'xor', pinId: 'in2' }
        },
        {
          id: 'w4',
          from: { instanceId: 'in2', pinId: 'out' },
          to: { instanceId: 'and', pinId: 'in2' }
        },
        {
          id: 'w5',
          from: { instanceId: 'xor', pinId: 'out' },
          to: { instanceId: 'out1', pinId: 'in' }
        },
        {
          id: 'w6',
          from: { instanceId: 'and', pinId: 'out' },
          to: { instanceId: 'out2', pinId: 'in' }
        }
      ]
    }
  },

  // ==========================================
  // 8. FULL ADDER (ADDER)
  // ==========================================
  {
    schemaVersion: 1,
    id: 'comp_full_adder',
    name: 'ADDER',
    category: 'Aritmética',
    description: 'Somador Completo de 1 bit (2 XORs, 2 ANDs, 1 OR)',
    symbolShape: 'chip',
    pins: [
      { id: 'in1', name: 'A', direction: 'in', edgeIndex: 0 },
      { id: 'in2', name: 'B', direction: 'in', edgeIndex: 1 },
      { id: 'in3', name: 'CIN', direction: 'in', edgeIndex: 2 },
      { id: 'out1', name: 'SUM', direction: 'out', edgeIndex: 0 },
      { id: 'out2', name: 'COUT', direction: 'out', edgeIndex: 1 }
    ],
    circuit: {
      schemaVersion: 1,
      id: 'circ_comp_full_adder',
      name: 'Full Adder',
      instances: [
        {
          id: 'in1',
          type: 'prim:switch',
          x: 40,
          y: 80,
          rotation: 0,
          state: { value: '0' },
          label: 'A'
        },
        {
          id: 'in2',
          type: 'prim:switch',
          x: 40,
          y: 140,
          rotation: 0,
          state: { value: '0' },
          label: 'B'
        },
        {
          id: 'in3',
          type: 'prim:switch',
          x: 40,
          y: 200,
          rotation: 0,
          state: { value: '0' },
          label: 'CIN'
        },
        { id: 'xor1', type: 'comp:comp_xor', x: 200, y: 100, rotation: 0, label: 'XOR' },
        { id: 'xor2', type: 'comp:comp_xor', x: 380, y: 120, rotation: 0, label: 'XOR' },
        { id: 'and1', type: 'comp:comp_and', x: 340, y: 200, rotation: 0, label: 'AND' },
        { id: 'and2', type: 'comp:comp_and', x: 200, y: 280, rotation: 0, label: 'AND' },
        { id: 'or', type: 'comp:comp_or', x: 480, y: 240, rotation: 0, label: 'OR' },
        { id: 'out1', type: 'prim:led', x: 580, y: 120, rotation: 0, label: 'SUM' },
        { id: 'out2', type: 'prim:led', x: 580, y: 240, rotation: 0, label: 'COUT' }
      ],
      wires: [
        {
          id: 'w1',
          from: { instanceId: 'in1', pinId: 'out' },
          to: { instanceId: 'xor1', pinId: 'in1' }
        },
        {
          id: 'w2',
          from: { instanceId: 'in1', pinId: 'out' },
          to: { instanceId: 'and2', pinId: 'in1' }
        },
        {
          id: 'w3',
          from: { instanceId: 'in2', pinId: 'out' },
          to: { instanceId: 'xor1', pinId: 'in2' }
        },
        {
          id: 'w4',
          from: { instanceId: 'in2', pinId: 'out' },
          to: { instanceId: 'and2', pinId: 'in2' }
        },
        {
          id: 'w5',
          from: { instanceId: 'xor1', pinId: 'out' },
          to: { instanceId: 'xor2', pinId: 'in1' }
        },
        {
          id: 'w6',
          from: { instanceId: 'xor1', pinId: 'out' },
          to: { instanceId: 'and1', pinId: 'in1' }
        },
        {
          id: 'w7',
          from: { instanceId: 'in3', pinId: 'out' },
          to: { instanceId: 'xor2', pinId: 'in2' }
        },
        {
          id: 'w8',
          from: { instanceId: 'in3', pinId: 'out' },
          to: { instanceId: 'and1', pinId: 'in2' }
        },
        {
          id: 'w9',
          from: { instanceId: 'xor2', pinId: 'out' },
          to: { instanceId: 'out1', pinId: 'in' }
        },
        {
          id: 'w10',
          from: { instanceId: 'and1', pinId: 'out' },
          to: { instanceId: 'or', pinId: 'in1' }
        },
        {
          id: 'w11',
          from: { instanceId: 'and2', pinId: 'out' },
          to: { instanceId: 'or', pinId: 'in2' }
        },
        {
          id: 'w12',
          from: { instanceId: 'or', pinId: 'out' },
          to: { instanceId: 'out2', pinId: 'in' }
        }
      ]
    }
  },

  // ==========================================
  // 9. 4-BIT ADDER (4BIT ADDER)
  // ==========================================
  {
    schemaVersion: 1,
    id: 'comp_4bit_adder',
    name: '4BIT ADDER',
    category: 'Aritmética',
    description: 'Somador Binário de 4 Bits Ripple-Carry',
    symbolShape: 'chip',
    pins: [
      { id: 'a0', name: 'A0', direction: 'in', edgeIndex: 0 },
      { id: 'a1', name: 'A1', direction: 'in', edgeIndex: 1 },
      { id: 'a2', name: 'A2', direction: 'in', edgeIndex: 2 },
      { id: 'a3', name: 'A3', direction: 'in', edgeIndex: 3 },
      { id: 'b0', name: 'B0', direction: 'in', edgeIndex: 4 },
      { id: 'b1', name: 'B1', direction: 'in', edgeIndex: 5 },
      { id: 'b2', name: 'B2', direction: 'in', edgeIndex: 6 },
      { id: 'b3', name: 'B3', direction: 'in', edgeIndex: 7 },
      { id: 'cin', name: 'CIN', direction: 'in', edgeIndex: 8 },
      { id: 's0', name: 'S0', direction: 'out', edgeIndex: 0 },
      { id: 's1', name: 'S1', direction: 'out', edgeIndex: 1 },
      { id: 's2', name: 'S2', direction: 'out', edgeIndex: 2 },
      { id: 's3', name: 'S3', direction: 'out', edgeIndex: 3 },
      { id: 'cout', name: 'COUT', direction: 'out', edgeIndex: 4 }
    ],
    circuit: {
      schemaVersion: 1,
      id: 'circ_comp_4bit_adder',
      name: '4-Bit Ripple Carry Adder',
      instances: [
        // A inputs
        {
          id: 'a0',
          type: 'prim:switch',
          x: 40,
          y: 80,
          rotation: 0,
          state: { value: '0' },
          label: 'A0',
          bitGroup: 'A'
        },
        {
          id: 'a1',
          type: 'prim:switch',
          x: 40,
          y: 180,
          rotation: 0,
          state: { value: '0' },
          label: 'A1',
          bitGroup: 'A'
        },
        {
          id: 'a2',
          type: 'prim:switch',
          x: 40,
          y: 280,
          rotation: 0,
          state: { value: '0' },
          label: 'A2',
          bitGroup: 'A'
        },
        {
          id: 'a3',
          type: 'prim:switch',
          x: 40,
          y: 380,
          rotation: 0,
          state: { value: '0' },
          label: 'A3',
          bitGroup: 'A'
        },
        // B inputs
        {
          id: 'b0',
          type: 'prim:switch',
          x: 120,
          y: 100,
          rotation: 0,
          state: { value: '0' },
          label: 'B0',
          bitGroup: 'B'
        },
        {
          id: 'b1',
          type: 'prim:switch',
          x: 120,
          y: 200,
          rotation: 0,
          state: { value: '0' },
          label: 'B1',
          bitGroup: 'B'
        },
        {
          id: 'b2',
          type: 'prim:switch',
          x: 120,
          y: 300,
          rotation: 0,
          state: { value: '0' },
          label: 'B2',
          bitGroup: 'B'
        },
        {
          id: 'b3',
          type: 'prim:switch',
          x: 120,
          y: 400,
          rotation: 0,
          state: { value: '0' },
          label: 'B3',
          bitGroup: 'B'
        },
        // CIN
        {
          id: 'cin',
          type: 'prim:switch',
          x: 200,
          y: 40,
          rotation: 0,
          state: { value: '0' },
          label: 'CIN'
        },
        // Full adders
        { id: 'fa0', type: 'comp:comp_full_adder', x: 300, y: 90, rotation: 0, label: 'ADDER' },
        { id: 'fa1', type: 'comp:comp_full_adder', x: 300, y: 190, rotation: 0, label: 'ADDER' },
        { id: 'fa2', type: 'comp:comp_full_adder', x: 300, y: 290, rotation: 0, label: 'ADDER' },
        { id: 'fa3', type: 'comp:comp_full_adder', x: 300, y: 390, rotation: 0, label: 'ADDER' },
        // Outputs
        { id: 's0', type: 'prim:led', x: 480, y: 90, rotation: 0, label: 'S0', bitGroup: 'SUM' },
        { id: 's1', type: 'prim:led', x: 480, y: 190, rotation: 0, label: 'S1', bitGroup: 'SUM' },
        { id: 's2', type: 'prim:led', x: 480, y: 290, rotation: 0, label: 'S2', bitGroup: 'SUM' },
        { id: 's3', type: 'prim:led', x: 480, y: 390, rotation: 0, label: 'S3', bitGroup: 'SUM' },
        { id: 'cout', type: 'prim:led', x: 480, y: 450, rotation: 0, label: 'COUT' }
      ],
      wires: [
        // Bit 0
        {
          id: 'w_a0',
          from: { instanceId: 'a0', pinId: 'out' },
          to: { instanceId: 'fa0', pinId: 'in1' }
        },
        {
          id: 'w_b0',
          from: { instanceId: 'b0', pinId: 'out' },
          to: { instanceId: 'fa0', pinId: 'in2' }
        },
        {
          id: 'w_cin',
          from: { instanceId: 'cin', pinId: 'out' },
          to: { instanceId: 'fa0', pinId: 'in3' }
        },
        {
          id: 'w_s0',
          from: { instanceId: 'fa0', pinId: 'out1' },
          to: { instanceId: 's0', pinId: 'in' }
        },
        // Carry 0 -> 1
        {
          id: 'w_c0',
          from: { instanceId: 'fa0', pinId: 'out2' },
          to: { instanceId: 'fa1', pinId: 'in3' }
        },
        // Bit 1
        {
          id: 'w_a1',
          from: { instanceId: 'a1', pinId: 'out' },
          to: { instanceId: 'fa1', pinId: 'in1' }
        },
        {
          id: 'w_b1',
          from: { instanceId: 'b1', pinId: 'out' },
          to: { instanceId: 'fa1', pinId: 'in2' }
        },
        {
          id: 'w_s1',
          from: { instanceId: 'fa1', pinId: 'out1' },
          to: { instanceId: 's1', pinId: 'in' }
        },
        // Carry 1 -> 2
        {
          id: 'w_c1',
          from: { instanceId: 'fa1', pinId: 'out2' },
          to: { instanceId: 'fa2', pinId: 'in3' }
        },
        // Bit 2
        {
          id: 'w_a2',
          from: { instanceId: 'a2', pinId: 'out' },
          to: { instanceId: 'fa2', pinId: 'in1' }
        },
        {
          id: 'w_b2',
          from: { instanceId: 'b2', pinId: 'out' },
          to: { instanceId: 'fa2', pinId: 'in2' }
        },
        {
          id: 'w_s2',
          from: { instanceId: 'fa2', pinId: 'out1' },
          to: { instanceId: 's2', pinId: 'in' }
        },
        // Carry 2 -> 3
        {
          id: 'w_c2',
          from: { instanceId: 'fa2', pinId: 'out2' },
          to: { instanceId: 'fa3', pinId: 'in3' }
        },
        // Bit 3
        {
          id: 'w_a3',
          from: { instanceId: 'a3', pinId: 'out' },
          to: { instanceId: 'fa3', pinId: 'in1' }
        },
        {
          id: 'w_b3',
          from: { instanceId: 'b3', pinId: 'out' },
          to: { instanceId: 'fa3', pinId: 'in2' }
        },
        {
          id: 'w_s3',
          from: { instanceId: 'fa3', pinId: 'out1' },
          to: { instanceId: 's3', pinId: 'in' }
        },
        // Carry 3 -> COUT
        {
          id: 'w_cout',
          from: { instanceId: 'fa3', pinId: 'out2' },
          to: { instanceId: 'cout', pinId: 'in' }
        }
      ]
    }
  },
  // ==========================================
  // 10. BCD TO 7-SEGMENT DECODER (74LS248)
  // ==========================================
  {
    schemaVersion: 1,
    id: 'comp_7seg_decoder',
    name: '7-SEG DRV',
    category: 'Aritmética',
    description: 'Decodificador BCD para Display de 7 Segmentos (Estilo 74LS248)',
    symbolShape: 'chip',
    pins: [
      { id: 'in0', name: 'D0', direction: 'in', edgeIndex: 0 },
      { id: 'in1', name: 'D1', direction: 'in', edgeIndex: 1 },
      { id: 'in2', name: 'D2', direction: 'in', edgeIndex: 2 },
      { id: 'in3', name: 'D3', direction: 'in', edgeIndex: 3 },
      { id: 'a', name: 'A', direction: 'out', edgeIndex: 0 },
      { id: 'b', name: 'B', direction: 'out', edgeIndex: 1 },
      { id: 'c', name: 'C', direction: 'out', edgeIndex: 2 },
      { id: 'd', name: 'D', direction: 'out', edgeIndex: 3 },
      { id: 'e', name: 'E', direction: 'out', edgeIndex: 4 },
      { id: 'f', name: 'F', direction: 'out', edgeIndex: 5 },
      { id: 'g', name: 'G', direction: 'out', edgeIndex: 6 }
    ],
    circuit: {
      schemaVersion: 1,
      id: 'circ_comp_7seg_decoder',
      name: 'BCD to 7-Segment Decoder',
      instances: [
        {
          id: 'in0',
          type: 'prim:switch',
          x: 40,
          y: 100,
          rotation: 0,
          state: { value: '0' },
          label: 'D0'
        },
        {
          id: 'in1',
          type: 'prim:switch',
          x: 40,
          y: 180,
          rotation: 0,
          state: { value: '0' },
          label: 'D1'
        },
        {
          id: 'in2',
          type: 'prim:switch',
          x: 40,
          y: 260,
          rotation: 0,
          state: { value: '0' },
          label: 'D2'
        },
        {
          id: 'in3',
          type: 'prim:switch',
          x: 40,
          y: 340,
          rotation: 0,
          state: { value: '0' },
          label: 'D3'
        },
        // Inverters for input lines
        { id: 'inv0', type: 'comp:comp_not', x: 120, y: 100, rotation: 0, label: 'NOT' },
        { id: 'inv1', type: 'comp:comp_not', x: 120, y: 180, rotation: 0, label: 'NOT' },
        { id: 'inv2', type: 'comp:comp_not', x: 120, y: 260, rotation: 0, label: 'NOT' },
        { id: 'inv3', type: 'comp:comp_not', x: 120, y: 340, rotation: 0, label: 'NOT' },
        // Intermediate product terms
        { id: 'and_d2_d0', type: 'comp:comp_and', x: 220, y: 80, rotation: 0, label: 'AND' },
        { id: 'and_nd2_nd0', type: 'comp:comp_and', x: 220, y: 140, rotation: 0, label: 'AND' },
        { id: 'and_d1_d0', type: 'comp:comp_and', x: 220, y: 200, rotation: 0, label: 'AND' },
        { id: 'and_nd1_nd0', type: 'comp:comp_and', x: 220, y: 260, rotation: 0, label: 'AND' },
        { id: 'and_d1_nd0', type: 'comp:comp_and', x: 220, y: 320, rotation: 0, label: 'AND' },
        { id: 'and_d2_nd1', type: 'comp:comp_and', x: 220, y: 380, rotation: 0, label: 'AND' },
        { id: 'and_d2_nd0', type: 'comp:comp_and', x: 220, y: 440, rotation: 0, label: 'AND' },
        { id: 'and_nd2_d1', type: 'comp:comp_and', x: 220, y: 500, rotation: 0, label: 'AND' },
        { id: 'and_d2_d0_nd1', type: 'comp:comp_and', x: 280, y: 80, rotation: 0, label: 'AND' },
        { id: 'xor_d2_d1', type: 'comp:comp_xor', x: 220, y: 560, rotation: 0, label: 'XOR' },
        // Output segment combiners
        // Segment A: (D3 | D1) | ( (D2 & D0) | (!D2 & !D0) )
        { id: 'or_a1', type: 'comp:comp_or', x: 340, y: 60, rotation: 0, label: 'OR' },
        { id: 'or_a2', type: 'comp:comp_or', x: 340, y: 110, rotation: 0, label: 'OR' },
        { id: 'or_a_final', type: 'comp:comp_or', x: 440, y: 85, rotation: 0, label: 'OR' },
        // Segment B: !D2 | (D1&D0 | !D1&!D0)
        { id: 'or_b1', type: 'comp:comp_or', x: 340, y: 230, rotation: 0, label: 'OR' },
        { id: 'or_b_final', type: 'comp:comp_or', x: 440, y: 200, rotation: 0, label: 'OR' },
        // Segment C: (D2 | !D1) | D0
        { id: 'or_c1', type: 'comp:comp_or', x: 340, y: 300, rotation: 0, label: 'OR' },
        { id: 'or_c_final', type: 'comp:comp_or', x: 440, y: 310, rotation: 0, label: 'OR' },
        // Segment D: (D3 | (!D2 & !D0)) | ( (!D2 & D1) | (D1 & !D0) | (D2 & D0 & !D1) )
        { id: 'or_d1', type: 'comp:comp_or', x: 340, y: 370, rotation: 0, label: 'OR' },
        { id: 'or_d2a', type: 'comp:comp_or', x: 340, y: 420, rotation: 0, label: 'OR' },
        { id: 'or_d2b', type: 'comp:comp_or', x: 400, y: 440, rotation: 0, label: 'OR' },
        { id: 'or_d_final', type: 'comp:comp_or', x: 460, y: 395, rotation: 0, label: 'OR' },
        // Segment E: (!D2 & !D0) | (D1 & !D0)
        { id: 'or_e_final', type: 'comp:comp_or', x: 440, y: 480, rotation: 0, label: 'OR' },
        // Segment F: (D3 | (!D1 & !D0)) | ( (D2 & !D1) | (D2 & !D0) )
        { id: 'or_f1', type: 'comp:comp_or', x: 340, y: 530, rotation: 0, label: 'OR' },
        { id: 'or_f2', type: 'comp:comp_or', x: 340, y: 580, rotation: 0, label: 'OR' },
        { id: 'or_f_final', type: 'comp:comp_or', x: 440, y: 555, rotation: 0, label: 'OR' },
        // Segment G: (D3 | (D2 ^ D1)) | (D2 & !D0)
        { id: 'or_g1', type: 'comp:comp_or', x: 340, y: 640, rotation: 0, label: 'OR' },
        { id: 'or_g_final', type: 'comp:comp_or', x: 440, y: 650, rotation: 0, label: 'OR' },
        // Outputs
        { id: 'a', type: 'prim:led', x: 560, y: 85, rotation: 0, label: 'A' },
        { id: 'b', type: 'prim:led', x: 560, y: 200, rotation: 0, label: 'B' },
        { id: 'c', type: 'prim:led', x: 560, y: 310, rotation: 0, label: 'C' },
        { id: 'd', type: 'prim:led', x: 560, y: 395, rotation: 0, label: 'D' },
        { id: 'e', type: 'prim:led', x: 560, y: 480, rotation: 0, label: 'E' },
        { id: 'f', type: 'prim:led', x: 560, y: 555, rotation: 0, label: 'F' },
        { id: 'g', type: 'prim:led', x: 560, y: 650, rotation: 0, label: 'G' }
      ],
      wires: [
        // Connect switches to inverters
        {
          id: 'w_inv0',
          from: { instanceId: 'in0', pinId: 'out' },
          to: { instanceId: 'inv0', pinId: 'in' }
        },
        {
          id: 'w_inv1',
          from: { instanceId: 'in1', pinId: 'out' },
          to: { instanceId: 'inv1', pinId: 'in' }
        },
        {
          id: 'w_inv2',
          from: { instanceId: 'in2', pinId: 'out' },
          to: { instanceId: 'inv2', pinId: 'in' }
        },
        {
          id: 'w_inv3',
          from: { instanceId: 'in3', pinId: 'out' },
          to: { instanceId: 'inv3', pinId: 'in' }
        },
        // AND d2_d0 = D2 & D0
        {
          id: 'w_ad2d0_1',
          from: { instanceId: 'in2', pinId: 'out' },
          to: { instanceId: 'and_d2_d0', pinId: 'in1' }
        },
        {
          id: 'w_ad2d0_2',
          from: { instanceId: 'in0', pinId: 'out' },
          to: { instanceId: 'and_d2_d0', pinId: 'in2' }
        },
        // AND nd2_nd0 = !D2 & !D0
        {
          id: 'w_and2nd0_1',
          from: { instanceId: 'inv2', pinId: 'out' },
          to: { instanceId: 'and_nd2_nd0', pinId: 'in1' }
        },
        {
          id: 'w_and2nd0_2',
          from: { instanceId: 'inv0', pinId: 'out' },
          to: { instanceId: 'and_nd2_nd0', pinId: 'in2' }
        },
        // AND d1_d0 = D1 & D0
        {
          id: 'w_ad1d0_1',
          from: { instanceId: 'in1', pinId: 'out' },
          to: { instanceId: 'and_d1_d0', pinId: 'in1' }
        },
        {
          id: 'w_ad1d0_2',
          from: { instanceId: 'in0', pinId: 'out' },
          to: { instanceId: 'and_d1_d0', pinId: 'in2' }
        },
        // AND nd1_nd0 = !D1 & !D0
        {
          id: 'w_and1nd0_1',
          from: { instanceId: 'inv1', pinId: 'out' },
          to: { instanceId: 'and_nd1_nd0', pinId: 'in1' }
        },
        {
          id: 'w_and1nd0_2',
          from: { instanceId: 'inv0', pinId: 'out' },
          to: { instanceId: 'and_nd1_nd0', pinId: 'in2' }
        },
        // AND d1_nd0 = D1 & !D0
        {
          id: 'w_ad1nd0_1',
          from: { instanceId: 'in1', pinId: 'out' },
          to: { instanceId: 'and_d1_nd0', pinId: 'in1' }
        },
        {
          id: 'w_ad1nd0_2',
          from: { instanceId: 'inv0', pinId: 'out' },
          to: { instanceId: 'and_d1_nd0', pinId: 'in2' }
        },
        // AND d2_nd1 = D2 & !D1
        {
          id: 'w_ad2nd1_1',
          from: { instanceId: 'in2', pinId: 'out' },
          to: { instanceId: 'and_d2_nd1', pinId: 'in1' }
        },
        {
          id: 'w_ad2nd1_2',
          from: { instanceId: 'inv1', pinId: 'out' },
          to: { instanceId: 'and_d2_nd1', pinId: 'in2' }
        },
        // AND d2_nd0 = D2 & !D0
        {
          id: 'w_ad2nd0_1',
          from: { instanceId: 'in2', pinId: 'out' },
          to: { instanceId: 'and_d2_nd0', pinId: 'in1' }
        },
        {
          id: 'w_ad2nd0_2',
          from: { instanceId: 'inv0', pinId: 'out' },
          to: { instanceId: 'and_d2_nd0', pinId: 'in2' }
        },
        // AND nd2_d1 = !D2 & D1
        {
          id: 'w_and2d1_1',
          from: { instanceId: 'inv2', pinId: 'out' },
          to: { instanceId: 'and_nd2_d1', pinId: 'in1' }
        },
        {
          id: 'w_and2d1_2',
          from: { instanceId: 'in1', pinId: 'out' },
          to: { instanceId: 'and_nd2_d1', pinId: 'in2' }
        },
        // AND d2_d0_nd1 = (D2 & D0) & !D1
        {
          id: 'w_ad2d0nd1_1',
          from: { instanceId: 'and_d2_d0', pinId: 'out' },
          to: { instanceId: 'and_d2_d0_nd1', pinId: 'in1' }
        },
        {
          id: 'w_ad2d0nd1_2',
          from: { instanceId: 'inv1', pinId: 'out' },
          to: { instanceId: 'and_d2_d0_nd1', pinId: 'in2' }
        },
        // XOR d2_d1 = D2 ^ D1
        {
          id: 'w_xd2d1_1',
          from: { instanceId: 'in2', pinId: 'out' },
          to: { instanceId: 'xor_d2_d1', pinId: 'in1' }
        },
        {
          id: 'w_xd2d1_2',
          from: { instanceId: 'in1', pinId: 'out' },
          to: { instanceId: 'xor_d2_d1', pinId: 'in2' }
        },
        // Combiner A: (D3 | D1) | ((D2&D0) | (!D2&!D0))
        {
          id: 'w_oa1_1',
          from: { instanceId: 'in3', pinId: 'out' },
          to: { instanceId: 'or_a1', pinId: 'in1' }
        },
        {
          id: 'w_oa1_2',
          from: { instanceId: 'in1', pinId: 'out' },
          to: { instanceId: 'or_a1', pinId: 'in2' }
        },
        {
          id: 'w_oa2_1',
          from: { instanceId: 'and_d2_d0', pinId: 'out' },
          to: { instanceId: 'or_a2', pinId: 'in1' }
        },
        {
          id: 'w_oa2_2',
          from: { instanceId: 'and_nd2_nd0', pinId: 'out' },
          to: { instanceId: 'or_a2', pinId: 'in2' }
        },
        {
          id: 'w_oaf_1',
          from: { instanceId: 'or_a1', pinId: 'out' },
          to: { instanceId: 'or_a_final', pinId: 'in1' }
        },
        {
          id: 'w_oaf_2',
          from: { instanceId: 'or_a2', pinId: 'out' },
          to: { instanceId: 'or_a_final', pinId: 'in2' }
        },
        {
          id: 'w_out_a',
          from: { instanceId: 'or_a_final', pinId: 'out' },
          to: { instanceId: 'a', pinId: 'in' }
        },
        // Combiner B: !D2 | ((D1&D0) | (!D1&!D0))
        {
          id: 'w_ob1_1',
          from: { instanceId: 'and_d1_d0', pinId: 'out' },
          to: { instanceId: 'or_b1', pinId: 'in1' }
        },
        {
          id: 'w_ob1_2',
          from: { instanceId: 'and_nd1_nd0', pinId: 'out' },
          to: { instanceId: 'or_b1', pinId: 'in2' }
        },
        {
          id: 'w_obf_1',
          from: { instanceId: 'inv2', pinId: 'out' },
          to: { instanceId: 'or_b_final', pinId: 'in1' }
        },
        {
          id: 'w_obf_2',
          from: { instanceId: 'or_b1', pinId: 'out' },
          to: { instanceId: 'or_b_final', pinId: 'in2' }
        },
        {
          id: 'w_out_b',
          from: { instanceId: 'or_b_final', pinId: 'out' },
          to: { instanceId: 'b', pinId: 'in' }
        },
        // Combiner C: (D2 | !D1) | D0
        {
          id: 'w_oc1_1',
          from: { instanceId: 'in2', pinId: 'out' },
          to: { instanceId: 'or_c1', pinId: 'in1' }
        },
        {
          id: 'w_oc1_2',
          from: { instanceId: 'inv1', pinId: 'out' },
          to: { instanceId: 'or_c1', pinId: 'in2' }
        },
        {
          id: 'w_ocf_1',
          from: { instanceId: 'or_c1', pinId: 'out' },
          to: { instanceId: 'or_c_final', pinId: 'in1' }
        },
        {
          id: 'w_ocf_2',
          from: { instanceId: 'in0', pinId: 'out' },
          to: { instanceId: 'or_c_final', pinId: 'in2' }
        },
        {
          id: 'w_out_c',
          from: { instanceId: 'or_c_final', pinId: 'out' },
          to: { instanceId: 'c', pinId: 'in' }
        },
        // Combiner D: (D3 | (!D2&!D0)) | ((!D2&D1) | (D1&!D0) | (D2&D0&!D1))
        {
          id: 'w_od1_1',
          from: { instanceId: 'in3', pinId: 'out' },
          to: { instanceId: 'or_d1', pinId: 'in1' }
        },
        {
          id: 'w_od1_2',
          from: { instanceId: 'and_nd2_nd0', pinId: 'out' },
          to: { instanceId: 'or_d1', pinId: 'in2' }
        },
        {
          id: 'w_od2a_1',
          from: { instanceId: 'and_nd2_d1', pinId: 'out' },
          to: { instanceId: 'or_d2a', pinId: 'in1' }
        },
        {
          id: 'w_od2a_2',
          from: { instanceId: 'and_d1_nd0', pinId: 'out' },
          to: { instanceId: 'or_d2a', pinId: 'in2' }
        },
        {
          id: 'w_od2b_1',
          from: { instanceId: 'or_d2a', pinId: 'out' },
          to: { instanceId: 'or_d2b', pinId: 'in1' }
        },
        {
          id: 'w_od2b_2',
          from: { instanceId: 'and_d2_d0_nd1', pinId: 'out' },
          to: { instanceId: 'or_d2b', pinId: 'in2' }
        },
        {
          id: 'w_odf_1',
          from: { instanceId: 'or_d1', pinId: 'out' },
          to: { instanceId: 'or_d_final', pinId: 'in1' }
        },
        {
          id: 'w_odf_2',
          from: { instanceId: 'or_d2b', pinId: 'out' },
          to: { instanceId: 'or_d_final', pinId: 'in2' }
        },
        {
          id: 'w_out_d',
          from: { instanceId: 'or_d_final', pinId: 'out' },
          to: { instanceId: 'd', pinId: 'in' }
        },
        // Combiner E: (!D2&!D0) | (D1&!D0)
        {
          id: 'w_oef_1',
          from: { instanceId: 'and_nd2_nd0', pinId: 'out' },
          to: { instanceId: 'or_e_final', pinId: 'in1' }
        },
        {
          id: 'w_oef_2',
          from: { instanceId: 'and_d1_nd0', pinId: 'out' },
          to: { instanceId: 'or_e_final', pinId: 'in2' }
        },
        {
          id: 'w_out_e',
          from: { instanceId: 'or_e_final', pinId: 'out' },
          to: { instanceId: 'e', pinId: 'in' }
        },
        // Combiner F: (D3 | (!D1&!D0)) | ((D2&!D1) | (D2&!D0))
        {
          id: 'w_of1_1',
          from: { instanceId: 'in3', pinId: 'out' },
          to: { instanceId: 'or_f1', pinId: 'in1' }
        },
        {
          id: 'w_of1_2',
          from: { instanceId: 'and_nd1_nd0', pinId: 'out' },
          to: { instanceId: 'or_f1', pinId: 'in2' }
        },
        {
          id: 'w_of2_1',
          from: { instanceId: 'and_d2_nd1', pinId: 'out' },
          to: { instanceId: 'or_f2', pinId: 'in1' }
        },
        {
          id: 'w_of2_2',
          from: { instanceId: 'and_d2_nd0', pinId: 'out' },
          to: { instanceId: 'or_f2', pinId: 'in2' }
        },
        {
          id: 'w_off_1',
          from: { instanceId: 'or_f1', pinId: 'out' },
          to: { instanceId: 'or_f_final', pinId: 'in1' }
        },
        {
          id: 'w_off_2',
          from: { instanceId: 'or_f2', pinId: 'out' },
          to: { instanceId: 'or_f_final', pinId: 'in2' }
        },
        {
          id: 'w_out_f',
          from: { instanceId: 'or_f_final', pinId: 'out' },
          to: { instanceId: 'f', pinId: 'in' }
        },
        // Combiner G: (D3 | (D2 ^ D1)) | (D2 & !D0)
        {
          id: 'w_og1_1',
          from: { instanceId: 'in3', pinId: 'out' },
          to: { instanceId: 'or_g1', pinId: 'in1' }
        },
        {
          id: 'w_og1_2',
          from: { instanceId: 'xor_d2_d1', pinId: 'out' },
          to: { instanceId: 'or_g1', pinId: 'in2' }
        },
        {
          id: 'w_ogf_1',
          from: { instanceId: 'or_g1', pinId: 'out' },
          to: { instanceId: 'or_g_final', pinId: 'in1' }
        },
        {
          id: 'w_ogf_2',
          from: { instanceId: 'and_d2_nd0', pinId: 'out' },
          to: { instanceId: 'or_g_final', pinId: 'in2' }
        },
        {
          id: 'w_out_g',
          from: { instanceId: 'or_g_final', pinId: 'out' },
          to: { instanceId: 'g', pinId: 'in' }
        }
      ]
    }
  }
];
