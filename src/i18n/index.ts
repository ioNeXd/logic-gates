export type Locale = 'en' | 'pt-BR';

export interface LocaleMeta {
  code: Locale;
  label: string;
  flag: string;
}

export const availableLocales: LocaleMeta[] = [
  { code: 'en', label: 'English', flag: '🇺🇸' },
  { code: 'pt-BR', label: 'Português', flag: '🇧🇷' }
];

export interface Translations {
  appName: string;
  tagline: string;
  // Toolbar
  play: string;
  pause: string;
  step: string;
  speed: string;
  zoomIn: string;
  zoomOut: string;
  resetZoom: string;
  undo: string;
  redo: string;
  rotate: string;
  delete: string;
  save: string;
  load: string;
  clear: string;
  settings: string;
  challenges: string;
  // Palette
  paletteTitle: string;
  catLogicGates: string;
  catArithmetic: string;
  catCustomPieces: string;
  catBasics: string;
  catInteraction: string;
  catBuses: string;
  vccName: string;
  vccDesc: string;
  gndName: string;
  gndDesc: string;
  nmosName: string;
  nmosDesc: string;
  nmosTypeBadge: string;
  nmosSubDesc: string;
  pmosName: string;
  pmosDesc: string;
  pmosTypeBadge: string;
  pmosSubDesc: string;
  switchName: string;
  switchDesc: string;
  buttonName: string;
  buttonDesc: string;
  ledName: string;
  ledDesc: string;
  sevenSegmentName: string;
  sevenSegmentDesc: string;
  probeName: string;
  probeDesc: string;
  clockName: string;
  clockDesc: string;
  clockFrequency: string;
  busSplitterName: string;
  busSplitterDesc: string;
  busJoinerName: string;
  busJoinerDesc: string;
  propagationStep: string;
  tabLevel3: string;
  tabLevel4: string;
  tabLevel5: string;
  // Status Bar
  statusCircuit: string;
  statusStable: string;
  statusOscillating: string;
  statusShortCircuit: string;
  statusTransistors: string;
  statusWires: string;
  // Settings Modal
  settingsTitle: string;
  themeTitle: string;
  themeDark: string;
  themeLight: string;
  themeBlueprint: string;
  gridTitle: string;
  gridDots: string;
  gridLines: string;
  gridNone: string;
  close: string;
  // Inverter Template Button
  loadInverterTemplate: string;
  // Context Menu
  ctxRotate: string;
  ctxDuplicate: string;
  ctxDelete: string;
  ctxOpenComponent: string;
  ctxToggleState: string;
  ctxUndo: string;
  ctxRedo: string;
  ctxResetZoom: string;
  ctxSelectAll: string;
  ctxDisconnectWire: string;
  ctxDisconnectPinWires: string;
  ctxToggleInputType: string;
  ctxToggleBitGroup: string;
  ctxUngroupBitGroup: string;
  ctxEditLabel: string;
  ctxSetCarry: string;
  labelModalTitle: string;
  labelModalDesc: string;
  labelPlaceholder: string;
  labelPresetsTitle: string;
  presetCarryIn: string;
  presetCarryOut: string;
  presetReturn: string;
  presetOverflow: string;
  saveLabel: string;
  clearLabel: string;
  cancel: string;
  // Sharing & Export
  shareUrl: string;
  shareCopied: string;
  exportJson: string;
  importJson: string;
  importJsonError: string;
  // Zen Mode
  zenMode: string;
  // Logic Analyzer / Oscilloscope
  logicAnalyzer: string;
  analyzerTitle: string;
  analyzerLogicMode: string;
  analyzerVoltageMode: string;
  analyzerClear: string;
  analyzerEmpty: string;
}

export const translations: Record<Locale, Translations> = {
  en: {
    appName: 'Logic Lab',
    tagline: 'Build digital circuits from scratch: power, ground, and transistors.',
    play: 'Run Simulation',
    pause: 'Pause Simulation',
    step: 'Step Forward',
    speed: 'Speed',
    zoomIn: 'Zoom In',
    zoomOut: 'Zoom Out',
    resetZoom: 'Reset View',
    undo: 'Undo (Ctrl+Z)',
    redo: 'Redo (Ctrl+Y)',
    rotate: 'Rotate (R)',
    delete: 'Delete (Del)',
    save: 'Export Circuit (.json)',
    load: 'Import Circuit',
    clear: 'Clear All',
    settings: 'Settings & Accessibility',
    challenges: 'Learning Trail',
    paletteTitle: 'Components',
    catLogicGates: '⚡ Logic Gates',
    catArithmetic: '🧮 Arithmetic & Blocks',
    catCustomPieces: '📦 Custom Pieces',
    catBasics: '🔌 Power & Transistors',
    catInteraction: '🎛️ Interaction & Probes',
    catBuses: '🚌 Buses & Routing',
    vccName: 'VCC (+5V)',
    vccDesc: 'Power supply node (outputs 1)',
    gndName: 'GND (0V)',
    gndDesc: 'Ground return node (outputs 0)',
    nmosName: 'NMOS Transistor',
    nmosDesc: 'Type N transistor — conducts when gate receives 1',
    nmosTypeBadge: 'Type N',
    nmosSubDesc: 'Type N • conducts on 1',
    pmosName: 'PMOS Transistor',
    pmosDesc: 'Type P transistor — conducts when gate receives 0',
    pmosTypeBadge: 'Type P',
    pmosSubDesc: 'Type P • conducts on 0',
    switchName: 'Toggle Switch',
    switchDesc: 'Click to toggle 0 or 1',
    buttonName: 'Push Button',
    buttonDesc: 'Outputs 1 while pressed',
    ledName: 'LED Lamp',
    ledDesc: 'Glows when receiving 1',
    sevenSegmentName: '7-Segment Display',
    sevenSegmentDesc: 'LED digit display showing 0-9 and hex values',
    probeName: 'Digital Probe',
    probeDesc: 'Displays exact logic level',
    clockName: 'Clock Generator',
    clockDesc: 'Oscillating pulse source (0 and 1)',
    clockFrequency: 'Clock Rate',
    busSplitterName: 'Bus Splitter',
    busSplitterDesc: 'Splits multi-bit bus into individual lines',
    busJoinerName: 'Bus Joiner',
    busJoinerDesc: 'Combines multiple lines into a bus',
    propagationStep: 'Propagation Step',
    tabLevel3: 'Level 3: Memory Circuits',
    tabLevel4: 'Level 4: Arithmetic Logic (ALU)',
    tabLevel5: 'Level 5: Minimal Computer (CPU)',
    statusCircuit: 'Circuit',
    statusStable: 'State: Stable',
    statusOscillating: 'Warning: Circuit Oscillating',
    statusShortCircuit: 'Alert: Short-circuit (X) detected!',
    statusTransistors: 'Transistors',
    statusWires: 'Wires',
    settingsTitle: 'Preferences & Accessibility',
    themeTitle: 'Theme Mode',
    themeDark: 'Dark Slate (Default)',
    themeLight: 'Light Paper',
    themeBlueprint: 'Engineering Blueprint',
    gridTitle: 'Canvas Grid Style',
    gridDots: 'Dot Grid',
    gridLines: 'Square Grid',
    gridNone: 'No Grid',
    close: 'Close',
    loadInverterTemplate: 'Load Inverter (NOT) Circuit',
    ctxRotate: 'Rotate 90°',
    ctxDuplicate: 'Duplicate',
    ctxDelete: 'Delete',
    ctxOpenComponent: 'Open Component (Inspect)',
    ctxToggleState: 'Toggle State (0 / 1)',
    ctxUndo: 'Undo',
    ctxRedo: 'Redo',
    ctxResetZoom: 'Reset View',
    ctxSelectAll: 'Select All',
    ctxDisconnectWire: 'Disconnect Wire',
    ctxDisconnectPinWires: 'Disconnect Pin Wires',
    ctxToggleInputType: 'Switch: Toggle / Push Button',
    ctxToggleBitGroup: 'Group Pins (Numeric Display)',
    ctxUngroupBitGroup: 'Ungroup Numeric Display',
    ctxEditLabel: 'Edit Label',
    ctxSetCarry: 'Toggle Carry / Return (⚡)',
    labelModalTitle: 'Edit Pin / Instance Label',
    labelModalDesc: 'Set a custom label or choose a preset (Carry, Data, Flag):',
    labelPlaceholder: 'e.g., CIN, COUT, Carry, Retorno, A0, S0...',
    labelPresetsTitle: 'Quick Presets',
    presetCarryIn: '⚡ Carry In (CIN)',
    presetCarryOut: '⚡ Carry Out (COUT)',
    presetReturn: '⚡ Retorno / Resto',
    presetOverflow: '⚡ Overflow (V)',
    saveLabel: 'Save Label',
    clearLabel: 'Clear Label',
    cancel: 'Cancel',
    shareUrl: 'Share Link',
    shareCopied: 'Link copied to clipboard!',
    exportJson: 'Download Circuit (.json)',
    importJson: 'Upload Circuit (.json)',
    importJsonError: 'Failed to import circuit file: invalid format.',
    zenMode: 'Zen Mode / Fullscreen (F)',
    logicAnalyzer: 'Logic Analyzer & Oscilloscope',
    analyzerTitle: 'Digital Logic Analyzer & Signal Waveforms',
    analyzerLogicMode: 'Logic Mode (0 / 1)',
    analyzerVoltageMode: 'Voltage Mode (0V / 5V)',
    analyzerClear: 'Clear Signals',
    analyzerEmpty:
      'No active probe or output signals to plot. Add Probes, LEDs, or Switches to inspect waves!'
  },
  'pt-BR': {
    appName: 'Portas Lógicas',
    tagline: 'Construa circuitos digitais do zero: energia, terra e transistores.',
    play: 'Iniciar Simulação',
    pause: 'Pausar Simulação',
    step: 'Avançar 1 Passo',
    speed: 'Velocidade',
    zoomIn: 'Aproximar Zoom',
    zoomOut: 'Afastar Zoom',
    resetZoom: 'Resetar Visualização',
    undo: 'Desfazer (Ctrl+Z)',
    redo: 'Refazer (Ctrl+Y)',
    rotate: 'Girar Peça (R)',
    delete: 'Apagar (Del)',
    save: 'Exportar Circuito (.json)',
    load: 'Importar Circuito',
    clear: 'Limpar Tudo',
    settings: 'Configurações e Acessibilidade',
    challenges: 'Trilha de Desafios',
    paletteTitle: 'Peças e Componentes',
    catLogicGates: '⚡ Portas Lógicas',
    catArithmetic: '🧮 Aritmética e Blocos',
    catCustomPieces: '📦 Minhas Peças',
    catBasics: '🔌 Energia e Transistores',
    catInteraction: '🎛️ Interação e Sondas',
    catBuses: '🚌 Barramentos e Roteamento',
    vccName: 'Energia VCC (+5V)',
    vccDesc: 'Fonte de alimentação (emite 1)',
    gndName: 'Terra GND (0V)',
    gndDesc: 'Referência de terra (emite 0)',
    nmosName: 'Transistor NMOS',
    nmosDesc: 'Transistor Tipo N — conduz quando o controle recebe 1',
    nmosTypeBadge: 'Tipo N',
    nmosSubDesc: 'Tipo N • conduz com 1',
    pmosName: 'Transistor PMOS',
    pmosDesc: 'Transistor Tipo P — conduz quando o controle recebe 0',
    pmosTypeBadge: 'Tipo P',
    pmosSubDesc: 'Tipo P • conduz com 0',
    switchName: 'Chave Gangorra',
    switchDesc: 'Clique para alternar entre 0 e 1',
    buttonName: 'Botão de Pulso',
    buttonDesc: 'Emite 1 enquanto pressionado',
    ledName: 'Lâmpada LED',
    ledDesc: 'Acende quando recebe 1',
    sevenSegmentName: 'Display de 7 Segmentos',
    sevenSegmentDesc: 'Mostrador LED que exibe dígitos 0-9 e valores hexa',
    probeName: 'Sonda Digital',
    probeDesc: 'Mostra o nível lógico exato',
    clockName: 'Gerador de Clock',
    clockDesc: 'Fonte de pulsos periódicos (0 e 1)',
    clockFrequency: 'Frequência do Clock',
    busSplitterName: 'Divisor de Barramento',
    busSplitterDesc: 'Divide um barramento em fios individuais',
    busJoinerName: 'Agrupador de Barramento',
    busJoinerDesc: 'Agrupa vários fios em um barramento',
    propagationStep: 'Passo de Propagação',
    tabLevel3: 'Nível 3: Circuitos com Memória',
    tabLevel4: 'Nível 4: Unidade Lógica & Aritmética (ALU)',
    tabLevel5: 'Nível 5: Computador Mínimo (CPU)',
    statusCircuit: 'Circuito',
    statusStable: 'Estado: Estável',
    statusOscillating: 'Aviso: Circuito Oscilando',
    statusShortCircuit: 'Alerta: Curto-circuito (X) detectado!',
    statusTransistors: 'Transistores',
    statusWires: 'Fios',
    settingsTitle: 'Preferências e Acessibilidade',
    themeTitle: 'Tema Visual',
    themeDark: 'Escuro Ardósia (Padrão)',
    themeLight: 'Claro Neutro',
    themeBlueprint: 'Blueprint Engenharia',
    gridTitle: 'Estilo de Grade do Canvas',
    gridDots: 'Grade de Pontos',
    gridLines: 'Grade Quadriculada',
    gridNone: 'Sem Grade',
    close: 'Fechar',
    loadInverterTemplate: 'Carregar Inversor (NOT)',
    ctxRotate: 'Rotacionar 90°',
    ctxDuplicate: 'Duplicar',
    ctxDelete: 'Excluir',
    ctxOpenComponent: 'Abrir Componente (Ver por dentro)',
    ctxToggleState: 'Alternar Estado (0 / 1)',
    ctxUndo: 'Desfazer',
    ctxRedo: 'Refazer',
    ctxResetZoom: 'Redefinir Visão',
    ctxSelectAll: 'Selecionar Tudo',
    ctxDisconnectWire: 'Desconectar Fio',
    ctxDisconnectPinWires: 'Desconectar Fios do Pino',
    ctxToggleInputType: 'Alternar: Chave / Botão de Pulso',
    ctxToggleBitGroup: 'Agrupar Pinos (Display Numérico)',
    ctxUngroupBitGroup: 'Desagrupar Display Numérico',
    ctxEditLabel: 'Editar Rótulo (Label)',
    ctxSetCarry: 'Alternar Carry / Retorno (⚡)',
    labelModalTitle: 'Editar Rótulo do Pino / Peça',
    labelModalDesc: 'Defina um rótulo ou escolha um atalho (Carry, Dados, Sinalizador):',
    labelPlaceholder: 'ex: CIN, COUT, Carry, Retorno, A0, S0...',
    labelPresetsTitle: 'Atalhos Rápidos',
    presetCarryIn: '⚡ Carry In (CIN / Vem-um)',
    presetCarryOut: '⚡ Carry Out (COUT / Vai-um)',
    presetReturn: '⚡ Retorno / Resto',
    presetOverflow: '⚡ Overflow (V)',
    saveLabel: 'Salvar Rótulo',
    clearLabel: 'Remover Rótulo',
    cancel: 'Cancelar',
    shareUrl: 'Compartilhar Link',
    shareCopied: 'Link copiado para a área de transferência!',
    exportJson: 'Baixar Circuito (.json)',
    importJson: 'Carregar Circuito (.json)',
    importJsonError: 'Erro ao carregar arquivo de circuito: formato inválido.',
    zenMode: 'Modo Zen / Tela Cheia (F)',
    logicAnalyzer: 'Analisador Lógico e Osciloscópio',
    analyzerTitle: 'Analisador Lógico Digital e Osciloscópio de Sinais',
    analyzerLogicMode: 'Modo Lógico (0 / 1)',
    analyzerVoltageMode: 'Modo Voltagem (0V / 5V)',
    analyzerClear: 'Limpar Ondas',
    analyzerEmpty:
      'Nenhum sinal ativo para traçar. Conecte Sondas, LEDs ou Chaves para ver as formas de onda!'
  }
};

export const defaultLocale: Locale = 'en';
