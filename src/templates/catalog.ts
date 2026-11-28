import type { CircuitData } from '../model';

export interface TemplateDefinition {
  id: string;
  level: 0 | 1 | 2 | 3 | 4 | 5;
  name: { en: string; 'pt-BR': string };
  summary: { en: string; 'pt-BR': string };
  whatToObserve: { en: string; 'pt-BR': string };
  circuit: CircuitData;
}

export const TEMPLATES_CATALOG: TemplateDefinition[] = [
  // ==========================================
  // LEVEL 0: FUNDAMENTALS & PRIMITIVES
  // ==========================================
  {
    id: 'tpl_switch_led',
    level: 0,
    name: { en: 'Switch and LED', 'pt-BR': 'Chave e LED' },
    summary: {
      en: 'A manual switch injects 0 or 1 into a circuit to turn on a lamp.',
      'pt-BR': 'Uma chave manual injeta nível 0 ou 1 no circuito para acender uma lâmpada.'
    },
    whatToObserve: {
      en: 'Click on the switch. When set to 1, electric current flows and the LED glows green.',
      'pt-BR':
        'Clique na chave. Quando ela vai para 1, o sinal elétrico se propaga e o LED acende em verde neon.'
    },
    circuit: {
      schemaVersion: 1,
      id: 'circ_tpl_switch_led',
      name: 'Switch and LED',
      instances: [
        {
          id: 'sw1',
          type: 'prim:switch',
          x: 180,
          y: 220,
          rotation: 0,
          state: { value: '0' },
          label: 'A'
        },
        { id: 'led1', type: 'prim:led', x: 380, y: 220, rotation: 0, label: 'LED' }
      ],
      wires: [
        {
          id: 'w1',
          from: { instanceId: 'sw1', pinId: 'out' },
          to: { instanceId: 'led1', pinId: 'in' }
        }
      ]
    }
  },
  {
    id: 'tpl_seven_segment_interactive',
    level: 0,
    name: { en: 'Interactive 7-Segment Display', 'pt-BR': 'Display de 7 Segmentos Interativo' },
    summary: {
      en: 'Manual control of each LED segment (A through G and DP) to understand how numbers are displayed.',
      'pt-BR':
        'Controle manual de cada segmento LED (A até G e Ponto) para compreender como números e dígitos são formados.'
    },
    whatToObserve: {
      en: 'Toggle switches A, B, C, D, and G to form digit 3. Add F and E to turn it into an 8! Notice the luminous neon glow.',
      'pt-BR':
        'Alterne as chaves A, B, C, D e G para formar o dígito 3. Ligue F e E para transformá-lo no 8! Observe o brilho neon do LED.'
    },
    circuit: buildSevenSegmentInteractiveCircuit()
  },
  {
    id: 'tpl_nmos_switch',
    level: 0,
    name: { en: 'NMOS Transistor as Switch', 'pt-BR': 'Transistor NMOS como Chave' },
    summary: {
      en: 'An NMOS transistor conducts current between drain and source ONLY when its gate receives 1.',
      'pt-BR':
        'O transistor NMOS conduz corrente entre dreno e fonte APENAS quando seu controle (gate) recebe 1.'
    },
    whatToObserve: {
      en: 'Click the Gate switch. When Gate is 1, the transistor conducts and VCC (+5V) powers the LED.',
      'pt-BR':
        'Clique na chave do Controle. Quando ela vale 1, o transistor fecha o circuito e a energia VCC acende o LED.'
    },
    circuit: {
      schemaVersion: 1,
      id: 'circ_tpl_nmos_switch',
      name: 'NMOS Switch',
      instances: [
        { id: 'vcc1', type: 'prim:vcc', x: 260, y: 120, rotation: 0 },
        {
          id: 'gate_sw',
          type: 'prim:switch',
          x: 140,
          y: 220,
          rotation: 0,
          state: { value: '0' },
          label: 'GATE'
        },
        { id: 'nmos1', type: 'prim:nmos', x: 260, y: 220, rotation: 0 },
        { id: 'led1', type: 'prim:led', x: 420, y: 260, rotation: 0, label: 'OUT' }
      ],
      wires: [
        {
          id: 'w1',
          from: { instanceId: 'vcc1', pinId: 'out' },
          to: { instanceId: 'nmos1', pinId: 'drain' }
        },
        {
          id: 'w2',
          from: { instanceId: 'gate_sw', pinId: 'out' },
          to: { instanceId: 'nmos1', pinId: 'gate' }
        },
        {
          id: 'w3',
          from: { instanceId: 'nmos1', pinId: 'source' },
          to: { instanceId: 'led1', pinId: 'in' }
        }
      ]
    }
  },
  {
    id: 'tpl_pmos_switch',
    level: 0,
    name: { en: 'PMOS Transistor as Switch', 'pt-BR': 'Transistor PMOS como Chave' },
    summary: {
      en: 'The PMOS transistor has an inverted gate (bubble): it conducts ONLY when its gate receives 0.',
      'pt-BR':
        'O transistor PMOS possui controle invertido (bolha): conduz APENAS quando seu controle recebe 0.'
    },
    whatToObserve: {
      en: 'With Gate=0, the PMOS conducts and the LED shines. Switching Gate to 1 shuts off the transistor.',
      'pt-BR':
        'Com o Controle em 0, o PMOS conduz e o LED acende. Mudar o controle para 1 corta a passagem.'
    },
    circuit: {
      schemaVersion: 1,
      id: 'circ_tpl_pmos_switch',
      name: 'PMOS Switch',
      instances: [
        { id: 'vcc1', type: 'prim:vcc', x: 260, y: 120, rotation: 0 },
        {
          id: 'gate_sw',
          type: 'prim:switch',
          x: 140,
          y: 220,
          rotation: 0,
          state: { value: '0' },
          label: 'GATE'
        },
        { id: 'pmos1', type: 'prim:pmos', x: 260, y: 220, rotation: 0 },
        { id: 'led1', type: 'prim:led', x: 420, y: 260, rotation: 0, label: 'OUT' }
      ],
      wires: [
        {
          id: 'w1',
          from: { instanceId: 'vcc1', pinId: 'out' },
          to: { instanceId: 'pmos1', pinId: 'source' }
        },
        {
          id: 'w2',
          from: { instanceId: 'gate_sw', pinId: 'out' },
          to: { instanceId: 'pmos1', pinId: 'gate' }
        },
        {
          id: 'w3',
          from: { instanceId: 'pmos1', pinId: 'drain' },
          to: { instanceId: 'led1', pinId: 'in' }
        }
      ]
    }
  },

  // ==========================================
  // LEVEL 1: FUNDAMENTAL LOGIC GATES
  // ==========================================
  {
    id: 'tpl_not_gate',
    level: 1,
    name: { en: 'CMOS Inverter (NOT)', 'pt-BR': 'Inversor CMOS (NOT)' },
    summary: {
      en: 'The cornerstone of computing: 1 PMOS on pull-up and 1 NMOS on pull-down. Output is the exact opposite of input.',
      'pt-BR':
        'A base da computação moderna: 1 PMOS no topo e 1 NMOS na base. A saída é sempre o inverso da entrada.'
    },
    whatToObserve: {
      en: 'Input 0 pulls output to VCC (1). Input 1 pulls output to GND (0). Never causes a short-circuit.',
      'pt-BR':
        'Entrada 0 puxa a saída para VCC (1). Entrada 1 puxa para o Terra (0). Condução perfeita sem curto.'
    },
    circuit: {
      schemaVersion: 1,
      id: 'circ_tpl_not_gate',
      name: 'CMOS Inverter (NOT)',
      instances: [
        { id: 'vcc1', type: 'prim:vcc', x: 280, y: 100, rotation: 0 },
        { id: 'pmos1', type: 'prim:pmos', x: 280, y: 180, rotation: 0 },
        { id: 'nmos1', type: 'prim:nmos', x: 280, y: 300, rotation: 0 },
        { id: 'gnd1', type: 'prim:gnd', x: 280, y: 380, rotation: 0 },
        {
          id: 'sw1',
          type: 'prim:switch',
          x: 140,
          y: 240,
          rotation: 0,
          state: { value: '0' },
          label: 'IN'
        },
        { id: 'led1', type: 'prim:led', x: 440, y: 240, rotation: 0, label: 'OUT' }
      ],
      wires: [
        {
          id: 'w1',
          from: { instanceId: 'vcc1', pinId: 'out' },
          to: { instanceId: 'pmos1', pinId: 'source' }
        },
        {
          id: 'w2',
          from: { instanceId: 'gnd1', pinId: 'out' },
          to: { instanceId: 'nmos1', pinId: 'source' }
        },
        {
          id: 'w3',
          from: { instanceId: 'sw1', pinId: 'out' },
          to: { instanceId: 'pmos1', pinId: 'gate' }
        },
        {
          id: 'w4',
          from: { instanceId: 'sw1', pinId: 'out' },
          to: { instanceId: 'nmos1', pinId: 'gate' }
        },
        {
          id: 'w5',
          from: { instanceId: 'pmos1', pinId: 'drain' },
          to: { instanceId: 'nmos1', pinId: 'drain' }
        },
        {
          id: 'w6',
          from: { instanceId: 'pmos1', pinId: 'drain' },
          to: { instanceId: 'led1', pinId: 'in' }
        }
      ]
    }
  },
  {
    id: 'tpl_nand_gate',
    level: 1,
    name: { en: 'CMOS NAND Gate', 'pt-BR': 'Porta NAND CMOS' },
    summary: {
      en: '2 PMOS in parallel connected to VCC, and 2 NMOS in series connected to GND. Output is 0 ONLY if both inputs are 1.',
      'pt-BR':
        '2 PMOS em paralelo para o VCC e 2 NMOS em série para o Terra. A saída só é 0 se ambas as entradas forem 1.'
    },
    whatToObserve: {
      en: 'Test all combinations: 00 -> 1, 01 -> 1, 10 -> 1, 11 -> 0. NAND is a universal gate!',
      'pt-BR':
        'Teste todas as 4 combinações: 00 -> 1, 01 -> 1, 10 -> 1, 11 -> 0. A porta NAND é universal!'
    },
    circuit: {
      schemaVersion: 1,
      id: 'circ_tpl_nand_gate',
      name: 'CMOS NAND Gate',
      instances: [
        { id: 'vcc1', type: 'prim:vcc', x: 260, y: 80, rotation: 0 },
        {
          id: 'sw_a',
          type: 'prim:switch',
          x: 100,
          y: 160,
          rotation: 0,
          state: { value: '0' },
          label: 'A'
        },
        {
          id: 'sw_b',
          type: 'prim:switch',
          x: 100,
          y: 280,
          rotation: 0,
          state: { value: '0' },
          label: 'B'
        },
        { id: 'p1', type: 'prim:pmos', x: 220, y: 160, rotation: 0 },
        { id: 'p2', type: 'prim:pmos', x: 300, y: 160, rotation: 0 },
        { id: 'n1', type: 'prim:nmos', x: 260, y: 260, rotation: 0 },
        { id: 'n2', type: 'prim:nmos', x: 260, y: 340, rotation: 0 },
        { id: 'gnd1', type: 'prim:gnd', x: 260, y: 420, rotation: 0 },
        { id: 'led1', type: 'prim:led', x: 440, y: 210, rotation: 0, label: 'Y' }
      ],
      wires: [
        // Power to both PMOS
        {
          id: 'w1',
          from: { instanceId: 'vcc1', pinId: 'out' },
          to: { instanceId: 'p1', pinId: 'source' }
        },
        {
          id: 'w2',
          from: { instanceId: 'vcc1', pinId: 'out' },
          to: { instanceId: 'p2', pinId: 'source' }
        },
        // Input A to P1 and N1 gates
        {
          id: 'w3',
          from: { instanceId: 'sw_a', pinId: 'out' },
          to: { instanceId: 'p1', pinId: 'gate' }
        },
        {
          id: 'w4',
          from: { instanceId: 'sw_a', pinId: 'out' },
          to: { instanceId: 'n1', pinId: 'gate' }
        },
        // Input B to P2 and N2 gates
        {
          id: 'w5',
          from: { instanceId: 'sw_b', pinId: 'out' },
          to: { instanceId: 'p2', pinId: 'gate' }
        },
        {
          id: 'w6',
          from: { instanceId: 'sw_b', pinId: 'out' },
          to: { instanceId: 'n2', pinId: 'gate' }
        },
        // PMOS drains merged to output
        {
          id: 'w7',
          from: { instanceId: 'p1', pinId: 'drain' },
          to: { instanceId: 'p2', pinId: 'drain' }
        },
        {
          id: 'w8',
          from: { instanceId: 'p1', pinId: 'drain' },
          to: { instanceId: 'n1', pinId: 'source' }
        },
        {
          id: 'w9',
          from: { instanceId: 'p1', pinId: 'drain' },
          to: { instanceId: 'led1', pinId: 'in' }
        },
        // NMOS in series to GND
        {
          id: 'w10',
          from: { instanceId: 'n1', pinId: 'drain' },
          to: { instanceId: 'n2', pinId: 'source' }
        },
        {
          id: 'w11',
          from: { instanceId: 'n2', pinId: 'drain' },
          to: { instanceId: 'gnd1', pinId: 'out' }
        }
      ]
    }
  },
  {
    id: 'tpl_nor_gate',
    level: 1,
    name: { en: 'CMOS NOR Gate', 'pt-BR': 'Porta NOR CMOS' },
    summary: {
      en: '2 PMOS in series to VCC, and 2 NMOS in parallel to GND. Output is 1 ONLY if both inputs are 0.',
      'pt-BR':
        '2 PMOS em série para o VCC e 2 NMOS em paralelo para o Terra. A saída só é 1 se ambas as entradas forem 0.'
    },
    whatToObserve: {
      en: 'If either A or B is 1, the parallel NMOS pulls output to GND (0). Output is 1 only when 00.',
      'pt-BR': 'Se A ou B for 1, o NMOS correspondente puxa para o Terra (0). Apenas 00 produz 1.'
    },
    circuit: {
      schemaVersion: 1,
      id: 'circ_tpl_nor_gate',
      name: 'CMOS NOR Gate',
      instances: [
        { id: 'vcc1', type: 'prim:vcc', x: 260, y: 80, rotation: 0 },
        {
          id: 'sw_a',
          type: 'prim:switch',
          x: 100,
          y: 160,
          rotation: 0,
          state: { value: '0' },
          label: 'A'
        },
        {
          id: 'sw_b',
          type: 'prim:switch',
          x: 100,
          y: 280,
          rotation: 0,
          state: { value: '0' },
          label: 'B'
        },
        { id: 'p1', type: 'prim:pmos', x: 260, y: 140, rotation: 0 },
        { id: 'p2', type: 'prim:pmos', x: 260, y: 220, rotation: 0 },
        { id: 'n1', type: 'prim:nmos', x: 220, y: 320, rotation: 0 },
        { id: 'n2', type: 'prim:nmos', x: 300, y: 320, rotation: 0 },
        { id: 'gnd1', type: 'prim:gnd', x: 260, y: 420, rotation: 0 },
        { id: 'led1', type: 'prim:led', x: 440, y: 270, rotation: 0, label: 'Y' }
      ],
      wires: [
        {
          id: 'w1',
          from: { instanceId: 'vcc1', pinId: 'out' },
          to: { instanceId: 'p1', pinId: 'source' }
        },
        {
          id: 'w2',
          from: { instanceId: 'p1', pinId: 'drain' },
          to: { instanceId: 'p2', pinId: 'source' }
        },
        {
          id: 'w3',
          from: { instanceId: 'sw_a', pinId: 'out' },
          to: { instanceId: 'p1', pinId: 'gate' }
        },
        {
          id: 'w4',
          from: { instanceId: 'sw_a', pinId: 'out' },
          to: { instanceId: 'n1', pinId: 'gate' }
        },
        {
          id: 'w5',
          from: { instanceId: 'sw_b', pinId: 'out' },
          to: { instanceId: 'p2', pinId: 'gate' }
        },
        {
          id: 'w6',
          from: { instanceId: 'sw_b', pinId: 'out' },
          to: { instanceId: 'n2', pinId: 'gate' }
        },
        {
          id: 'w7',
          from: { instanceId: 'p2', pinId: 'drain' },
          to: { instanceId: 'n1', pinId: 'source' }
        },
        {
          id: 'w8',
          from: { instanceId: 'p2', pinId: 'drain' },
          to: { instanceId: 'n2', pinId: 'source' }
        },
        {
          id: 'w9',
          from: { instanceId: 'p2', pinId: 'drain' },
          to: { instanceId: 'led1', pinId: 'in' }
        },
        {
          id: 'w10',
          from: { instanceId: 'n1', pinId: 'drain' },
          to: { instanceId: 'gnd1', pinId: 'out' }
        },
        {
          id: 'w11',
          from: { instanceId: 'n2', pinId: 'drain' },
          to: { instanceId: 'gnd1', pinId: 'out' }
        }
      ]
    }
  },

  // ==========================================
  // LEVEL 2: COMPOSITE GATES & ARITHMETIC (BLOCOS MODULARES)
  // ==========================================
  {
    id: 'tpl_composite_nand',
    level: 2,
    name: { en: 'NAND from AND + NOT', 'pt-BR': 'NAND (Feita de AND + NOT)' },
    summary: {
      en: 'Modular gate composition: An AND gate followed directly by an Inverter (NOT) forms the universal NAND function.',
      'pt-BR':
        'Composição modular: Uma porta AND seguida diretamente por um Inversor (NOT) forma a função universal NAND.'
    },
    whatToObserve: {
      en: 'The AND gate outputs 1 only when A=1 and B=1. The NOT gate inverts it to 0. For any other input, the output is 1.',
      'pt-BR':
        'A porta AND só gera 1 quando A=1 e B=1. O NOT inverte esse sinal para 0. Em qualquer outra combinação, a saída é 1.'
    },
    circuit: {
      schemaVersion: 1,
      id: 'circ_tpl_composite_nand',
      name: 'NAND (AND + NOT)',
      instances: [
        {
          id: 'sw_a',
          type: 'prim:switch',
          x: 100,
          y: 180,
          rotation: 0,
          state: { value: '0' },
          label: 'A'
        },
        {
          id: 'sw_b',
          type: 'prim:switch',
          x: 100,
          y: 260,
          rotation: 0,
          state: { value: '0' },
          label: 'B'
        },
        { id: 'and1', type: 'comp:comp_and', x: 260, y: 220, rotation: 0, label: 'AND' },
        { id: 'not1', type: 'comp:comp_not', x: 420, y: 220, rotation: 0, label: 'NOT' },
        { id: 'led_out', type: 'prim:led', x: 560, y: 220, rotation: 0, label: 'OUT' }
      ],
      wires: [
        {
          id: 'w1',
          from: { instanceId: 'sw_a', pinId: 'out' },
          to: { instanceId: 'and1', pinId: 'in1' }
        },
        {
          id: 'w2',
          from: { instanceId: 'sw_b', pinId: 'out' },
          to: { instanceId: 'and1', pinId: 'in2' }
        },
        {
          id: 'w3',
          from: { instanceId: 'and1', pinId: 'out' },
          to: { instanceId: 'not1', pinId: 'in' }
        },
        {
          id: 'w4',
          from: { instanceId: 'not1', pinId: 'out' },
          to: { instanceId: 'led_out', pinId: 'in' }
        }
      ]
    }
  },
  {
    id: 'tpl_composite_or',
    level: 2,
    name: { en: 'OR from NOT + NAND', 'pt-BR': 'OR (Feita de NOT + NAND)' },
    summary: {
      en: "De Morgan's law in action: inverting both inputs and feeding them into a NAND gate yields the OR operation.",
      'pt-BR':
        'Lei de De Morgan na prática: invertendo ambas as entradas com NOT e ligando em uma NAND, obtém-se a porta OR.'
    },
    whatToObserve: {
      en: 'Whenever at least one input is 1, the output LED lights up. Output is 0 only when both inputs are 0.',
      'pt-BR':
        'Sempre que pelo menos uma entrada for 1, a lâmpada acende. A saída só é 0 quando ambas as entradas forem 0.'
    },
    circuit: {
      schemaVersion: 1,
      id: 'circ_tpl_composite_or',
      name: 'OR (NOT + NAND)',
      instances: [
        {
          id: 'sw_a',
          type: 'prim:switch',
          x: 100,
          y: 160,
          rotation: 0,
          state: { value: '0' },
          label: 'A'
        },
        {
          id: 'sw_b',
          type: 'prim:switch',
          x: 100,
          y: 280,
          rotation: 0,
          state: { value: '0' },
          label: 'B'
        },
        { id: 'not1', type: 'comp:comp_not', x: 240, y: 160, rotation: 0, label: 'NOT' },
        { id: 'not2', type: 'comp:comp_not', x: 240, y: 280, rotation: 0, label: 'NOT' },
        { id: 'nand1', type: 'comp:comp_nand', x: 400, y: 220, rotation: 0, label: 'NAND' },
        { id: 'led_out', type: 'prim:led', x: 560, y: 220, rotation: 0, label: 'OUT' }
      ],
      wires: [
        {
          id: 'w1',
          from: { instanceId: 'sw_a', pinId: 'out' },
          to: { instanceId: 'not1', pinId: 'in' }
        },
        {
          id: 'w2',
          from: { instanceId: 'sw_b', pinId: 'out' },
          to: { instanceId: 'not2', pinId: 'in' }
        },
        {
          id: 'w3',
          from: { instanceId: 'not1', pinId: 'out' },
          to: { instanceId: 'nand1', pinId: 'in1' }
        },
        {
          id: 'w4',
          from: { instanceId: 'not2', pinId: 'out' },
          to: { instanceId: 'nand1', pinId: 'in2' }
        },
        {
          id: 'w5',
          from: { instanceId: 'nand1', pinId: 'out' },
          to: { instanceId: 'led_out', pinId: 'in' }
        }
      ]
    }
  },
  {
    id: 'tpl_composite_xor',
    level: 2,
    name: { en: 'XOR from OR + NAND + AND', 'pt-BR': 'XOR (Feita de OR + NAND + AND)' },
    summary: {
      en: 'The Exclusive-OR gate: (A OR B) AND (A NAND B). Outputs 1 strictly when exactly one input is active.',
      'pt-BR':
        'A porta Ou-Exclusivo: (A OR B) AND (A NAND B). A saída é 1 exclusivamente quando apenas uma das entradas está ativa.'
    },
    whatToObserve: {
      en: 'If both inputs are 0 or both inputs are 1, output is 0. If exactly one is 1, output is 1.',
      'pt-BR':
        'Se ambas as entradas forem 0 ou ambas forem 1, a saída é 0. Se exatamente uma for 1, a saída é 1.'
    },
    circuit: {
      schemaVersion: 1,
      id: 'circ_tpl_composite_xor',
      name: 'XOR (OR + NAND + AND)',
      instances: [
        {
          id: 'sw_a',
          type: 'prim:switch',
          x: 100,
          y: 180,
          rotation: 0,
          state: { value: '0' },
          label: 'A'
        },
        {
          id: 'sw_b',
          type: 'prim:switch',
          x: 100,
          y: 280,
          rotation: 0,
          state: { value: '0' },
          label: 'B'
        },
        { id: 'or1', type: 'comp:comp_or', x: 280, y: 180, rotation: 0, label: 'OR' },
        { id: 'nand1', type: 'comp:comp_nand', x: 280, y: 280, rotation: 0, label: 'NAND' },
        { id: 'and1', type: 'comp:comp_and', x: 460, y: 230, rotation: 0, label: 'AND' },
        { id: 'led_out', type: 'prim:led', x: 600, y: 230, rotation: 0, label: 'OUT' }
      ],
      wires: [
        {
          id: 'w1',
          from: { instanceId: 'sw_a', pinId: 'out' },
          to: { instanceId: 'or1', pinId: 'in1' }
        },
        {
          id: 'w2',
          from: { instanceId: 'sw_b', pinId: 'out' },
          to: { instanceId: 'or1', pinId: 'in2' }
        },
        {
          id: 'w3',
          from: { instanceId: 'sw_a', pinId: 'out' },
          to: { instanceId: 'nand1', pinId: 'in1' }
        },
        {
          id: 'w4',
          from: { instanceId: 'sw_b', pinId: 'out' },
          to: { instanceId: 'nand1', pinId: 'in2' }
        },
        {
          id: 'w5',
          from: { instanceId: 'or1', pinId: 'out' },
          to: { instanceId: 'and1', pinId: 'in1' }
        },
        {
          id: 'w6',
          from: { instanceId: 'nand1', pinId: 'out' },
          to: { instanceId: 'and1', pinId: 'in2' }
        },
        {
          id: 'w7',
          from: { instanceId: 'and1', pinId: 'out' },
          to: { instanceId: 'led_out', pinId: 'in' }
        }
      ]
    }
  },
  {
    id: 'tpl_half_adder',
    level: 2,
    name: { en: 'Half Adder (XOR + AND)', 'pt-BR': 'Meio Somador (XOR + AND)' },
    summary: {
      en: 'The heart of binary arithmetic: adds two single bits. Sum bit is computed by XOR, and Carry bit by AND.',
      'pt-BR':
        'O coração da aritmética binária: soma 2 bits. O bit da Soma é gerado por XOR e o "Vai-um" (Carry) por AND.'
    },
    whatToObserve: {
      en: '0+0=0, 0+1=1, 1+0=1. When 1+1, Sum=0 and Carry=1 (representing binary 10, or decimal 2!).',
      'pt-BR':
        '0+0=0, 0+1=1, 1+0=1. Quando 1+1, Soma=0 e Carry=1 (representando o binário 10, ou 2 em decimal!).'
    },
    circuit: {
      schemaVersion: 1,
      id: 'circ_tpl_half_adder',
      name: 'Half Adder',
      instances: [
        {
          id: 'sw_a',
          type: 'prim:switch',
          x: 100,
          y: 160,
          rotation: 0,
          state: { value: '0' },
          label: 'A'
        },
        {
          id: 'sw_b',
          type: 'prim:switch',
          x: 100,
          y: 260,
          rotation: 0,
          state: { value: '0' },
          label: 'B'
        },
        { id: 'xor1', type: 'comp:comp_xor', x: 280, y: 180, rotation: 0, label: 'XOR' },
        { id: 'and1', type: 'comp:comp_and', x: 280, y: 280, rotation: 0, label: 'AND' },
        { id: 'led_sum', type: 'prim:led', x: 460, y: 180, rotation: 0, label: 'SUM' },
        { id: 'led_carry', type: 'prim:led', x: 460, y: 280, rotation: 0, label: 'CARRY' }
      ],
      wires: [
        {
          id: 'w1',
          from: { instanceId: 'sw_a', pinId: 'out' },
          to: { instanceId: 'xor1', pinId: 'in1' }
        },
        {
          id: 'w2',
          from: { instanceId: 'sw_b', pinId: 'out' },
          to: { instanceId: 'xor1', pinId: 'in2' }
        },
        {
          id: 'w3',
          from: { instanceId: 'sw_a', pinId: 'out' },
          to: { instanceId: 'and1', pinId: 'in1' }
        },
        {
          id: 'w4',
          from: { instanceId: 'sw_b', pinId: 'out' },
          to: { instanceId: 'and1', pinId: 'in2' }
        },
        {
          id: 'w5',
          from: { instanceId: 'xor1', pinId: 'out' },
          to: { instanceId: 'led_sum', pinId: 'in' }
        },
        {
          id: 'w6',
          from: { instanceId: 'and1', pinId: 'out' },
          to: { instanceId: 'led_carry', pinId: 'in' }
        }
      ]
    }
  },
  {
    id: 'tpl_full_adder',
    level: 2,
    name: {
      en: 'Full Adder (2 XOR + 2 AND + OR)',
      'pt-BR': 'Somador Completo (2 XOR + 2 AND + OR)'
    },
    summary: {
      en: 'Adds three bits (A, B, and Carry In) with complete carry propagation. The foundation of CPU multi-bit adders.',
      'pt-BR':
        'Soma 3 bits (A, B e Vem-um Cin) com propagação completa de vai-um. O bloco fundamental dos somadores de CPU.'
    },
    whatToObserve: {
      en: 'Test with 1+1+1: Sum=1 and Cout=1 (binary 11, or decimal 3!).',
      'pt-BR': 'Teste ativando as 3 entradas (1+1+1): Soma=1 e Cout=1 (binário 11, decimal 3!).'
    },
    circuit: {
      schemaVersion: 1,
      id: 'circ_tpl_full_adder',
      name: 'Full Adder',
      instances: [
        {
          id: 'sw_a',
          type: 'prim:switch',
          x: 80,
          y: 160,
          rotation: 0,
          state: { value: '0' },
          label: 'A'
        },
        {
          id: 'sw_b',
          type: 'prim:switch',
          x: 80,
          y: 240,
          rotation: 0,
          state: { value: '0' },
          label: 'B'
        },
        {
          id: 'sw_cin',
          type: 'prim:switch',
          x: 80,
          y: 320,
          rotation: 0,
          state: { value: '0' },
          label: 'CIN'
        },
        { id: 'xor1', type: 'comp:comp_xor', x: 260, y: 180, rotation: 0, label: 'XOR' },
        { id: 'and1', type: 'comp:comp_and', x: 260, y: 380, rotation: 0, label: 'AND' },
        { id: 'xor2', type: 'comp:comp_xor', x: 440, y: 180, rotation: 0, label: 'XOR' },
        { id: 'and2', type: 'comp:comp_and', x: 440, y: 280, rotation: 0, label: 'AND' },
        { id: 'or1', type: 'comp:comp_or', x: 580, y: 340, rotation: 0, label: 'OR' },
        { id: 'led_sum', type: 'prim:led', x: 700, y: 180, rotation: 0, label: 'SUM' },
        { id: 'led_cout', type: 'prim:led', x: 700, y: 340, rotation: 0, label: 'COUT' }
      ],
      wires: [
        {
          id: 'w1',
          from: { instanceId: 'sw_a', pinId: 'out' },
          to: { instanceId: 'xor1', pinId: 'in1' }
        },
        {
          id: 'w2',
          from: { instanceId: 'sw_b', pinId: 'out' },
          to: { instanceId: 'xor1', pinId: 'in2' }
        },
        {
          id: 'w3',
          from: { instanceId: 'sw_a', pinId: 'out' },
          to: { instanceId: 'and1', pinId: 'in1' }
        },
        {
          id: 'w4',
          from: { instanceId: 'sw_b', pinId: 'out' },
          to: { instanceId: 'and1', pinId: 'in2' }
        },
        {
          id: 'w5',
          from: { instanceId: 'xor1', pinId: 'out' },
          to: { instanceId: 'xor2', pinId: 'in1' }
        },
        {
          id: 'w6',
          from: { instanceId: 'sw_cin', pinId: 'out' },
          to: { instanceId: 'xor2', pinId: 'in2' }
        },
        {
          id: 'w7',
          from: { instanceId: 'xor1', pinId: 'out' },
          to: { instanceId: 'and2', pinId: 'in1' }
        },
        {
          id: 'w8',
          from: { instanceId: 'sw_cin', pinId: 'out' },
          to: { instanceId: 'and2', pinId: 'in2' }
        },
        {
          id: 'w9',
          from: { instanceId: 'xor2', pinId: 'out' },
          to: { instanceId: 'led_sum', pinId: 'in' }
        },
        {
          id: 'w10',
          from: { instanceId: 'and2', pinId: 'out' },
          to: { instanceId: 'or1', pinId: 'in1' }
        },
        {
          id: 'w11',
          from: { instanceId: 'and1', pinId: 'out' },
          to: { instanceId: 'or1', pinId: 'in2' }
        },
        {
          id: 'w12',
          from: { instanceId: 'or1', pinId: 'out' },
          to: { instanceId: 'led_cout', pinId: 'in' }
        }
      ]
    }
  },

  // ==========================================
  // LEVEL 3: MEMORY & CLOCK (CIRCUITOS COM MEMÓRIA)
  // ==========================================
  {
    id: 'tpl_4bit_adder_cascade',
    level: 3,
    name: {
      en: '4-Bit Ripple Carry Adder (4 Chained Adders)',
      'pt-BR': 'Somador de 4 Bits em Cascata (4 Somadores)'
    },
    summary: {
      en: 'Four Full Adders cascaded together. The carry output of each bit ripples into the carry input of the next higher bit.',
      'pt-BR':
        'Quatro Somadores Completos ligados em cascata. O "vai-um" de cada bit se propaga diretamente para a entrada do próximo bit.'
    },
    whatToObserve: {
      en: 'Test adding binary 3 (0011) and 5 (0101) to get 8 (1000). Watch the carry wave propagate along the chain.',
      'pt-BR':
        'Teste somar 3 (0011) com 5 (0101) para obter 8 (1000). Veja a onda de vai-um propagar ao longo da cadeia.'
    },
    circuit: buildCascade4BitAdderCircuit()
  },
  {
    id: 'tpl_sr_latch',
    level: 3,
    name: { en: 'SR Latch (Bistable)', 'pt-BR': 'Trava SR (Bistável)' },
    summary: {
      en: 'Two cross-coupled NOR gates forming a feedback loop that retains 1 bit of memory.',
      'pt-BR':
        'Duas portas NOR com realimentação cruzada formando uma célula capaz de reter 1 bit de memória.'
    },
    whatToObserve: {
      en: 'Toggle Set (S) to 1: Q becomes 1. Release S back to 0: Q STAYS 1! Then pulse Reset (R): Q turns 0 and remains 0. Information is stored in the transistor state.',
      'pt-BR':
        'Alterne Set (S) para 1: Q se torna 1. Volte S para 0: Q CONTINUA 1! Depois pulse Reset (R): Q vai para 0 e se mantém em 0. A informação está gravada no estado dos transistores.'
    },
    circuit: buildSrLatchCircuit()
  },
  {
    id: 'tpl_d_latch',
    level: 3,
    name: { en: 'Gated D Latch', 'pt-BR': 'Trava D Controlada' },
    summary: {
      en: 'A 1-bit memory latch with Data (D) and Enable (E). When Enable is 1, output follows Data; when Enable is 0, the stored bit is frozen.',
      'pt-BR':
        'Uma trava de 1 bit com controle de Permissão (Enable). Quando Enable é 1, a saída segue o Dado; quando Enable é 0, o dado fica congelado.'
    },
    whatToObserve: {
      en: 'With Enable=1, flipping Data (D) updates Q immediately. Turn Enable to 0 and change Data: Q ignores Data and holds its last memorized state.',
      'pt-BR':
        'Com Enable=1, alternar o Dado (D) muda Q instantaneamente. Mude Enable para 0 e altere o Dado: Q ignora o Dado e mantém intacto o último estado gravado.'
    },
    circuit: buildDLatchCircuit()
  },
  {
    id: 'tpl_d_flip_flop',
    level: 3,
    name: { en: 'Edge-Triggered D Flip-Flop', 'pt-BR': 'Flip-Flop D (Disparado por Borda)' },
    summary: {
      en: 'Master-Slave D Flip-Flop synchronized with a Clock generator. Samples Data continuously but transfers it to the output ONLY on the 0-to-1 rising clock edge.',
      'pt-BR':
        'Flip-Flop D Mestre-Escravo sincronizado com um gerador de Clock. Amostra o Dado continuamente, mas só transfere para a saída na borda de subida (0 para 1) do clock.'
    },
    whatToObserve: {
      en: 'Watch the clock pulse. Output Q changes ONLY at the exact instant the clock transitions from 0 to 1. Changing D between clock pulses has no effect on Q.',
      'pt-BR':
        'Observe o gerador de clock pulsar. A saída Q muda APENAS no instante exato em que o clock sobe de 0 para 1. Mudar o Dado entre as bordas de clock não afeta a saída.'
    },
    circuit: buildDFlipFlopCircuit()
  },
  {
    id: 'tpl_1bit_register',
    level: 3,
    name: { en: '1-Bit Register with Load Enable', 'pt-BR': 'Registrador de 1 Bit com Carga' },
    summary: {
      en: 'The fundamental building block of CPU registers and memory pipelines. Uses a multiplexer to recirculate its stored bit when Load=0 or capture new Data when Load=1.',
      'pt-BR':
        'O bloco fundamental de registradores de CPU e memória. Usa um multiplexador para recircular o bit armazenado quando Carga=0 ou capturar novos dados quando Carga=1.'
    },
    whatToObserve: {
      en: 'With Load=0, the register retains its stored bit across multiple clock pulses. Turn Load=1 to write a new bit into memory on the next clock pulse.',
      'pt-BR':
        'Com Carga=0, o registrador preserva o bit armazenado por sucessivos pulsos de clock. Ative Carga=1 para carregar o novo dado na próxima borda de clock.'
    },
    circuit: buildRegisterCircuit()
  },

  // ==========================================
  // LEVEL 4: ARITHMETIC LOGIC UNIT & BUSES (ALU)
  // ==========================================
  {
    id: 'tpl_bus_mux_4bit',
    level: 4,
    name: {
      en: '4-Bit Bus Multiplexer (MUX)',
      'pt-BR': 'Multiplexador de Barramento (4 bits)'
    },
    summary: {
      en: 'The digital turnstile that directs one of two 4-bit data buses to the output using a single Select (SEL) signal.',
      'pt-BR':
        'A cancela digital que direciona um de dois barramentos de 4 bits para a saída com um único sinal de Seleção (SEL).'
    },
    whatToObserve: {
      en: 'With SEL=0, output Y mirrors Bus A. Flip SEL to 1: output Y instantly switches to Bus B. Notice how the /4 bus wire carries all 4 bits cleanly.',
      'pt-BR':
        'Com SEL=0, a saída Y espelha o Barramento A. Mude SEL para 1: a saída Y comuta instantaneamente para o Barramento B. Observe a fiação limpa com o fio /4.'
    },
    circuit: buildBusMux4BitCircuit()
  },
  {
    id: 'tpl_decoder_2to4',
    level: 4,
    name: { en: '2-to-4 Line Decoder', 'pt-BR': 'Decodificador 2 para 4' },
    summary: {
      en: 'Converts a 2-bit binary number into activating exactly one of four output control lines. Essential for CPU instruction decoding and memory addressing.',
      'pt-BR':
        'Converte um número binário de 2 bits em uma única linha de saída ativa dentre quatro. Essencial para decodificação de instruções da CPU e endereçamento de memória.'
    },
    whatToObserve: {
      en: 'Toggle inputs A1 and A0 (00, 01, 10, 11). Notice that exactly one output LED lights up for each binary count.',
      'pt-BR':
        'Alterne as entradas A1 e A0 (00, 01, 10, 11). Observe que exatamente um LED de saída acende para cada valor binário.'
    },
    circuit: buildDecoder2to4Circuit()
  },
  {
    id: 'tpl_alu_4bit',
    level: 4,
    name: {
      en: '4-Bit Arithmetic Logic Unit (ALU)',
      'pt-BR': 'Unidade Lógica & Aritmética (ALU 4 bits)'
    },
    summary: {
      en: 'The computational heart of a processor. Performs bitwise AND, OR, and binary Addition (ADD) on two 4-bit buses, selectable via operation control bits.',
      'pt-BR':
        'O coração de cálculo do processador. Executa E (AND), OU (OR) e Soma binária (ADD) entre dois barramentos de 4 bits, selecionados pelas chaves de operação.'
    },
    whatToObserve: {
      en: 'Set OP1=1 and OP0=0 to perform Addition (ADD). Input A=3 (0011) and B=5 (0101) produces Y=8 (1000). Switch to OP=00 for AND or OP=01 for OR.',
      'pt-BR':
        'Defina OP1=1 e OP0=0 para Soma (ADD). Com A=3 (0011) e B=5 (0101), a saída Y é 8 (1000). Mude para OP=00 para E lógico ou OP=01 para OU.'
    },
    circuit: buildAlu4BitCircuit()
  },
  {
    id: 'tpl_alu_8bit',
    level: 4,
    name: { en: '8-Bit Scaled ALU with Buses', 'pt-BR': 'ALU de 8 Bits em Barramento' },
    summary: {
      en: 'Full 8-bit ripple-carry arithmetic unit handling multi-bit buses (/8). Proves modular hardware scaling from single transistors to byte-wide processing.',
      'pt-BR':
        'Unidade aritmética de 8 bits completa processando barramentos largos (/8). Demonstra a escala modular do projeto de transistores até o processamento de bytes.'
    },
    whatToObserve: {
      en: 'Calculates 8-bit operations (e.g. 42 + 15 = 57) seamlessly in real time. Notice how the /8 bus keeps the 8-bit schematic uncluttered and legible.',
      'pt-BR':
        'Calcula operações de 8 bits (ex: 42 + 15 = 57) em tempo real. Observe como o barramento /8 mantém o circuito organizado e legível.'
    },
    circuit: buildAlu8BitCircuit()
  },
  {
    id: 'tpl_modular_4bit_subtractor',
    level: 4,
    name: {
      en: 'Modular 4-Bit Adder & Subtractor (Chips & Logic Gates)',
      'pt-BR': 'Somador e Subtrator 4-Bit Modular (Chips e Portas Lógicas)'
    },
    summary: {
      en: 'High-level digital architecture built entirely with packaged logic chips (4BIT ADDER, XOR, NOT, AND). Open any chip to inspect the transistors inside!',
      'pt-BR':
        'Arquitetura digital modular construída inteiramente com chips empacotados (4BIT ADDER, XOR, NOT, AND). Abra qualquer chip para inspecionar os transistores internos!'
    },
    whatToObserve: {
      en: 'Observe the 4-bit subtraction and addition using 2s complement. Double-click or right-click any chip to open it and view its internal transistor network!',
      'pt-BR':
        'Observe a soma e subtração binária de 4 bits em complemento de 2. Dê duplo clique em qualquer chip para abri-lo e ver sua rede interna de transistores!'
    },
    circuit: buildModularSubtractorCircuit()
  },
  {
    id: 'tpl_bcd_7segment_decoder',
    level: 4,
    name: {
      en: 'BCD to 7-Segment Display Decoder (74LS248)',
      'pt-BR': 'Decodificador BCD para Display de 7 Segmentos (74LS248)'
    },
    summary: {
      en: 'Translates a 4-bit binary input (0000 to 1001) into signals for the 7 segments of an LED numerical display, following Sebastian Lagues architecture.',
      'pt-BR':
        'Traduz uma entrada binária de 4 bits (0000 a 1001) nos sinais dos 7 segmentos de um display numérico de LED, seguindo a arquitetura de Sebastian Lague.'
    },
    whatToObserve: {
      en: 'Flip the 4 binary input switches (D3..D0) and observe the corresponding decimal number (0-9) light up on the luminous 7-segment LED display.',
      'pt-BR':
        'Alterne as 4 chaves binárias de entrada (D3..D0) e observe o número decimal correspondente (0-9) se acender no display de LED de 7 segmentos.'
    },
    circuit: buildBcd7SegmentDecoderCircuit()
  },
  // ==========================================
  // LEVEL 5: MINIMAL COMPUTER (CPU)
  // ==========================================
  {
    id: 'tpl_ram_4x4',
    level: 5,
    name: { en: '4x4-Bit Memory Matrix (RAM)', 'pt-BR': 'Matriz de Memória 4x4 bits (RAM)' },
    summary: {
      en: 'Random Access Memory storing four 4-bit words with a 2-to-4 address decoder and CMOS multiplexed word outputs.',
      'pt-BR':
        'Memória de acesso aleatório que armazena quatro palavras de 4 bits com decodificador de endereço 2 para 4 e multiplexação CMOS.'
    },
    whatToObserve: {
      en: 'Switch A1 and A0 to select addresses 00, 01, 10, or 11. Observe the corresponding 4-bit word (3, 5, 8, 15) instantaneously retrieved onto the data bus.',
      'pt-BR':
        'Alterne A1 e A0 para selecionar endereços 00, 01, 10 ou 11. Observe a palavra de 4 bits correspondente (3, 5, 8, 15) sendo lida instantaneamente no barramento.'
    },
    circuit: buildRam4x4Circuit()
  },
  {
    id: 'tpl_instruction_decoder',
    level: 5,
    name: { en: '2-Bit Instruction Decoder', 'pt-BR': 'Decodificador de Instruções (2 bits)' },
    summary: {
      en: 'Decodes 2-bit opcodes into dedicated control lines for the CPU: LDA (00), ADD (01), OUT (10), and HLT (11).',
      'pt-BR':
        'Decodifica opcodes de 2 bits em linhas de controle dedicadas da CPU: LDA (00), ADD (01), OUT (10) e HLT (11).'
    },
    whatToObserve: {
      en: 'Toggle OP1 and OP0 to see how only the targeted CPU control line lights up, orchestrating the data path.',
      'pt-BR':
        'Alterne OP1 e OP0 para ver apenas a linha de controle selecionada acender, orquestrando o caminho de dados da CPU.'
    },
    circuit: buildInstructionDecoderCircuit()
  },
  {
    id: 'tpl_minimal_cpu',
    level: 5,
    name: { en: 'Complete Minimal Computer (CPU)', 'pt-BR': 'Computador Mínimo Completo (CPU)' },
    summary: {
      en: 'A complete, self-contained educational computer built from transistors. Includes a 2-bit Program Counter, Instruction Decoder, ALU, Accumulator register, and Output display running a binary addition program (3 + 5 = 8) to completion.',
      'pt-BR':
        'Um computador educacional completo construído puramente com transistores. Inclui Contador de Programa (PC de 2 bits), Decodificador de Instruções, ALU, Registrador Acumulador e Display de Saída executando o programa de soma binária (3 + 5 = 8) até a parada (HLT).'
    },
    whatToObserve: {
      en: 'Advance PC through 00 (LDA 3), 01 (ADD 5), 10 (OUT), and 11 (HLT). Watch the accumulator compute 3 + 5 = 8, project it to the output LEDs, and halt!',
      'pt-BR':
        'Avance o PC através dos passos 00 (LDA 3), 01 (ADD 5), 10 (OUT) e 11 (HLT). Observe o acumulador calcular 3 + 5 = 8, exibir nos LEDs de saída e acionar o HALT!'
    },
    circuit: buildMinimalCpuCircuit()
  }
];

function buildCascade4BitAdderCircuit(): CircuitData {
  const instances: CircuitData['instances'] = [
    // Operands A switches (3 = 0011 -> A0=1, A1=1, A2=0, A3=0)
    {
      id: 'sw_a0',
      type: 'prim:switch',
      x: 80,
      y: 120,
      rotation: 0,
      state: { value: '1' },
      label: 'A0'
    },
    {
      id: 'sw_a1',
      type: 'prim:switch',
      x: 80,
      y: 160,
      rotation: 0,
      state: { value: '1' },
      label: 'A1'
    },
    {
      id: 'sw_a2',
      type: 'prim:switch',
      x: 80,
      y: 200,
      rotation: 0,
      state: { value: '0' },
      label: 'A2'
    },
    {
      id: 'sw_a3',
      type: 'prim:switch',
      x: 80,
      y: 240,
      rotation: 0,
      state: { value: '0' },
      label: 'A3'
    },

    // Operands B switches (5 = 0101 -> B0=1, B1=0, B2=1, B3=0)
    {
      id: 'sw_b0',
      type: 'prim:switch',
      x: 80,
      y: 320,
      rotation: 0,
      state: { value: '1' },
      label: 'B0'
    },
    {
      id: 'sw_b1',
      type: 'prim:switch',
      x: 80,
      y: 360,
      rotation: 0,
      state: { value: '0' },
      label: 'B1'
    },
    {
      id: 'sw_b2',
      type: 'prim:switch',
      x: 80,
      y: 400,
      rotation: 0,
      state: { value: '1' },
      label: 'B2'
    },
    {
      id: 'sw_b3',
      type: 'prim:switch',
      x: 80,
      y: 440,
      rotation: 0,
      state: { value: '0' },
      label: 'B3'
    },

    // Carry In (0 for normal addition)
    {
      id: 'sw_cin',
      type: 'prim:switch',
      x: 80,
      y: 520,
      rotation: 0,
      state: { value: '0' },
      label: 'CIN'
    },

    // 4 Chained Full Adders in ascending diagonal steps (matching design image!)
    { id: 'adder0', type: 'comp:comp_full_adder', x: 260, y: 440, rotation: 0, label: 'ADDER' },
    { id: 'adder1', type: 'comp:comp_full_adder', x: 420, y: 360, rotation: 0, label: 'ADDER' },
    { id: 'adder2', type: 'comp:comp_full_adder', x: 580, y: 280, rotation: 0, label: 'ADDER' },
    { id: 'adder3', type: 'comp:comp_full_adder', x: 740, y: 200, rotation: 0, label: 'ADDER' },

    // Outputs
    { id: 'led_s0', type: 'prim:led', x: 920, y: 440, rotation: 0, label: 'S0' },
    { id: 'led_s1', type: 'prim:led', x: 920, y: 360, rotation: 0, label: 'S1' },
    { id: 'led_s2', type: 'prim:led', x: 920, y: 280, rotation: 0, label: 'S2' },
    { id: 'led_s3', type: 'prim:led', x: 920, y: 200, rotation: 0, label: 'S3' },
    { id: 'led_cout', type: 'prim:led', x: 920, y: 120, rotation: 0, label: 'COUT' }
  ];

  const wires: CircuitData['wires'] = [
    // Bit 0
    {
      id: 'w_a0',
      from: { instanceId: 'sw_a0', pinId: 'out' },
      to: { instanceId: 'adder0', pinId: 'in1' }
    },
    {
      id: 'w_b0',
      from: { instanceId: 'sw_b0', pinId: 'out' },
      to: { instanceId: 'adder0', pinId: 'in2' }
    },
    {
      id: 'w_cin',
      from: { instanceId: 'sw_cin', pinId: 'out' },
      to: { instanceId: 'adder0', pinId: 'in3' }
    },
    {
      id: 'w_s0',
      from: { instanceId: 'adder0', pinId: 'out1' },
      to: { instanceId: 'led_s0', pinId: 'in' }
    },
    {
      id: 'w_c0',
      from: { instanceId: 'adder0', pinId: 'out2' },
      to: { instanceId: 'adder1', pinId: 'in3' }
    },

    // Bit 1
    {
      id: 'w_a1',
      from: { instanceId: 'sw_a1', pinId: 'out' },
      to: { instanceId: 'adder1', pinId: 'in1' }
    },
    {
      id: 'w_b1',
      from: { instanceId: 'sw_b1', pinId: 'out' },
      to: { instanceId: 'adder1', pinId: 'in2' }
    },
    {
      id: 'w_s1',
      from: { instanceId: 'adder1', pinId: 'out1' },
      to: { instanceId: 'led_s1', pinId: 'in' }
    },
    {
      id: 'w_c1',
      from: { instanceId: 'adder1', pinId: 'out2' },
      to: { instanceId: 'adder2', pinId: 'in3' }
    },

    // Bit 2
    {
      id: 'w_a2',
      from: { instanceId: 'sw_a2', pinId: 'out' },
      to: { instanceId: 'adder2', pinId: 'in1' }
    },
    {
      id: 'w_b2',
      from: { instanceId: 'sw_b2', pinId: 'out' },
      to: { instanceId: 'adder2', pinId: 'in2' }
    },
    {
      id: 'w_s2',
      from: { instanceId: 'adder2', pinId: 'out1' },
      to: { instanceId: 'led_s2', pinId: 'in' }
    },
    {
      id: 'w_c2',
      from: { instanceId: 'adder2', pinId: 'out2' },
      to: { instanceId: 'adder3', pinId: 'in3' }
    },

    // Bit 3
    {
      id: 'w_a3',
      from: { instanceId: 'sw_a3', pinId: 'out' },
      to: { instanceId: 'adder3', pinId: 'in1' }
    },
    {
      id: 'w_b3',
      from: { instanceId: 'sw_b3', pinId: 'out' },
      to: { instanceId: 'adder3', pinId: 'in2' }
    },
    {
      id: 'w_s3',
      from: { instanceId: 'adder3', pinId: 'out1' },
      to: { instanceId: 'led_s3', pinId: 'in' }
    },
    {
      id: 'w_cout',
      from: { instanceId: 'adder3', pinId: 'out2' },
      to: { instanceId: 'led_cout', pinId: 'in' }
    }
  ];

  return {
    schemaVersion: 1,
    id: 'circ_tpl_4bit_adder_cascade',
    name: '4-Bit Adder (Cascaded)',
    instances,
    wires
  };
}

function buildSrLatchCircuit(): CircuitData {
  const instances: CircuitData['instances'] = [
    {
      id: 'sw_r',
      type: 'prim:switch',
      x: 100,
      y: 160,
      rotation: 0,
      state: { value: '0' },
      label: 'R'
    },
    {
      id: 'sw_s',
      type: 'prim:switch',
      x: 100,
      y: 320,
      rotation: 0,
      state: { value: '0' },
      label: 'S'
    },
    { id: 'nor1', type: 'comp:comp_nor', x: 260, y: 180, rotation: 0, label: 'NOR' },
    { id: 'nor2', type: 'comp:comp_nor', x: 260, y: 300, rotation: 0, label: 'NOR' },
    { id: 'led_q', type: 'prim:led', x: 440, y: 180, rotation: 0, label: 'Q' },
    { id: 'led_qn', type: 'prim:led', x: 440, y: 300, rotation: 0, label: 'Q̄' }
  ];
  const wires: CircuitData['wires'] = [
    {
      id: 'w1',
      from: { instanceId: 'sw_r', pinId: 'out' },
      to: { instanceId: 'nor1', pinId: 'in1' }
    },
    {
      id: 'w2',
      from: { instanceId: 'nor2', pinId: 'out' },
      to: { instanceId: 'nor1', pinId: 'in2' }
    },
    {
      id: 'w3',
      from: { instanceId: 'nor1', pinId: 'out' },
      to: { instanceId: 'led_q', pinId: 'in' }
    },
    {
      id: 'w4',
      from: { instanceId: 'nor1', pinId: 'out' },
      to: { instanceId: 'nor2', pinId: 'in1' }
    },
    {
      id: 'w5',
      from: { instanceId: 'sw_s', pinId: 'out' },
      to: { instanceId: 'nor2', pinId: 'in2' }
    },
    {
      id: 'w6',
      from: { instanceId: 'nor2', pinId: 'out' },
      to: { instanceId: 'led_qn', pinId: 'in' }
    }
  ];

  return {
    schemaVersion: 1,
    id: 'circ_tpl_sr_latch',
    name: 'SR Latch',
    instances,
    wires
  };
}

function buildDLatchCircuit(): CircuitData {
  const instances: CircuitData['instances'] = [
    {
      id: 'sw_d',
      type: 'prim:switch',
      x: 80,
      y: 160,
      rotation: 0,
      state: { value: '0' },
      label: 'D'
    },
    {
      id: 'sw_e',
      type: 'prim:switch',
      x: 80,
      y: 280,
      rotation: 0,
      state: { value: '1' },
      label: 'ENABLE'
    },
    { id: 'inv_d', type: 'comp:comp_not', x: 180, y: 220, rotation: 0, label: 'NOT' },
    { id: 'nand1', type: 'comp:comp_nand', x: 280, y: 160, rotation: 0, label: 'NAND' },
    { id: 'nand2', type: 'comp:comp_nand', x: 280, y: 280, rotation: 0, label: 'NAND' },
    { id: 'nand3', type: 'comp:comp_nand', x: 420, y: 180, rotation: 0, label: 'NAND' },
    { id: 'nand4', type: 'comp:comp_nand', x: 420, y: 260, rotation: 0, label: 'NAND' },
    { id: 'led_q', type: 'prim:led', x: 580, y: 180, rotation: 0, label: 'Q' },
    { id: 'led_qn', type: 'prim:led', x: 580, y: 260, rotation: 0, label: 'Q̄' }
  ];
  const wires: CircuitData['wires'] = [
    {
      id: 'w_d_not',
      from: { instanceId: 'sw_d', pinId: 'out' },
      to: { instanceId: 'inv_d', pinId: 'in' }
    },
    {
      id: 'w_d_n1',
      from: { instanceId: 'sw_d', pinId: 'out' },
      to: { instanceId: 'nand1', pinId: 'in1' }
    },
    {
      id: 'w_e_n1',
      from: { instanceId: 'sw_e', pinId: 'out' },
      to: { instanceId: 'nand1', pinId: 'in2' }
    },
    {
      id: 'w_nd_n2',
      from: { instanceId: 'inv_d', pinId: 'out' },
      to: { instanceId: 'nand2', pinId: 'in1' }
    },
    {
      id: 'w_e_n2',
      from: { instanceId: 'sw_e', pinId: 'out' },
      to: { instanceId: 'nand2', pinId: 'in2' }
    },
    {
      id: 'w_s_n3',
      from: { instanceId: 'nand1', pinId: 'out' },
      to: { instanceId: 'nand3', pinId: 'in1' }
    },
    {
      id: 'w_fb_qn',
      from: { instanceId: 'nand4', pinId: 'out' },
      to: { instanceId: 'nand3', pinId: 'in2' }
    },
    {
      id: 'w_fb_q',
      from: { instanceId: 'nand3', pinId: 'out' },
      to: { instanceId: 'nand4', pinId: 'in1' }
    },
    {
      id: 'w_r_n4',
      from: { instanceId: 'nand2', pinId: 'out' },
      to: { instanceId: 'nand4', pinId: 'in2' }
    },
    {
      id: 'w_latch_q',
      from: { instanceId: 'nand3', pinId: 'out' },
      to: { instanceId: 'led_q', pinId: 'in' }
    },
    {
      id: 'w_latch_qn',
      from: { instanceId: 'nand4', pinId: 'out' },
      to: { instanceId: 'led_qn', pinId: 'in' }
    }
  ];

  return {
    schemaVersion: 1,
    id: 'circ_tpl_d_latch',
    name: 'Gated D Latch',
    instances,
    wires
  };
}

function buildDFlipFlopCircuit(): CircuitData {
  const instances: CircuitData['instances'] = [
    {
      id: 'sw_d',
      type: 'prim:switch',
      x: 80,
      y: 160,
      rotation: 0,
      state: { value: '0' },
      label: 'D'
    },
    {
      id: 'clk1',
      type: 'prim:clock',
      x: 80,
      y: 340,
      rotation: 0,
      state: { value: '0' },
      label: 'CLK'
    },
    { id: 'inv_clk', type: 'comp:comp_not', x: 180, y: 340, rotation: 0, label: 'NOT' },
    { id: 'inv_m_d', type: 'comp:comp_not', x: 180, y: 160, rotation: 0, label: 'NOT' },
    { id: 'm_nand1', type: 'comp:comp_nand', x: 280, y: 140, rotation: 0, label: 'NAND' },
    { id: 'm_nand2', type: 'comp:comp_nand', x: 280, y: 240, rotation: 0, label: 'NAND' },
    { id: 'm_nand3', type: 'comp:comp_nand', x: 380, y: 160, rotation: 0, label: 'NAND' },
    { id: 'm_nand4', type: 'comp:comp_nand', x: 380, y: 220, rotation: 0, label: 'NAND' },
    { id: 's_nand1', type: 'comp:comp_nand', x: 500, y: 140, rotation: 0, label: 'NAND' },
    { id: 's_nand2', type: 'comp:comp_nand', x: 500, y: 240, rotation: 0, label: 'NAND' },
    { id: 's_nand3', type: 'comp:comp_nand', x: 620, y: 160, rotation: 0, label: 'NAND' },
    { id: 's_nand4', type: 'comp:comp_nand', x: 620, y: 220, rotation: 0, label: 'NAND' },
    { id: 'led_q', type: 'prim:led', x: 740, y: 160, rotation: 0, label: 'Q' },
    { id: 'probe_q', type: 'prim:probe', x: 740, y: 240, rotation: 0, label: 'OUT' }
  ];
  const wires: CircuitData['wires'] = [
    {
      id: 'w_clk_inv',
      from: { instanceId: 'clk1', pinId: 'out' },
      to: { instanceId: 'inv_clk', pinId: 'in' }
    },
    {
      id: 'w_d_inv',
      from: { instanceId: 'sw_d', pinId: 'out' },
      to: { instanceId: 'inv_m_d', pinId: 'in' }
    },
    {
      id: 'w_d_mn1',
      from: { instanceId: 'sw_d', pinId: 'out' },
      to: { instanceId: 'm_nand1', pinId: 'in1' }
    },
    {
      id: 'w_c_mn1',
      from: { instanceId: 'inv_clk', pinId: 'out' },
      to: { instanceId: 'm_nand1', pinId: 'in2' }
    },
    {
      id: 'w_nd_mn2',
      from: { instanceId: 'inv_m_d', pinId: 'out' },
      to: { instanceId: 'm_nand2', pinId: 'in1' }
    },
    {
      id: 'w_c_mn2',
      from: { instanceId: 'inv_clk', pinId: 'out' },
      to: { instanceId: 'm_nand2', pinId: 'in2' }
    },
    {
      id: 'w_ms_mn3',
      from: { instanceId: 'm_nand1', pinId: 'out' },
      to: { instanceId: 'm_nand3', pinId: 'in1' }
    },
    {
      id: 'w_mqn_mn3',
      from: { instanceId: 'm_nand4', pinId: 'out' },
      to: { instanceId: 'm_nand3', pinId: 'in2' }
    },
    {
      id: 'w_mq_mn4',
      from: { instanceId: 'm_nand3', pinId: 'out' },
      to: { instanceId: 'm_nand4', pinId: 'in1' }
    },
    {
      id: 'w_mr_mn4',
      from: { instanceId: 'm_nand2', pinId: 'out' },
      to: { instanceId: 'm_nand4', pinId: 'in2' }
    },
    {
      id: 'w_mq_sn1',
      from: { instanceId: 'm_nand3', pinId: 'out' },
      to: { instanceId: 's_nand1', pinId: 'in1' }
    },
    {
      id: 'w_clk_sn1',
      from: { instanceId: 'clk1', pinId: 'out' },
      to: { instanceId: 's_nand1', pinId: 'in2' }
    },
    {
      id: 'w_mqn_sn2',
      from: { instanceId: 'm_nand4', pinId: 'out' },
      to: { instanceId: 's_nand2', pinId: 'in1' }
    },
    {
      id: 'w_clk_sn2',
      from: { instanceId: 'clk1', pinId: 'out' },
      to: { instanceId: 's_nand2', pinId: 'in2' }
    },
    {
      id: 'w_ss_sn3',
      from: { instanceId: 's_nand1', pinId: 'out' },
      to: { instanceId: 's_nand3', pinId: 'in1' }
    },
    {
      id: 'w_sqn_sn3',
      from: { instanceId: 's_nand4', pinId: 'out' },
      to: { instanceId: 's_nand3', pinId: 'in2' }
    },
    {
      id: 'w_sq_sn4',
      from: { instanceId: 's_nand3', pinId: 'out' },
      to: { instanceId: 's_nand4', pinId: 'in1' }
    },
    {
      id: 'w_sr_sn4',
      from: { instanceId: 's_nand2', pinId: 'out' },
      to: { instanceId: 's_nand4', pinId: 'in2' }
    },
    {
      id: 'w_ff_led',
      from: { instanceId: 's_nand3', pinId: 'out' },
      to: { instanceId: 'led_q', pinId: 'in' }
    },
    {
      id: 'w_ff_probe',
      from: { instanceId: 's_nand3', pinId: 'out' },
      to: { instanceId: 'probe_q', pinId: 'in' }
    }
  ];

  return {
    schemaVersion: 1,
    id: 'circ_tpl_d_flip_flop',
    name: 'D Flip-Flop',
    instances,
    wires
  };
}

function buildRegisterCircuit(): CircuitData {
  const instances: CircuitData['instances'] = [
    {
      id: 'sw_data',
      type: 'prim:switch',
      x: 60,
      y: 120,
      rotation: 0,
      state: { value: '0' },
      label: 'DATA'
    },
    {
      id: 'sw_load',
      type: 'prim:switch',
      x: 60,
      y: 220,
      rotation: 0,
      state: { value: '1' },
      label: 'LOAD'
    },
    {
      id: 'clk1',
      type: 'prim:clock',
      x: 60,
      y: 340,
      rotation: 0,
      state: { value: '0' },
      label: 'CLK'
    },
    // MUX: Data with Load, Feedback with NOT(Load)
    { id: 'inv_load', type: 'comp:comp_not', x: 160, y: 240, rotation: 0, label: 'NOT' },
    { id: 'and_data', type: 'comp:comp_and', x: 250, y: 130, rotation: 0, label: 'AND' },
    { id: 'and_fb', type: 'comp:comp_and', x: 250, y: 230, rotation: 0, label: 'AND' },
    { id: 'or_next', type: 'comp:comp_or', x: 350, y: 180, rotation: 0, label: 'OR' },
    // D Flip-Flop
    { id: 'inv_clk', type: 'comp:comp_not', x: 350, y: 340, rotation: 0, label: 'NOT' },
    { id: 'inv_d', type: 'comp:comp_not', x: 430, y: 180, rotation: 0, label: 'NOT' },
    { id: 'm_nand1', type: 'comp:comp_nand', x: 500, y: 140, rotation: 0, label: 'NAND' },
    { id: 'm_nand2', type: 'comp:comp_nand', x: 500, y: 240, rotation: 0, label: 'NAND' },
    { id: 'm_nand3', type: 'comp:comp_nand', x: 600, y: 160, rotation: 0, label: 'NAND' },
    { id: 'm_nand4', type: 'comp:comp_nand', x: 600, y: 220, rotation: 0, label: 'NAND' },
    { id: 's_nand1', type: 'comp:comp_nand', x: 700, y: 140, rotation: 0, label: 'NAND' },
    { id: 's_nand2', type: 'comp:comp_nand', x: 700, y: 240, rotation: 0, label: 'NAND' },
    { id: 's_nand3', type: 'comp:comp_nand', x: 800, y: 160, rotation: 0, label: 'NAND' },
    { id: 's_nand4', type: 'comp:comp_nand', x: 800, y: 220, rotation: 0, label: 'NAND' },
    // Outputs
    { id: 'led_q', type: 'prim:led', x: 920, y: 160, rotation: 0, label: 'Q' },
    { id: 'probe_q', type: 'prim:probe', x: 920, y: 240, rotation: 0, label: 'OUT' }
  ];
  const wires: CircuitData['wires'] = [
    // Invert LOAD
    {
      id: 'w_inv_load',
      from: { instanceId: 'sw_load', pinId: 'out' },
      to: { instanceId: 'inv_load', pinId: 'in' }
    },
    // MUX AND gates
    {
      id: 'w_d_and',
      from: { instanceId: 'sw_data', pinId: 'out' },
      to: { instanceId: 'and_data', pinId: 'in1' }
    },
    {
      id: 'w_l_and',
      from: { instanceId: 'sw_load', pinId: 'out' },
      to: { instanceId: 'and_data', pinId: 'in2' }
    },
    {
      id: 'w_fb_and',
      from: { instanceId: 's_nand3', pinId: 'out' },
      to: { instanceId: 'and_fb', pinId: 'in1' }
    },
    {
      id: 'w_nl_and',
      from: { instanceId: 'inv_load', pinId: 'out' },
      to: { instanceId: 'and_fb', pinId: 'in2' }
    },
    // MUX OR
    {
      id: 'w_d_or',
      from: { instanceId: 'and_data', pinId: 'out' },
      to: { instanceId: 'or_next', pinId: 'in1' }
    },
    {
      id: 'w_fb_or',
      from: { instanceId: 'and_fb', pinId: 'out' },
      to: { instanceId: 'or_next', pinId: 'in2' }
    },
    // CLK inversion
    {
      id: 'w_clk_inv',
      from: { instanceId: 'clk1', pinId: 'out' },
      to: { instanceId: 'inv_clk', pinId: 'in' }
    },
    // Next D inversion
    {
      id: 'w_d_inv',
      from: { instanceId: 'or_next', pinId: 'out' },
      to: { instanceId: 'inv_d', pinId: 'in' }
    },
    // Master
    {
      id: 'w_d_mn1',
      from: { instanceId: 'or_next', pinId: 'out' },
      to: { instanceId: 'm_nand1', pinId: 'in1' }
    },
    {
      id: 'w_c_mn1',
      from: { instanceId: 'inv_clk', pinId: 'out' },
      to: { instanceId: 'm_nand1', pinId: 'in2' }
    },
    {
      id: 'w_nd_mn2',
      from: { instanceId: 'inv_d', pinId: 'out' },
      to: { instanceId: 'm_nand2', pinId: 'in1' }
    },
    {
      id: 'w_c_mn2',
      from: { instanceId: 'inv_clk', pinId: 'out' },
      to: { instanceId: 'm_nand2', pinId: 'in2' }
    },
    {
      id: 'w_ms_mn3',
      from: { instanceId: 'm_nand1', pinId: 'out' },
      to: { instanceId: 'm_nand3', pinId: 'in1' }
    },
    {
      id: 'w_mqn_mn3',
      from: { instanceId: 'm_nand4', pinId: 'out' },
      to: { instanceId: 'm_nand3', pinId: 'in2' }
    },
    {
      id: 'w_mq_mn4',
      from: { instanceId: 'm_nand3', pinId: 'out' },
      to: { instanceId: 'm_nand4', pinId: 'in1' }
    },
    {
      id: 'w_mr_mn4',
      from: { instanceId: 'm_nand2', pinId: 'out' },
      to: { instanceId: 'm_nand4', pinId: 'in2' }
    },
    // Slave
    {
      id: 'w_mq_sn1',
      from: { instanceId: 'm_nand3', pinId: 'out' },
      to: { instanceId: 's_nand1', pinId: 'in1' }
    },
    {
      id: 'w_clk_sn1',
      from: { instanceId: 'clk1', pinId: 'out' },
      to: { instanceId: 's_nand1', pinId: 'in2' }
    },
    {
      id: 'w_mqn_sn2',
      from: { instanceId: 'm_nand4', pinId: 'out' },
      to: { instanceId: 's_nand2', pinId: 'in1' }
    },
    {
      id: 'w_clk_sn2',
      from: { instanceId: 'clk1', pinId: 'out' },
      to: { instanceId: 's_nand2', pinId: 'in2' }
    },
    {
      id: 'w_ss_sn3',
      from: { instanceId: 's_nand1', pinId: 'out' },
      to: { instanceId: 's_nand3', pinId: 'in1' }
    },
    {
      id: 'w_sqn_sn3',
      from: { instanceId: 's_nand4', pinId: 'out' },
      to: { instanceId: 's_nand3', pinId: 'in2' }
    },
    {
      id: 'w_sq_sn4',
      from: { instanceId: 's_nand3', pinId: 'out' },
      to: { instanceId: 's_nand4', pinId: 'in1' }
    },
    {
      id: 'w_sr_sn4',
      from: { instanceId: 's_nand2', pinId: 'out' },
      to: { instanceId: 's_nand4', pinId: 'in2' }
    },
    // Outputs
    {
      id: 'w_reg_led',
      from: { instanceId: 's_nand3', pinId: 'out' },
      to: { instanceId: 'led_q', pinId: 'in' }
    },
    {
      id: 'w_reg_probe',
      from: { instanceId: 's_nand3', pinId: 'out' },
      to: { instanceId: 'probe_q', pinId: 'in' }
    }
  ];

  return {
    schemaVersion: 1,
    id: 'circ_tpl_1bit_register',
    name: '1-Bit Register with Load',
    instances,
    wires
  };
}

function buildBusMux4BitCircuit(): CircuitData {
  const instances: CircuitData['instances'] = [
    {
      id: 'sw_sel',
      type: 'prim:switch',
      x: 50,
      y: 250,
      rotation: 0,
      state: { value: '0' },
      label: 'SEL'
    },
    { id: 'inv_sel', type: 'comp:comp_not', x: 150, y: 250, rotation: 0, label: 'NOT' },
    { id: 'join_a', type: 'prim:bus_joiner', x: 120, y: 110, rotation: 0, bitWidth: 4 },
    { id: 'join_b', type: 'prim:bus_joiner', x: 120, y: 400, rotation: 0, bitWidth: 4 },
    { id: 'split_a', type: 'prim:bus_splitter', x: 200, y: 110, rotation: 0, bitWidth: 4 },
    { id: 'split_b', type: 'prim:bus_splitter', x: 200, y: 400, rotation: 0, bitWidth: 4 },
    { id: 'join_y', type: 'prim:bus_joiner', x: 620, y: 250, rotation: 0, bitWidth: 4 },
    { id: 'split_y', type: 'prim:bus_splitter', x: 700, y: 250, rotation: 0, bitWidth: 4 }
  ];
  const wires: CircuitData['wires'] = [
    {
      id: 'w_inv_sel',
      from: { instanceId: 'sw_sel', pinId: 'out' },
      to: { instanceId: 'inv_sel', pinId: 'in' }
    },
    {
      id: 'w_bus_a',
      from: { instanceId: 'join_a', pinId: 'bus' },
      to: { instanceId: 'split_a', pinId: 'bus' },
      bitWidth: 4
    },
    {
      id: 'w_bus_b',
      from: { instanceId: 'join_b', pinId: 'bus' },
      to: { instanceId: 'split_b', pinId: 'bus' },
      bitWidth: 4
    },
    {
      id: 'w_bus_y',
      from: { instanceId: 'join_y', pinId: 'bus' },
      to: { instanceId: 'split_y', pinId: 'bus' },
      bitWidth: 4
    }
  ];

  for (let i = 0; i < 4; i++) {
    instances.push(
      {
        id: `sw_a${i}`,
        type: 'prim:switch',
        x: 50,
        y: 60 + i * 35,
        rotation: 0,
        state: { value: i === 0 || i === 2 ? '1' : '0' },
        label: `A${i}`
      },
      {
        id: `sw_b${i}`,
        type: 'prim:switch',
        x: 50,
        y: 350 + i * 35,
        rotation: 0,
        state: { value: i === 1 || i === 3 ? '1' : '0' },
        label: `B${i}`
      },
      {
        id: `and_a_${i}`,
        type: 'comp:comp_and',
        x: 340,
        y: 80 + i * 90,
        rotation: 0,
        label: 'AND'
      },
      {
        id: `and_b_${i}`,
        type: 'comp:comp_and',
        x: 340,
        y: 130 + i * 90,
        rotation: 0,
        label: 'AND'
      },
      { id: `or_y_${i}`, type: 'comp:comp_or', x: 480, y: 105 + i * 90, rotation: 0, label: 'OR' },
      { id: `led_y${i}`, type: 'prim:led', x: 800, y: 190 + i * 40, rotation: 0, label: `Y${i}` }
    );
    wires.push(
      {
        id: `w_ja_${i}`,
        from: { instanceId: `sw_a${i}`, pinId: 'out' },
        to: { instanceId: 'join_a', pinId: `bit${i}` }
      },
      {
        id: `w_jb_${i}`,
        from: { instanceId: `sw_b${i}`, pinId: 'out' },
        to: { instanceId: 'join_b', pinId: `bit${i}` }
      },
      {
        id: `w_a_in_${i}`,
        from: { instanceId: 'split_a', pinId: `bit${i}` },
        to: { instanceId: `and_a_${i}`, pinId: 'in1' }
      },
      {
        id: `w_asel_in_${i}`,
        from: { instanceId: 'inv_sel', pinId: 'out' },
        to: { instanceId: `and_a_${i}`, pinId: 'in2' }
      },
      {
        id: `w_b_in_${i}`,
        from: { instanceId: 'split_b', pinId: `bit${i}` },
        to: { instanceId: `and_b_${i}`, pinId: 'in1' }
      },
      {
        id: `w_bsel_in_${i}`,
        from: { instanceId: 'sw_sel', pinId: 'out' },
        to: { instanceId: `and_b_${i}`, pinId: 'in2' }
      },
      {
        id: `w_ora_${i}`,
        from: { instanceId: `and_a_${i}`, pinId: 'out' },
        to: { instanceId: `or_y_${i}`, pinId: 'in1' }
      },
      {
        id: `w_orb_${i}`,
        from: { instanceId: `and_b_${i}`, pinId: 'out' },
        to: { instanceId: `or_y_${i}`, pinId: 'in2' }
      },
      {
        id: `w_out_mux_${i}`,
        from: { instanceId: `or_y_${i}`, pinId: 'out' },
        to: { instanceId: 'join_y', pinId: `bit${i}` }
      },
      {
        id: `w_led_${i}`,
        from: { instanceId: 'split_y', pinId: `bit${i}` },
        to: { instanceId: `led_y${i}`, pinId: 'in' }
      }
    );
  }

  return { schemaVersion: 1, id: 'circ_tpl_bus_mux_4bit', name: '4-Bit Bus MUX', instances, wires };
}

function buildDecoder2to4Circuit(): CircuitData {
  const instances: CircuitData['instances'] = [
    {
      id: 'sw_a0',
      type: 'prim:switch',
      x: 50,
      y: 150,
      rotation: 0,
      state: { value: '0' },
      label: 'A0'
    },
    {
      id: 'sw_a1',
      type: 'prim:switch',
      x: 50,
      y: 300,
      rotation: 0,
      state: { value: '0' },
      label: 'A1'
    },
    { id: 'inv_a0', type: 'comp:comp_not', x: 140, y: 150, rotation: 0, label: 'NOT' },
    { id: 'inv_a1', type: 'comp:comp_not', x: 140, y: 300, rotation: 0, label: 'NOT' },
    { id: 'and_0', type: 'comp:comp_and', x: 300, y: 100, rotation: 0, label: 'AND' },
    { id: 'and_1', type: 'comp:comp_and', x: 300, y: 200, rotation: 0, label: 'AND' },
    { id: 'and_2', type: 'comp:comp_and', x: 300, y: 300, rotation: 0, label: 'AND' },
    { id: 'and_3', type: 'comp:comp_and', x: 300, y: 400, rotation: 0, label: 'AND' },
    { id: 'led_y0', type: 'prim:led', x: 480, y: 100, rotation: 0, label: 'Y0' },
    { id: 'led_y1', type: 'prim:led', x: 480, y: 200, rotation: 0, label: 'Y1' },
    { id: 'led_y2', type: 'prim:led', x: 480, y: 300, rotation: 0, label: 'Y2' },
    { id: 'led_y3', type: 'prim:led', x: 480, y: 400, rotation: 0, label: 'Y3' }
  ];
  const wires: CircuitData['wires'] = [
    {
      id: 'w_inv_a0',
      from: { instanceId: 'sw_a0', pinId: 'out' },
      to: { instanceId: 'inv_a0', pinId: 'in' }
    },
    {
      id: 'w_inv_a1',
      from: { instanceId: 'sw_a1', pinId: 'out' },
      to: { instanceId: 'inv_a1', pinId: 'in' }
    },
    // Y0 = notA1 AND notA0
    {
      id: 'w_y0_a1',
      from: { instanceId: 'inv_a1', pinId: 'out' },
      to: { instanceId: 'and_0', pinId: 'in1' }
    },
    {
      id: 'w_y0_a0',
      from: { instanceId: 'inv_a0', pinId: 'out' },
      to: { instanceId: 'and_0', pinId: 'in2' }
    },
    {
      id: 'w_y0_out',
      from: { instanceId: 'and_0', pinId: 'out' },
      to: { instanceId: 'led_y0', pinId: 'in' }
    },
    // Y1 = notA1 AND A0
    {
      id: 'w_y1_a1',
      from: { instanceId: 'inv_a1', pinId: 'out' },
      to: { instanceId: 'and_1', pinId: 'in1' }
    },
    {
      id: 'w_y1_a0',
      from: { instanceId: 'sw_a0', pinId: 'out' },
      to: { instanceId: 'and_1', pinId: 'in2' }
    },
    {
      id: 'w_y1_out',
      from: { instanceId: 'and_1', pinId: 'out' },
      to: { instanceId: 'led_y1', pinId: 'in' }
    },
    // Y2 = A1 AND notA0
    {
      id: 'w_y2_a1',
      from: { instanceId: 'sw_a1', pinId: 'out' },
      to: { instanceId: 'and_2', pinId: 'in1' }
    },
    {
      id: 'w_y2_a0',
      from: { instanceId: 'inv_a0', pinId: 'out' },
      to: { instanceId: 'and_2', pinId: 'in2' }
    },
    {
      id: 'w_y2_out',
      from: { instanceId: 'and_2', pinId: 'out' },
      to: { instanceId: 'led_y2', pinId: 'in' }
    },
    // Y3 = A1 AND A0
    {
      id: 'w_y3_a1',
      from: { instanceId: 'sw_a1', pinId: 'out' },
      to: { instanceId: 'and_3', pinId: 'in1' }
    },
    {
      id: 'w_y3_a0',
      from: { instanceId: 'sw_a0', pinId: 'out' },
      to: { instanceId: 'and_3', pinId: 'in2' }
    },
    {
      id: 'w_y3_out',
      from: { instanceId: 'and_3', pinId: 'out' },
      to: { instanceId: 'led_y3', pinId: 'in' }
    }
  ];

  return { schemaVersion: 1, id: 'circ_tpl_decoder_2to4', name: 'Decoder 2:4', instances, wires };
}

function buildAlu4BitCircuit(): CircuitData {
  const instances: CircuitData['instances'] = [
    {
      id: 'sw_op0',
      type: 'prim:switch',
      x: 50,
      y: 300,
      rotation: 0,
      state: { value: '0' },
      label: 'OP0'
    },
    {
      id: 'sw_op1',
      type: 'prim:switch',
      x: 50,
      y: 350,
      rotation: 0,
      state: { value: '1' },
      label: 'OP1'
    },
    { id: 'inv_op0', type: 'comp:comp_not', x: 150, y: 300, rotation: 0, label: 'NOT' },
    { id: 'inv_op1', type: 'comp:comp_not', x: 150, y: 350, rotation: 0, label: 'NOT' },
    { id: 'join_a', type: 'prim:bus_joiner', x: 120, y: 150, rotation: 0, bitWidth: 4 },
    { id: 'join_b', type: 'prim:bus_joiner', x: 120, y: 450, rotation: 0, bitWidth: 4 },
    { id: 'split_a', type: 'prim:bus_splitter', x: 200, y: 150, rotation: 0, bitWidth: 4 },
    { id: 'split_b', type: 'prim:bus_splitter', x: 200, y: 450, rotation: 0, bitWidth: 4 },
    { id: 'gnd_cin', type: 'prim:gnd', x: 260, y: 260, rotation: 0 },
    {
      id: 'adder4',
      type: 'comp:comp_4bit_adder',
      x: 340,
      y: 200,
      rotation: 0,
      label: '4BIT ADDER'
    },
    { id: 'join_y', type: 'prim:bus_joiner', x: 740, y: 250, rotation: 0, bitWidth: 4 },
    { id: 'split_y', type: 'prim:bus_splitter', x: 820, y: 250, rotation: 0, bitWidth: 4 },
    { id: 'led_cout', type: 'prim:led', x: 920, y: 380, rotation: 0, label: 'CARRY' }
  ];
  const wires: CircuitData['wires'] = [
    {
      id: 'w_inv_op0',
      from: { instanceId: 'sw_op0', pinId: 'out' },
      to: { instanceId: 'inv_op0', pinId: 'in' }
    },
    {
      id: 'w_inv_op1',
      from: { instanceId: 'sw_op1', pinId: 'out' },
      to: { instanceId: 'inv_op1', pinId: 'in' }
    },
    {
      id: 'w_bus_a',
      from: { instanceId: 'join_a', pinId: 'bus' },
      to: { instanceId: 'split_a', pinId: 'bus' },
      bitWidth: 4
    },
    {
      id: 'w_bus_b',
      from: { instanceId: 'join_b', pinId: 'bus' },
      to: { instanceId: 'split_b', pinId: 'bus' },
      bitWidth: 4
    },
    {
      id: 'w_bus_y',
      from: { instanceId: 'join_y', pinId: 'bus' },
      to: { instanceId: 'split_y', pinId: 'bus' },
      bitWidth: 4
    },
    // Adder CIN grounded
    {
      id: 'w_adder_cin',
      from: { instanceId: 'gnd_cin', pinId: 'out' },
      to: { instanceId: 'adder4', pinId: 'cin' }
    },
    // Adder COUT
    {
      id: 'w_cout',
      from: { instanceId: 'adder4', pinId: 'cout' },
      to: { instanceId: 'led_cout', pinId: 'in' }
    }
  ];

  for (let i = 0; i < 4; i++) {
    instances.push(
      {
        id: `sw_a${i}`,
        type: 'prim:switch',
        x: 50,
        y: 80 + i * 35,
        rotation: 0,
        state: { value: i === 0 || i === 1 ? '1' : '0' },
        label: `A${i}`
      },
      {
        id: `sw_b${i}`,
        type: 'prim:switch',
        x: 50,
        y: 400 + i * 35,
        rotation: 0,
        state: { value: i === 0 || i === 2 ? '1' : '0' },
        label: `B${i}`
      },
      { id: `and_${i}`, type: 'comp:comp_and', x: 300, y: 70 + i * 90, rotation: 0, label: 'AND' },
      { id: `or_${i}`, type: 'comp:comp_or', x: 300, y: 110 + i * 90, rotation: 0, label: 'OR' },
      // Logic MUX (OP0: 0->AND, 1->OR)
      {
        id: `and_cand_${i}`,
        type: 'comp:comp_and',
        x: 440,
        y: 70 + i * 90,
        rotation: 0,
        label: 'AND'
      },
      {
        id: `and_cor_${i}`,
        type: 'comp:comp_and',
        x: 440,
        y: 110 + i * 90,
        rotation: 0,
        label: 'AND'
      },
      {
        id: `or_logic_${i}`,
        type: 'comp:comp_or',
        x: 520,
        y: 90 + i * 90,
        rotation: 0,
        label: 'OR'
      },
      // Final MUX (OP1: 0->Logic, 1->ADD)
      {
        id: `and_clogic_${i}`,
        type: 'comp:comp_and',
        x: 600,
        y: 80 + i * 90,
        rotation: 0,
        label: 'AND'
      },
      {
        id: `and_cadd_${i}`,
        type: 'comp:comp_and',
        x: 600,
        y: 120 + i * 90,
        rotation: 0,
        label: 'AND'
      },
      {
        id: `or_final_${i}`,
        type: 'comp:comp_or',
        x: 680,
        y: 100 + i * 90,
        rotation: 0,
        label: 'OR'
      },
      { id: `led_y${i}`, type: 'prim:led', x: 920, y: 200 + i * 35, rotation: 0, label: `Y${i}` }
    );
    wires.push(
      {
        id: `w_ina_${i}`,
        from: { instanceId: `sw_a${i}`, pinId: 'out' },
        to: { instanceId: 'join_a', pinId: `bit${i}` }
      },
      {
        id: `w_inb_${i}`,
        from: { instanceId: `sw_b${i}`, pinId: 'out' },
        to: { instanceId: 'join_b', pinId: `bit${i}` }
      },
      // Connect to 4-bit adder
      {
        id: `w_add_a_${i}`,
        from: { instanceId: 'split_a', pinId: `bit${i}` },
        to: { instanceId: 'adder4', pinId: `a${i}` }
      },
      {
        id: `w_add_b_${i}`,
        from: { instanceId: 'split_b', pinId: `bit${i}` },
        to: { instanceId: 'adder4', pinId: `b${i}` }
      },
      // Connect to bitwise AND
      {
        id: `w_and_a_${i}`,
        from: { instanceId: 'split_a', pinId: `bit${i}` },
        to: { instanceId: `and_${i}`, pinId: 'in1' }
      },
      {
        id: `w_and_b_${i}`,
        from: { instanceId: 'split_b', pinId: `bit${i}` },
        to: { instanceId: `and_${i}`, pinId: 'in2' }
      },
      // Connect to bitwise OR
      {
        id: `w_or_a_${i}`,
        from: { instanceId: 'split_a', pinId: `bit${i}` },
        to: { instanceId: `or_${i}`, pinId: 'in1' }
      },
      {
        id: `w_or_b_${i}`,
        from: { instanceId: 'split_b', pinId: `bit${i}` },
        to: { instanceId: `or_${i}`, pinId: 'in2' }
      },
      // Logic MUX
      {
        id: `w_cand_in_${i}`,
        from: { instanceId: `and_${i}`, pinId: 'out' },
        to: { instanceId: `and_cand_${i}`, pinId: 'in1' }
      },
      {
        id: `w_cand_sel_${i}`,
        from: { instanceId: 'inv_op0', pinId: 'out' },
        to: { instanceId: `and_cand_${i}`, pinId: 'in2' }
      },
      {
        id: `w_cor_in_${i}`,
        from: { instanceId: `or_${i}`, pinId: 'out' },
        to: { instanceId: `and_cor_${i}`, pinId: 'in1' }
      },
      {
        id: `w_cor_sel_${i}`,
        from: { instanceId: 'sw_op0', pinId: 'out' },
        to: { instanceId: `and_cor_${i}`, pinId: 'in2' }
      },
      {
        id: `w_log_or1_${i}`,
        from: { instanceId: `and_cand_${i}`, pinId: 'out' },
        to: { instanceId: `or_logic_${i}`, pinId: 'in1' }
      },
      {
        id: `w_log_or2_${i}`,
        from: { instanceId: `and_cor_${i}`, pinId: 'out' },
        to: { instanceId: `or_logic_${i}`, pinId: 'in2' }
      },
      // Final MUX
      {
        id: `w_fin_log_${i}`,
        from: { instanceId: `or_logic_${i}`, pinId: 'out' },
        to: { instanceId: `and_clogic_${i}`, pinId: 'in1' }
      },
      {
        id: `w_fin_nsel_${i}`,
        from: { instanceId: 'inv_op1', pinId: 'out' },
        to: { instanceId: `and_clogic_${i}`, pinId: 'in2' }
      },
      {
        id: `w_fin_add_${i}`,
        from: { instanceId: 'adder4', pinId: `s${i}` },
        to: { instanceId: `and_cadd_${i}`, pinId: 'in1' }
      },
      {
        id: `w_fin_sel_${i}`,
        from: { instanceId: 'sw_op1', pinId: 'out' },
        to: { instanceId: `and_cadd_${i}`, pinId: 'in2' }
      },
      {
        id: `w_fin_or1_${i}`,
        from: { instanceId: `and_clogic_${i}`, pinId: 'out' },
        to: { instanceId: `or_final_${i}`, pinId: 'in1' }
      },
      {
        id: `w_fin_or2_${i}`,
        from: { instanceId: `and_cadd_${i}`, pinId: 'out' },
        to: { instanceId: `or_final_${i}`, pinId: 'in2' }
      },
      // Join Y
      {
        id: `w_to_joiny_${i}`,
        from: { instanceId: `or_final_${i}`, pinId: 'out' },
        to: { instanceId: 'join_y', pinId: `bit${i}` }
      },
      // Split Y to LED
      {
        id: `w_outy_${i}`,
        from: { instanceId: 'split_y', pinId: `bit${i}` },
        to: { instanceId: `led_y${i}`, pinId: 'in' }
      }
    );
  }

  return { schemaVersion: 1, id: 'circ_tpl_alu_4bit', name: '4-Bit ALU', instances, wires };
}

function buildAlu8BitCircuit(): CircuitData {
  const instances: CircuitData['instances'] = [
    { id: 'join_a8', type: 'prim:bus_joiner', x: 120, y: 200, rotation: 0, bitWidth: 8 },
    { id: 'join_b8', type: 'prim:bus_joiner', x: 120, y: 500, rotation: 0, bitWidth: 8 },
    { id: 'split_a8', type: 'prim:bus_splitter', x: 200, y: 200, rotation: 0, bitWidth: 8 },
    { id: 'split_b8', type: 'prim:bus_splitter', x: 200, y: 500, rotation: 0, bitWidth: 8 },
    { id: 'gnd_cin', type: 'prim:gnd', x: 280, y: 350, rotation: 0 },
    {
      id: 'adder_low',
      type: 'comp:comp_4bit_adder',
      x: 380,
      y: 200,
      rotation: 0,
      label: '4BIT ADDER'
    },
    {
      id: 'adder_high',
      type: 'comp:comp_4bit_adder',
      x: 540,
      y: 200,
      rotation: 0,
      label: '4BIT ADDER'
    },
    { id: 'join_y8', type: 'prim:bus_joiner', x: 700, y: 350, rotation: 0, bitWidth: 8 },
    { id: 'split_y8', type: 'prim:bus_splitter', x: 800, y: 350, rotation: 0, bitWidth: 8 }
  ];
  const wires: CircuitData['wires'] = [
    {
      id: 'w_bus_a8',
      from: { instanceId: 'join_a8', pinId: 'bus' },
      to: { instanceId: 'split_a8', pinId: 'bus' },
      bitWidth: 8
    },
    {
      id: 'w_bus_b8',
      from: { instanceId: 'join_b8', pinId: 'bus' },
      to: { instanceId: 'split_b8', pinId: 'bus' },
      bitWidth: 8
    },
    {
      id: 'w_bus_y8',
      from: { instanceId: 'join_y8', pinId: 'bus' },
      to: { instanceId: 'split_y8', pinId: 'bus' },
      bitWidth: 8
    },
    // Ground cin of low adder
    {
      id: 'w_cin_low',
      from: { instanceId: 'gnd_cin', pinId: 'out' },
      to: { instanceId: 'adder_low', pinId: 'cin' }
    },
    // Cascade carry from low to high adder
    {
      id: 'w_cascade_cout',
      from: { instanceId: 'adder_low', pinId: 'cout' },
      to: { instanceId: 'adder_high', pinId: 'cin' }
    }
  ];

  const valA = [0, 1, 0, 1, 0, 1, 0, 0]; // 42
  const valB = [1, 1, 1, 1, 0, 0, 0, 0]; // 15

  for (let i = 0; i < 8; i++) {
    instances.push(
      {
        id: `sw_a8_${i}`,
        type: 'prim:switch',
        x: 50,
        y: 80 + i * 30,
        rotation: 0,
        state: { value: valA[i] ? '1' : '0' },
        label: `A${i}`
      },
      {
        id: `sw_b8_${i}`,
        type: 'prim:switch',
        x: 50,
        y: 380 + i * 30,
        rotation: 0,
        state: { value: valB[i] ? '1' : '0' },
        label: `B${i}`
      },
      { id: `led_y8_${i}`, type: 'prim:led', x: 900, y: 230 + i * 30, rotation: 0, label: `Y${i}` }
    );
    wires.push(
      {
        id: `w_ina8_${i}`,
        from: { instanceId: `sw_a8_${i}`, pinId: 'out' },
        to: { instanceId: 'join_a8', pinId: `bit${i}` }
      },
      {
        id: `w_inb8_${i}`,
        from: { instanceId: `sw_b8_${i}`, pinId: 'out' },
        to: { instanceId: 'join_b8', pinId: `bit${i}` }
      },
      {
        id: `w_outy8_${i}`,
        from: { instanceId: 'split_y8', pinId: `bit${i}` },
        to: { instanceId: `led_y8_${i}`, pinId: 'in' }
      }
    );

    // Connect inputs to low (0..3) or high (4..7) adder
    if (i < 4) {
      wires.push(
        {
          id: `w_al_${i}`,
          from: { instanceId: 'split_a8', pinId: `bit${i}` },
          to: { instanceId: 'adder_low', pinId: `a${i}` }
        },
        {
          id: `w_bl_${i}`,
          from: { instanceId: 'split_b8', pinId: `bit${i}` },
          to: { instanceId: 'adder_low', pinId: `b${i}` }
        },
        {
          id: `w_sl_${i}`,
          from: { instanceId: 'adder_low', pinId: `s${i}` },
          to: { instanceId: 'join_y8', pinId: `bit${i}` }
        }
      );
    } else {
      const bit4 = i - 4;
      wires.push(
        {
          id: `w_ah_${i}`,
          from: { instanceId: 'split_a8', pinId: `bit${i}` },
          to: { instanceId: 'adder_high', pinId: `a${bit4}` }
        },
        {
          id: `w_bh_${i}`,
          from: { instanceId: 'split_b8', pinId: `bit${i}` },
          to: { instanceId: 'adder_high', pinId: `b${bit4}` }
        },
        {
          id: `w_sh_${i}`,
          from: { instanceId: 'adder_high', pinId: `s${bit4}` },
          to: { instanceId: 'join_y8', pinId: `bit${i}` }
        }
      );
    }
  }

  return { schemaVersion: 1, id: 'circ_tpl_alu_8bit', name: '8-Bit ALU', instances, wires };
}

function buildRam4x4Circuit(): CircuitData {
  const instances: CircuitData['instances'] = [
    {
      id: 'sw_addr0',
      type: 'prim:switch',
      x: 50,
      y: 150,
      rotation: 0,
      state: { value: '0' },
      label: 'A0'
    },
    {
      id: 'sw_addr1',
      type: 'prim:switch',
      x: 50,
      y: 250,
      rotation: 0,
      state: { value: '0' },
      label: 'A1'
    },
    { id: 'inv_a0', type: 'comp:comp_not', x: 140, y: 150, rotation: 0, label: 'NOT' },
    { id: 'inv_a1', type: 'comp:comp_not', x: 140, y: 250, rotation: 0, label: 'NOT' },
    // Row decoders (w0..w3)
    { id: 'dec_w0', type: 'comp:comp_and', x: 250, y: 100, rotation: 0, label: 'AND' },
    { id: 'dec_w1', type: 'comp:comp_and', x: 250, y: 180, rotation: 0, label: 'AND' },
    { id: 'dec_w2', type: 'comp:comp_and', x: 250, y: 260, rotation: 0, label: 'AND' },
    { id: 'dec_w3', type: 'comp:comp_and', x: 250, y: 340, rotation: 0, label: 'AND' },
    // Bit 0 ORs: Word 0, 1, 3
    { id: 'or_b0_01', type: 'comp:comp_or', x: 420, y: 100, rotation: 0, label: 'OR' },
    { id: 'or_b0_fin', type: 'comp:comp_or', x: 540, y: 100, rotation: 0, label: 'OR' },
    // Bit 1 OR: Word 0, 3
    { id: 'or_b1_fin', type: 'comp:comp_or', x: 540, y: 180, rotation: 0, label: 'OR' },
    // Bit 2 OR: Word 1, 3
    { id: 'or_b2_fin', type: 'comp:comp_or', x: 540, y: 260, rotation: 0, label: 'OR' },
    // Bit 3 OR: Word 2, 3
    { id: 'or_b3_fin', type: 'comp:comp_or', x: 540, y: 340, rotation: 0, label: 'OR' },
    // Output buses and LEDs
    { id: 'join_ram_out', type: 'prim:bus_joiner', x: 700, y: 220, rotation: 0, bitWidth: 4 },
    { id: 'split_ram_out', type: 'prim:bus_splitter', x: 800, y: 220, rotation: 0, bitWidth: 4 },
    { id: 'led_d0', type: 'prim:led', x: 920, y: 160, rotation: 0, label: 'D0' },
    { id: 'led_d1', type: 'prim:led', x: 920, y: 200, rotation: 0, label: 'D1' },
    { id: 'led_d2', type: 'prim:led', x: 920, y: 240, rotation: 0, label: 'D2' },
    { id: 'led_d3', type: 'prim:led', x: 920, y: 280, rotation: 0, label: 'D3' }
  ];
  const wires: CircuitData['wires'] = [
    // Bus out
    {
      id: 'w_bus_out',
      from: { instanceId: 'join_ram_out', pinId: 'bus' },
      to: { instanceId: 'split_ram_out', pinId: 'bus' },
      bitWidth: 4
    },
    {
      id: 'w_led_0',
      from: { instanceId: 'split_ram_out', pinId: 'bit0' },
      to: { instanceId: 'led_d0', pinId: 'in' }
    },
    {
      id: 'w_led_1',
      from: { instanceId: 'split_ram_out', pinId: 'bit1' },
      to: { instanceId: 'led_d1', pinId: 'in' }
    },
    {
      id: 'w_led_2',
      from: { instanceId: 'split_ram_out', pinId: 'bit2' },
      to: { instanceId: 'led_d2', pinId: 'in' }
    },
    {
      id: 'w_led_3',
      from: { instanceId: 'split_ram_out', pinId: 'bit3' },
      to: { instanceId: 'led_d3', pinId: 'in' }
    },
    // Address Inverters
    {
      id: 'w_inv_a0',
      from: { instanceId: 'sw_addr0', pinId: 'out' },
      to: { instanceId: 'inv_a0', pinId: 'in' }
    },
    {
      id: 'w_inv_a1',
      from: { instanceId: 'sw_addr1', pinId: 'out' },
      to: { instanceId: 'inv_a1', pinId: 'in' }
    },
    // Word 0 (00): inv_a1 & inv_a0
    {
      id: 'w_w0_a1',
      from: { instanceId: 'inv_a1', pinId: 'out' },
      to: { instanceId: 'dec_w0', pinId: 'in1' }
    },
    {
      id: 'w_w0_a0',
      from: { instanceId: 'inv_a0', pinId: 'out' },
      to: { instanceId: 'dec_w0', pinId: 'in2' }
    },
    // Word 1 (01): inv_a1 & a0
    {
      id: 'w_w1_a1',
      from: { instanceId: 'inv_a1', pinId: 'out' },
      to: { instanceId: 'dec_w1', pinId: 'in1' }
    },
    {
      id: 'w_w1_a0',
      from: { instanceId: 'sw_addr0', pinId: 'out' },
      to: { instanceId: 'dec_w1', pinId: 'in2' }
    },
    // Word 2 (10): a1 & inv_a0
    {
      id: 'w_w2_a1',
      from: { instanceId: 'sw_addr1', pinId: 'out' },
      to: { instanceId: 'dec_w2', pinId: 'in1' }
    },
    {
      id: 'w_w2_a0',
      from: { instanceId: 'inv_a0', pinId: 'out' },
      to: { instanceId: 'dec_w2', pinId: 'in2' }
    },
    // Word 3 (11): a1 & a0
    {
      id: 'w_w3_a1',
      from: { instanceId: 'sw_addr1', pinId: 'out' },
      to: { instanceId: 'dec_w3', pinId: 'in1' }
    },
    {
      id: 'w_w3_a0',
      from: { instanceId: 'sw_addr0', pinId: 'out' },
      to: { instanceId: 'dec_w3', pinId: 'in2' }
    },
    // Bit 0: w0 OR w1 OR w3
    {
      id: 'w_b0_0',
      from: { instanceId: 'dec_w0', pinId: 'out' },
      to: { instanceId: 'or_b0_01', pinId: 'in1' }
    },
    {
      id: 'w_b0_1',
      from: { instanceId: 'dec_w1', pinId: 'out' },
      to: { instanceId: 'or_b0_01', pinId: 'in2' }
    },
    {
      id: 'w_b0_01',
      from: { instanceId: 'or_b0_01', pinId: 'out' },
      to: { instanceId: 'or_b0_fin', pinId: 'in1' }
    },
    {
      id: 'w_b0_3',
      from: { instanceId: 'dec_w3', pinId: 'out' },
      to: { instanceId: 'or_b0_fin', pinId: 'in2' }
    },
    {
      id: 'w_b0_out',
      from: { instanceId: 'or_b0_fin', pinId: 'out' },
      to: { instanceId: 'join_ram_out', pinId: 'bit0' }
    },
    // Bit 1: w0 OR w3
    {
      id: 'w_b1_0',
      from: { instanceId: 'dec_w0', pinId: 'out' },
      to: { instanceId: 'or_b1_fin', pinId: 'in1' }
    },
    {
      id: 'w_b1_3',
      from: { instanceId: 'dec_w3', pinId: 'out' },
      to: { instanceId: 'or_b1_fin', pinId: 'in2' }
    },
    {
      id: 'w_b1_out',
      from: { instanceId: 'or_b1_fin', pinId: 'out' },
      to: { instanceId: 'join_ram_out', pinId: 'bit1' }
    },
    // Bit 2: w1 OR w3
    {
      id: 'w_b2_1',
      from: { instanceId: 'dec_w1', pinId: 'out' },
      to: { instanceId: 'or_b2_fin', pinId: 'in1' }
    },
    {
      id: 'w_b2_3',
      from: { instanceId: 'dec_w3', pinId: 'out' },
      to: { instanceId: 'or_b2_fin', pinId: 'in2' }
    },
    {
      id: 'w_b2_out',
      from: { instanceId: 'or_b2_fin', pinId: 'out' },
      to: { instanceId: 'join_ram_out', pinId: 'bit2' }
    },
    // Bit 3: w2 OR w3
    {
      id: 'w_b3_2',
      from: { instanceId: 'dec_w2', pinId: 'out' },
      to: { instanceId: 'or_b3_fin', pinId: 'in1' }
    },
    {
      id: 'w_b3_3',
      from: { instanceId: 'dec_w3', pinId: 'out' },
      to: { instanceId: 'or_b3_fin', pinId: 'in2' }
    },
    {
      id: 'w_b3_out',
      from: { instanceId: 'or_b3_fin', pinId: 'out' },
      to: { instanceId: 'join_ram_out', pinId: 'bit3' }
    }
  ];

  return { schemaVersion: 1, id: 'circ_tpl_ram_4x4', name: '4x4-Bit RAM', instances, wires };
}

function buildInstructionDecoderCircuit(): CircuitData {
  const instances: CircuitData['instances'] = [
    {
      id: 'sw_op0',
      type: 'prim:switch',
      x: 60,
      y: 180,
      rotation: 0,
      state: { value: '0' },
      label: 'OP0'
    },
    {
      id: 'sw_op1',
      type: 'prim:switch',
      x: 60,
      y: 320,
      rotation: 0,
      state: { value: '0' },
      label: 'OP1'
    },
    { id: 'inv_op0', type: 'comp:comp_not', x: 150, y: 180, rotation: 0, label: 'NOT' },
    { id: 'inv_op1', type: 'comp:comp_not', x: 150, y: 320, rotation: 0, label: 'NOT' },
    { id: 'dec_lda', type: 'comp:comp_and', x: 300, y: 120, rotation: 0, label: 'AND' },
    { id: 'dec_add', type: 'comp:comp_and', x: 300, y: 220, rotation: 0, label: 'AND' },
    { id: 'dec_out', type: 'comp:comp_and', x: 300, y: 320, rotation: 0, label: 'AND' },
    { id: 'dec_hlt', type: 'comp:comp_and', x: 300, y: 420, rotation: 0, label: 'AND' },
    { id: 'led_lda', type: 'prim:led', x: 550, y: 120, rotation: 0, label: 'LDA (00)' },
    { id: 'led_add', type: 'prim:led', x: 550, y: 220, rotation: 0, label: 'ADD (01)' },
    { id: 'led_out', type: 'prim:led', x: 550, y: 320, rotation: 0, label: 'OUT (10)' },
    { id: 'led_hlt', type: 'prim:led', x: 550, y: 420, rotation: 0, label: 'HLT (11)' }
  ];
  const wires: CircuitData['wires'] = [
    {
      id: 'w_inv_op0',
      from: { instanceId: 'sw_op0', pinId: 'out' },
      to: { instanceId: 'inv_op0', pinId: 'in' }
    },
    {
      id: 'w_inv_op1',
      from: { instanceId: 'sw_op1', pinId: 'out' },
      to: { instanceId: 'inv_op1', pinId: 'in' }
    },
    // LDA (00): not_op1 & not_op0
    {
      id: 'w_lda_op1',
      from: { instanceId: 'inv_op1', pinId: 'out' },
      to: { instanceId: 'dec_lda', pinId: 'in1' }
    },
    {
      id: 'w_lda_op0',
      from: { instanceId: 'inv_op0', pinId: 'out' },
      to: { instanceId: 'dec_lda', pinId: 'in2' }
    },
    {
      id: 'w_lda_out',
      from: { instanceId: 'dec_lda', pinId: 'out' },
      to: { instanceId: 'led_lda', pinId: 'in' }
    },
    // ADD (01): not_op1 & op0
    {
      id: 'w_add_op1',
      from: { instanceId: 'inv_op1', pinId: 'out' },
      to: { instanceId: 'dec_add', pinId: 'in1' }
    },
    {
      id: 'w_add_op0',
      from: { instanceId: 'sw_op0', pinId: 'out' },
      to: { instanceId: 'dec_add', pinId: 'in2' }
    },
    {
      id: 'w_add_out',
      from: { instanceId: 'dec_add', pinId: 'out' },
      to: { instanceId: 'led_add', pinId: 'in' }
    },
    // OUT (10): op1 & not_op0
    {
      id: 'w_out_op1',
      from: { instanceId: 'sw_op1', pinId: 'out' },
      to: { instanceId: 'dec_out', pinId: 'in1' }
    },
    {
      id: 'w_out_op0',
      from: { instanceId: 'inv_op0', pinId: 'out' },
      to: { instanceId: 'dec_out', pinId: 'in2' }
    },
    {
      id: 'w_out_out',
      from: { instanceId: 'dec_out', pinId: 'out' },
      to: { instanceId: 'led_out', pinId: 'in' }
    },
    // HLT (11): op1 & op0
    {
      id: 'w_hlt_op1',
      from: { instanceId: 'sw_op1', pinId: 'out' },
      to: { instanceId: 'dec_hlt', pinId: 'in1' }
    },
    {
      id: 'w_hlt_op0',
      from: { instanceId: 'sw_op0', pinId: 'out' },
      to: { instanceId: 'dec_hlt', pinId: 'in2' }
    },
    {
      id: 'w_hlt_out',
      from: { instanceId: 'dec_hlt', pinId: 'out' },
      to: { instanceId: 'led_hlt', pinId: 'in' }
    }
  ];

  return {
    schemaVersion: 1,
    id: 'circ_tpl_instruction_decoder',
    name: 'Instruction Decoder',
    instances,
    wires
  };
}

function buildMinimalCpuCircuit(): CircuitData {
  const instances: CircuitData['instances'] = [
    {
      id: 'sw_step',
      type: 'prim:switch',
      x: 50,
      y: 150,
      rotation: 0,
      state: { value: '0' },
      label: 'PC0'
    },
    {
      id: 'sw_step1',
      type: 'prim:switch',
      x: 50,
      y: 220,
      rotation: 0,
      state: { value: '0' },
      label: 'PC1'
    },
    { id: 'inv_pc0', type: 'comp:comp_not', x: 140, y: 150, rotation: 0, label: 'NOT' },
    { id: 'inv_pc1', type: 'comp:comp_not', x: 140, y: 220, rotation: 0, label: 'NOT' },
    // Instruction Decoders
    { id: 'sig_lda', type: 'comp:comp_and', x: 240, y: 120, rotation: 0, label: 'AND' },
    { id: 'sig_add', type: 'comp:comp_and', x: 240, y: 180, rotation: 0, label: 'AND' },
    { id: 'sig_out', type: 'comp:comp_and', x: 240, y: 240, rotation: 0, label: 'AND' },
    { id: 'sig_hlt', type: 'comp:comp_and', x: 240, y: 300, rotation: 0, label: 'AND' },
    // Power & GND
    { id: 'vcc', type: 'prim:vcc', x: 340, y: 120, rotation: 0 },
    { id: 'gnd', type: 'prim:gnd', x: 340, y: 240, rotation: 0 },
    // 4-bit ALU Adder
    {
      id: 'adder4',
      type: 'comp:comp_4bit_adder',
      x: 500,
      y: 300,
      rotation: 0,
      label: '4BIT ADDER'
    },
    // Output LEDs
    { id: 'led_out0', type: 'prim:led', x: 920, y: 150, rotation: 0, label: 'OUT0' },
    { id: 'led_out1', type: 'prim:led', x: 920, y: 200, rotation: 0, label: 'OUT1' },
    { id: 'led_out2', type: 'prim:led', x: 920, y: 250, rotation: 0, label: 'OUT2' },
    { id: 'led_out3', type: 'prim:led', x: 920, y: 300, rotation: 0, label: 'OUT3' },
    { id: 'led_halt', type: 'prim:led', x: 920, y: 380, rotation: 0, label: 'HALT' }
  ];
  const wires: CircuitData['wires'] = [
    // PC Inverters
    {
      id: 'w_inv_pc0',
      from: { instanceId: 'sw_step', pinId: 'out' },
      to: { instanceId: 'inv_pc0', pinId: 'in' }
    },
    {
      id: 'w_inv_pc1',
      from: { instanceId: 'sw_step1', pinId: 'out' },
      to: { instanceId: 'inv_pc1', pinId: 'in' }
    },
    // sigLDA (00): inv_pc1 & inv_pc0
    {
      id: 'w_lda_1',
      from: { instanceId: 'inv_pc1', pinId: 'out' },
      to: { instanceId: 'sig_lda', pinId: 'in1' }
    },
    {
      id: 'w_lda_0',
      from: { instanceId: 'inv_pc0', pinId: 'out' },
      to: { instanceId: 'sig_lda', pinId: 'in2' }
    },
    // sigADD (01): inv_pc1 & pc0
    {
      id: 'w_add_1',
      from: { instanceId: 'inv_pc1', pinId: 'out' },
      to: { instanceId: 'sig_add', pinId: 'in1' }
    },
    {
      id: 'w_add_0',
      from: { instanceId: 'sw_step', pinId: 'out' },
      to: { instanceId: 'sig_add', pinId: 'in2' }
    },
    // sigOUT (10): pc1 & inv_pc0
    {
      id: 'w_out_1',
      from: { instanceId: 'sw_step1', pinId: 'out' },
      to: { instanceId: 'sig_out', pinId: 'in1' }
    },
    {
      id: 'w_out_0',
      from: { instanceId: 'inv_pc0', pinId: 'out' },
      to: { instanceId: 'sig_out', pinId: 'in2' }
    },
    // sigHLT (11): pc1 & pc0
    {
      id: 'w_hlt_1',
      from: { instanceId: 'sw_step1', pinId: 'out' },
      to: { instanceId: 'sig_hlt', pinId: 'in1' }
    },
    {
      id: 'w_hlt_0',
      from: { instanceId: 'sw_step', pinId: 'out' },
      to: { instanceId: 'sig_hlt', pinId: 'in2' }
    },
    {
      id: 'w_halt_led',
      from: { instanceId: 'sig_hlt', pinId: 'out' },
      to: { instanceId: 'led_halt', pinId: 'in' }
    },
    // Adder CIN tied to GND
    {
      id: 'w_add_cin',
      from: { instanceId: 'gnd', pinId: 'out' },
      to: { instanceId: 'adder4', pinId: 'cin' }
    },
    // Operands to Adder:
    // b0 is 1 (tied to vcc)
    {
      id: 'w_op_b0',
      from: { instanceId: 'vcc', pinId: 'out' },
      to: { instanceId: 'adder4', pinId: 'b0' }
    },
    // b1 is sigLDA
    {
      id: 'w_op_b1',
      from: { instanceId: 'sig_lda', pinId: 'out' },
      to: { instanceId: 'adder4', pinId: 'b1' }
    },
    // b2 is sigADD
    {
      id: 'w_op_b2',
      from: { instanceId: 'sig_add', pinId: 'out' },
      to: { instanceId: 'adder4', pinId: 'b2' }
    },
    // b3 is 0 (tied to gnd)
    {
      id: 'w_op_b3',
      from: { instanceId: 'gnd', pinId: 'out' },
      to: { instanceId: 'adder4', pinId: 'b3' }
    }
  ];

  for (let i = 0; i < 4; i++) {
    instances.push({
      id: `sw_acc_${i}`,
      type: 'prim:switch',
      x: 320,
      y: 350 + i * 40,
      rotation: 0,
      state: { value: '0' },
      label: `ACC${i}`
    });
    wires.push(
      {
        id: `w_acc_add_${i}`,
        from: { instanceId: `sw_acc_${i}`, pinId: 'out' },
        to: { instanceId: 'adder4', pinId: `a${i}` }
      },
      {
        id: `w_disp_${i}`,
        from: { instanceId: `sw_acc_${i}`, pinId: 'out' },
        to: { instanceId: `led_out${i}`, pinId: 'in' }
      }
    );
  }

  return { schemaVersion: 1, id: 'circ_tpl_minimal_cpu', name: 'Minimal CPU', instances, wires };
}

function buildModularSubtractorCircuit(): CircuitData {
  const instances: CircuitData['instances'] = [
    // Operands A switches (3 = 0011 -> A0=1, A1=1, A2=0, A3=0)
    {
      id: 'sw_a0',
      type: 'prim:switch',
      x: 80,
      y: 120,
      rotation: 0,
      state: { value: '1' },
      label: 'A0'
    },
    {
      id: 'sw_a1',
      type: 'prim:switch',
      x: 80,
      y: 160,
      rotation: 0,
      state: { value: '1' },
      label: 'A1'
    },
    {
      id: 'sw_a2',
      type: 'prim:switch',
      x: 80,
      y: 200,
      rotation: 0,
      state: { value: '0' },
      label: 'A2'
    },
    {
      id: 'sw_a3',
      type: 'prim:switch',
      x: 80,
      y: 240,
      rotation: 0,
      state: { value: '0' },
      label: 'A3'
    },

    // Operands B switches (4 = 0100 -> B0=0, B1=0, B2=1, B3=0)
    {
      id: 'sw_b0',
      type: 'prim:switch',
      x: 80,
      y: 320,
      rotation: 0,
      state: { value: '0' },
      label: 'B0'
    },
    {
      id: 'sw_b1',
      type: 'prim:switch',
      x: 80,
      y: 380,
      rotation: 0,
      state: { value: '0' },
      label: 'B1'
    },
    {
      id: 'sw_b2',
      type: 'prim:switch',
      x: 80,
      y: 440,
      rotation: 0,
      state: { value: '1' },
      label: 'B2'
    },
    {
      id: 'sw_b3',
      type: 'prim:switch',
      x: 80,
      y: 500,
      rotation: 0,
      state: { value: '0' },
      label: 'B3'
    },

    // Mode switch: 0 = ADD, 1 = SUB
    {
      id: 'sw_sub',
      type: 'prim:switch',
      x: 80,
      y: 580,
      rotation: 0,
      state: { value: '0' },
      label: 'SUB/ADD'
    },

    // 4 XOR gates for 2's complement conditional inversion on B
    { id: 'xor0', type: 'comp:comp_xor', x: 260, y: 320, rotation: 0, label: 'XOR' },
    { id: 'xor1', type: 'comp:comp_xor', x: 260, y: 380, rotation: 0, label: 'XOR' },
    { id: 'xor2', type: 'comp:comp_xor', x: 260, y: 440, rotation: 0, label: 'XOR' },
    { id: 'xor3', type: 'comp:comp_xor', x: 260, y: 500, rotation: 0, label: 'XOR' },

    // Central 4-Bit Adder chip
    {
      id: 'adder4',
      type: 'comp:comp_4bit_adder',
      x: 480,
      y: 280,
      rotation: 0,
      label: '4BIT ADDER'
    },

    // 4 NOT gates on Sum lines
    { id: 'not0', type: 'comp:comp_not', x: 680, y: 340, rotation: 0, label: 'NOT' },
    { id: 'not1', type: 'comp:comp_not', x: 680, y: 380, rotation: 0, label: 'NOT' },
    { id: 'not2', type: 'comp:comp_not', x: 680, y: 420, rotation: 0, label: 'NOT' },
    { id: 'not3', type: 'comp:comp_not', x: 680, y: 460, rotation: 0, label: 'NOT' },

    // 3 AND gates for zero detection flag
    { id: 'and0', type: 'comp:comp_and', x: 780, y: 360, rotation: 0, label: 'AND' },
    { id: 'and1', type: 'comp:comp_and', x: 880, y: 400, rotation: 0, label: 'AND' },
    { id: 'and2', type: 'comp:comp_and', x: 980, y: 440, rotation: 0, label: 'AND' },

    // Outputs
    { id: 'led_s0', type: 'prim:led', x: 920, y: 120, rotation: 0, label: 'S0' },
    { id: 'led_s1', type: 'prim:led', x: 920, y: 160, rotation: 0, label: 'S1' },
    { id: 'led_s2', type: 'prim:led', x: 920, y: 200, rotation: 0, label: 'S2' },
    { id: 'led_s3', type: 'prim:led', x: 920, y: 240, rotation: 0, label: 'S3' },
    { id: 'led_cout', type: 'prim:led', x: 920, y: 280, rotation: 0, label: 'COUT' },
    { id: 'led_zero', type: 'prim:led', x: 1080, y: 440, rotation: 0, label: 'ZERO FLAG' }
  ];

  const wires: CircuitData['wires'] = [
    // A inputs to adder
    {
      id: 'w_a0',
      from: { instanceId: 'sw_a0', pinId: 'out' },
      to: { instanceId: 'adder4', pinId: 'a0' }
    },
    {
      id: 'w_a1',
      from: { instanceId: 'sw_a1', pinId: 'out' },
      to: { instanceId: 'adder4', pinId: 'a1' }
    },
    {
      id: 'w_a2',
      from: { instanceId: 'sw_a2', pinId: 'out' },
      to: { instanceId: 'adder4', pinId: 'a2' }
    },
    {
      id: 'w_a3',
      from: { instanceId: 'sw_a3', pinId: 'out' },
      to: { instanceId: 'adder4', pinId: 'a3' }
    },

    // SUB switch to XOR gates and Adder CIN
    {
      id: 'w_sub_cin',
      from: { instanceId: 'sw_sub', pinId: 'out' },
      to: { instanceId: 'adder4', pinId: 'cin' }
    },
    {
      id: 'w_sub_x0',
      from: { instanceId: 'sw_sub', pinId: 'out' },
      to: { instanceId: 'xor0', pinId: 'in2' }
    },
    {
      id: 'w_sub_x1',
      from: { instanceId: 'sw_sub', pinId: 'out' },
      to: { instanceId: 'xor1', pinId: 'in2' }
    },
    {
      id: 'w_sub_x2',
      from: { instanceId: 'sw_sub', pinId: 'out' },
      to: { instanceId: 'xor2', pinId: 'in2' }
    },
    {
      id: 'w_sub_x3',
      from: { instanceId: 'sw_sub', pinId: 'out' },
      to: { instanceId: 'xor3', pinId: 'in2' }
    },

    // B inputs to XOR gates
    {
      id: 'w_b0',
      from: { instanceId: 'sw_b0', pinId: 'out' },
      to: { instanceId: 'xor0', pinId: 'in1' }
    },
    {
      id: 'w_b1',
      from: { instanceId: 'sw_b1', pinId: 'out' },
      to: { instanceId: 'xor1', pinId: 'in1' }
    },
    {
      id: 'w_b2',
      from: { instanceId: 'sw_b2', pinId: 'out' },
      to: { instanceId: 'xor2', pinId: 'in1' }
    },
    {
      id: 'w_b3',
      from: { instanceId: 'sw_b3', pinId: 'out' },
      to: { instanceId: 'xor3', pinId: 'in1' }
    },

    // XOR outputs to B pins of Adder
    {
      id: 'w_xb0',
      from: { instanceId: 'xor0', pinId: 'out' },
      to: { instanceId: 'adder4', pinId: 'b0' }
    },
    {
      id: 'w_xb1',
      from: { instanceId: 'xor1', pinId: 'out' },
      to: { instanceId: 'adder4', pinId: 'b1' }
    },
    {
      id: 'w_xb2',
      from: { instanceId: 'xor2', pinId: 'out' },
      to: { instanceId: 'adder4', pinId: 'b2' }
    },
    {
      id: 'w_xb3',
      from: { instanceId: 'xor3', pinId: 'out' },
      to: { instanceId: 'adder4', pinId: 'b3' }
    },

    // Adder outputs to LEDs
    {
      id: 'w_s0',
      from: { instanceId: 'adder4', pinId: 's0' },
      to: { instanceId: 'led_s0', pinId: 'in' }
    },
    {
      id: 'w_s1',
      from: { instanceId: 'adder4', pinId: 's1' },
      to: { instanceId: 'led_s1', pinId: 'in' }
    },
    {
      id: 'w_s2',
      from: { instanceId: 'adder4', pinId: 's2' },
      to: { instanceId: 'led_s2', pinId: 'in' }
    },
    {
      id: 'w_s3',
      from: { instanceId: 'adder4', pinId: 's3' },
      to: { instanceId: 'led_s3', pinId: 'in' }
    },
    {
      id: 'w_cout',
      from: { instanceId: 'adder4', pinId: 'cout' },
      to: { instanceId: 'led_cout', pinId: 'in' }
    },

    // Adder outputs to NOT gates for Zero Flag
    {
      id: 'w_not_in0',
      from: { instanceId: 'adder4', pinId: 's0' },
      to: { instanceId: 'not0', pinId: 'in' }
    },
    {
      id: 'w_not_in1',
      from: { instanceId: 'adder4', pinId: 's1' },
      to: { instanceId: 'not1', pinId: 'in' }
    },
    {
      id: 'w_not_in2',
      from: { instanceId: 'adder4', pinId: 's2' },
      to: { instanceId: 'not2', pinId: 'in' }
    },
    {
      id: 'w_not_in3',
      from: { instanceId: 'adder4', pinId: 's3' },
      to: { instanceId: 'not3', pinId: 'in' }
    },

    // NOT outputs to AND chain
    {
      id: 'w_and0_a',
      from: { instanceId: 'not0', pinId: 'out' },
      to: { instanceId: 'and0', pinId: 'in1' }
    },
    {
      id: 'w_and0_b',
      from: { instanceId: 'not1', pinId: 'out' },
      to: { instanceId: 'and0', pinId: 'in2' }
    },
    {
      id: 'w_and1_a',
      from: { instanceId: 'and0', pinId: 'out' },
      to: { instanceId: 'and1', pinId: 'in1' }
    },
    {
      id: 'w_and1_b',
      from: { instanceId: 'not2', pinId: 'out' },
      to: { instanceId: 'and1', pinId: 'in2' }
    },
    {
      id: 'w_and2_a',
      from: { instanceId: 'and1', pinId: 'out' },
      to: { instanceId: 'and2', pinId: 'in1' }
    },
    {
      id: 'w_and2_b',
      from: { instanceId: 'not3', pinId: 'out' },
      to: { instanceId: 'and2', pinId: 'in2' }
    },

    // AND final output to Zero LED
    {
      id: 'w_zero',
      from: { instanceId: 'and2', pinId: 'out' },
      to: { instanceId: 'led_zero', pinId: 'in' }
    }
  ];

  return {
    schemaVersion: 1,
    id: 'circ_tpl_modular_subtractor',
    name: 'Modular 4-Bit Adder & Subtractor',
    instances,
    wires
  };
}

function buildSevenSegmentInteractiveCircuit(): CircuitData {
  return {
    schemaVersion: 1,
    id: 'circ_tpl_seven_segment_interactive',
    name: 'Interactive 7-Segment Display',
    instances: [
      {
        id: 'sw_a',
        type: 'prim:switch',
        x: 180,
        y: 100,
        rotation: 0,
        state: { value: '1' },
        label: 'A (Top)'
      },
      {
        id: 'sw_b',
        type: 'prim:switch',
        x: 180,
        y: 140,
        rotation: 0,
        state: { value: '1' },
        label: 'B (Top Right)'
      },
      {
        id: 'sw_c',
        type: 'prim:switch',
        x: 180,
        y: 180,
        rotation: 0,
        state: { value: '1' },
        label: 'C (Bottom Right)'
      },
      {
        id: 'sw_d',
        type: 'prim:switch',
        x: 180,
        y: 220,
        rotation: 0,
        state: { value: '1' },
        label: 'D (Bottom)'
      },
      {
        id: 'sw_e',
        type: 'prim:switch',
        x: 180,
        y: 260,
        rotation: 0,
        state: { value: '1' },
        label: 'E (Bottom Left)'
      },
      {
        id: 'sw_f',
        type: 'prim:switch',
        x: 180,
        y: 300,
        rotation: 0,
        state: { value: '1' },
        label: 'F (Top Left)'
      },
      {
        id: 'sw_g',
        type: 'prim:switch',
        x: 180,
        y: 340,
        rotation: 0,
        state: { value: '0' },
        label: 'G (Middle)'
      },
      {
        id: 'sw_dp',
        type: 'prim:switch',
        x: 180,
        y: 380,
        rotation: 0,
        state: { value: '1' },
        label: 'DP (Dot)'
      },
      { id: 'disp', type: 'prim:seven_segment', x: 440, y: 240, rotation: 0, label: '7-SEG LED' }
    ],
    wires: [
      {
        id: 'w_a',
        from: { instanceId: 'sw_a', pinId: 'out' },
        to: { instanceId: 'disp', pinId: 'a' }
      },
      {
        id: 'w_b',
        from: { instanceId: 'sw_b', pinId: 'out' },
        to: { instanceId: 'disp', pinId: 'b' }
      },
      {
        id: 'w_c',
        from: { instanceId: 'sw_c', pinId: 'out' },
        to: { instanceId: 'disp', pinId: 'c' }
      },
      {
        id: 'w_d',
        from: { instanceId: 'sw_d', pinId: 'out' },
        to: { instanceId: 'disp', pinId: 'd' }
      },
      {
        id: 'w_e',
        from: { instanceId: 'sw_e', pinId: 'out' },
        to: { instanceId: 'disp', pinId: 'e' }
      },
      {
        id: 'w_f',
        from: { instanceId: 'sw_f', pinId: 'out' },
        to: { instanceId: 'disp', pinId: 'f' }
      },
      {
        id: 'w_g',
        from: { instanceId: 'sw_g', pinId: 'out' },
        to: { instanceId: 'disp', pinId: 'g' }
      },
      {
        id: 'w_dp',
        from: { instanceId: 'sw_dp', pinId: 'out' },
        to: { instanceId: 'disp', pinId: 'dp' }
      }
    ]
  };
}

function buildBcd7SegmentDecoderCircuit(): CircuitData {
  return {
    schemaVersion: 1,
    id: 'circ_tpl_bcd_7segment_decoder',
    name: 'BCD to 7-Segment Display Decoder',
    instances: [
      {
        id: 'sw_d0',
        type: 'prim:switch',
        x: 120,
        y: 160,
        rotation: 0,
        state: { value: '1' },
        label: 'D0',
        bitGroup: 'BCD_IN'
      },
      {
        id: 'sw_d1',
        type: 'prim:switch',
        x: 120,
        y: 220,
        rotation: 0,
        state: { value: '0' },
        label: 'D1',
        bitGroup: 'BCD_IN'
      },
      {
        id: 'sw_d2',
        type: 'prim:switch',
        x: 120,
        y: 280,
        rotation: 0,
        state: { value: '0' },
        label: 'D2',
        bitGroup: 'BCD_IN'
      },
      {
        id: 'sw_d3',
        type: 'prim:switch',
        x: 120,
        y: 340,
        rotation: 0,
        state: { value: '0' },
        label: 'D3',
        bitGroup: 'BCD_IN'
      },
      {
        id: 'dec',
        type: 'comp:comp_7seg_decoder',
        x: 340,
        y: 250,
        rotation: 0,
        label: '7-SEG DRV'
      },
      { id: 'disp', type: 'prim:seven_segment', x: 560, y: 250, rotation: 0, label: '7-SEG LED' }
    ],
    wires: [
      {
        id: 'w_in0',
        from: { instanceId: 'sw_d0', pinId: 'out' },
        to: { instanceId: 'dec', pinId: 'in0' }
      },
      {
        id: 'w_in1',
        from: { instanceId: 'sw_d1', pinId: 'out' },
        to: { instanceId: 'dec', pinId: 'in1' }
      },
      {
        id: 'w_in2',
        from: { instanceId: 'sw_d2', pinId: 'out' },
        to: { instanceId: 'dec', pinId: 'in2' }
      },
      {
        id: 'w_in3',
        from: { instanceId: 'sw_d3', pinId: 'out' },
        to: { instanceId: 'dec', pinId: 'in3' }
      },
      {
        id: 'w_a',
        from: { instanceId: 'dec', pinId: 'a' },
        to: { instanceId: 'disp', pinId: 'a' }
      },
      {
        id: 'w_b',
        from: { instanceId: 'dec', pinId: 'b' },
        to: { instanceId: 'disp', pinId: 'b' }
      },
      {
        id: 'w_c',
        from: { instanceId: 'dec', pinId: 'c' },
        to: { instanceId: 'disp', pinId: 'c' }
      },
      {
        id: 'w_d',
        from: { instanceId: 'dec', pinId: 'd' },
        to: { instanceId: 'disp', pinId: 'd' }
      },
      {
        id: 'w_e',
        from: { instanceId: 'dec', pinId: 'e' },
        to: { instanceId: 'disp', pinId: 'e' }
      },
      {
        id: 'w_f',
        from: { instanceId: 'dec', pinId: 'f' },
        to: { instanceId: 'disp', pinId: 'f' }
      },
      { id: 'w_g', from: { instanceId: 'dec', pinId: 'g' }, to: { instanceId: 'disp', pinId: 'g' } }
    ]
  };
}
