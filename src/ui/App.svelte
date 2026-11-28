<script lang="ts">
  import { onMount } from 'svelte';
  import { translations, defaultLocale, availableLocales, type Locale } from '../i18n';
  import type {
    CircuitData,
    CircuitInstance,
    InstanceType,
    PrimitiveType,
    UserComponent,
    SymbolShape,
    Wire
  } from '../model';
  import {
    createEmptyCircuit,
    serializeCircuit,
    parseCircuit,
    saveToLocalStorage,
    loadFromLocalStorage,
    encodeCircuitToUrlHash,
    decodeCircuitFromUrlHash,
    exportCircuitToFile
  } from '../storage';
  import {
    compileCircuit,
    flattenCircuit,
    generateTruthTable,
    type CompiledCircuitEvaluation,
    type TruthTableResult
  } from '../engine';

  import Toolbar from './Toolbar.svelte';
  import Palette from './Palette.svelte';
  import Canvas from './Canvas.svelte';
  import StatusBar from './StatusBar.svelte';
  import SettingsModal from './SettingsModal.svelte';
  import CreateComponentModal from './CreateComponentModal.svelte';
  import TruthTableModal from './TruthTableModal.svelte';
  import TemplatesModal from './TemplatesModal.svelte';
  import EditLabelModal from './EditLabelModal.svelte';
  import LogicAnalyzer from './LogicAnalyzer.svelte';
  import {
    TEMPLATES_CATALOG,
    STANDARD_USER_COMPONENTS,
    type TemplateDefinition
  } from '../templates';
  import {
    getComponentChipColor,
    isCarryOrReturnSignal,
    type CanvasThemeMode,
    type GridStyle
  } from './canvas/renderer';

  // Locale state
  let currentLocale = $state<Locale>(defaultLocale);
  const t = $derived(translations[currentLocale]);

  // Theme & Grid state
  let theme = $state<CanvasThemeMode>('dark');
  let gridStyle = $state<GridStyle>('dots');
  let isSettingsOpen = $state(false);
  let isCreateComponentOpen = $state(false);
  let isTruthTableOpen = $state(false);
  let isTemplatesOpen = $state(false);
  let isLogicAnalyzerOpen = $state(false);
  let isZenMode = $state(false);
  let toastMessage = $state<string | null>(null);
  let truthTableData = $state<TruthTableResult | null>(null);
  // Circuit document state
  let circuit = $state<CircuitData>(createEmptyCircuit('Logic Circuit'));
  let selectedInstanceIds = $state<string[]>([]);
  const selectedInstanceId = $derived(
    selectedInstanceIds.length === 1 ? selectedInstanceIds[0] : undefined
  );
  let isEditLabelOpen = $state(false);
  let editingInstanceId = $state<string | null>(null);
  const editingInstanceLabel = $derived(
    circuit.instances.find((i) => i.id === editingInstanceId)?.label ?? ''
  );

  // Component library state (pre-loaded with standard logic gates & user custom pieces)
  let libraryMap = $state<Map<string, UserComponent>>(
    new Map(STANDARD_USER_COMPONENTS.map((c) => [c.id, c]))
  );
  const userComponents = $derived(Array.from(libraryMap.values()));

  // Breadcrumbs hierarchy stack
  let circuitStack = $state<Array<{ circuit: CircuitData; name: string }>>([]);
  const breadcrumbs = $derived([...circuitStack.map((s) => s.name), circuit.name]);

  // Simulation execution state
  let isPlaying = $state(true);
  let clockFrequency = $state(1); // Hz
  let evalResult = $state<CompiledCircuitEvaluation | null>(null);

  // Undo/Redo history stacks
  let undoStack = $state<string[]>([]);
  let redoStack = $state<string[]>([]);

  let canvasRef: {
    resetZoom: () => void;
    getViewportCenter?: () => { x: number; y: number };
  } | null = $state(null);

  // Stats derived
  const transistorCount = $derived(
    circuit.instances.filter((i) => i.type === 'prim:nmos' || i.type === 'prim:pmos').length
  );
  const wireCount = $derived(circuit.wires.length);
  const isStable = $derived(evalResult?.result.isStable ?? true);
  const hasShortCircuit = $derived((evalResult?.result.shortCircuits.length ?? 0) > 0);

  function pushHistory() {
    undoStack.push(serializeCircuit(circuit));
    if (undoStack.length > 50) undoStack.shift();
    redoStack = [];
  }

  function runSimulation() {
    try {
      // Flatten hierarchy before simulating
      const flattened = flattenCircuit(circuit, libraryMap);
      const flatCircuit: CircuitData = {
        ...circuit,
        instances: flattened.flatInstances,
        wires: flattened.flatWires
      };
      const prevNetValues = evalResult?.result.netValues;
      const compiled = compileCircuit(flatCircuit, prevNetValues);
      evalResult = compiled.evaluate();
    } catch (err) {
      console.warn('Simulation error:', err);
    }
  }

  function tickClock() {
    const hasClocks = circuit.instances.some((i) => i.type === 'prim:clock');
    if (!hasClocks) return;

    let modified = false;
    for (const inst of circuit.instances) {
      if (inst.type === 'prim:clock') {
        const current = inst.state?.value === '1' ? '1' : '0';
        inst.state = { value: current === '1' ? '0' : '1' };
        modified = true;
      }
    }
    if (modified) {
      circuit = { ...circuit, instances: [...circuit.instances] };
      runSimulation();
    }
  }

  $effect(() => {
    let timer: ReturnType<typeof setInterval> | null = null;
    if (isPlaying) {
      const halfPeriodMs = Math.max(50, Math.round(1000 / (clockFrequency * 2)));
      timer = setInterval(() => {
        tickClock();
      }, halfPeriodMs);
    }
    return () => {
      if (timer) clearInterval(timer);
    };
  });

  function handleStep() {
    const hasClocks = circuit.instances.some((i) => i.type === 'prim:clock');
    if (hasClocks) {
      tickClock();
    } else {
      runSimulation();
    }
  }

  function handleUpdateCircuit(mutator: (c: CircuitData) => void, recordHistory = true) {
    if (recordHistory) pushHistory();
    mutator(circuit);
    circuit = { ...circuit, instances: [...circuit.instances], wires: [...circuit.wires] };
    runSimulation();
    saveToLocalStorage(circuit);
  }

  function handleAddPiece(type: InstanceType, atX?: number, atY?: number) {
    handleUpdateCircuit((c) => {
      const prefix = type.startsWith('comp:') ? 'comp' : type.replace('prim:', '');
      const id = `${prefix}_${Date.now().toString(36)}`;

      let posX = atX;
      let posY = atY;
      if (posX === undefined || posY === undefined) {
        const center = canvasRef?.getViewportCenter?.() ?? { x: 300, y: 200 };
        posX = Math.round((center.x + (c.instances.length % 5) * 20) / 20) * 20;
        posY = Math.round((center.y + (c.instances.length % 5) * 20) / 20) * 20;
      }

      let defaultLabel: string | undefined = undefined;
      if (type === 'prim:switch') {
        const switchCount = c.instances.filter((i) => i.type === 'prim:switch').length;
        defaultLabel = `IN${switchCount + 1}`;
      } else if (type === 'prim:push_button') {
        const btnCount = c.instances.filter((i) => i.type === 'prim:push_button').length;
        defaultLabel = `BTN${btnCount + 1}`;
      } else if (type === 'prim:clock') {
        defaultLabel = 'CLK';
      } else if (type === 'prim:led') {
        const ledCount = c.instances.filter((i) => i.type === 'prim:led').length;
        defaultLabel = `OUT${ledCount + 1}`;
      } else if (type === 'prim:probe') {
        const probeCount = c.instances.filter((i) => i.type === 'prim:probe').length;
        defaultLabel = `P${probeCount + 1}`;
      } else if (type === 'prim:seven_segment') {
        const segCount = c.instances.filter((i) => i.type === 'prim:seven_segment').length;
        defaultLabel = `DISP${segCount + 1}`;
      } else if (type.startsWith('comp:')) {
        const comp = libraryMap.get(type.replace('comp:', ''));
        defaultLabel = comp?.name;
      }

      const newInst: CircuitInstance = {
        id,
        type,
        x: posX,
        y: posY,
        rotation: 0,
        label: defaultLabel,
        state: type === 'prim:switch' ? { value: '0' } : undefined
      };
      c.instances.push(newInst);
      selectedInstanceIds = [id];
    });
  }

  function handleMoveInstance(id: string, x: number, y: number) {
    const inst = circuit.instances.find((i) => i.id === id);
    if (inst && (inst.x !== x || inst.y !== y)) {
      inst.x = x;
      inst.y = y;
      circuit = { ...circuit, instances: [...circuit.instances] };
    }
  }

  function handleMoveInstances(moves: Array<{ id: string; x: number; y: number }>) {
    let changed = false;
    for (const m of moves) {
      const inst = circuit.instances.find((i) => i.id === m.id);
      if (inst && (inst.x !== m.x || inst.y !== m.y)) {
        inst.x = m.x;
        inst.y = m.y;
        changed = true;
      }
    }
    if (changed) {
      circuit = { ...circuit, instances: [...circuit.instances] };
    }
  }

  function handleToggleSwitch(id: string) {
    handleUpdateCircuit((c) => {
      const inst = c.instances.find((i) => i.id === id);
      if (inst) {
        const current = inst.state?.value === '1' ? '1' : '0';
        inst.state = { value: current === '1' ? '0' : '1' };
      }
    });
  }

  function handleButtonPress(id: string, isPressed: boolean) {
    const inst = circuit.instances.find((i) => i.id === id);
    if (inst) {
      inst.state = { isPressed };
      circuit = { ...circuit, instances: [...circuit.instances] };
      runSimulation();
    }
  }

  function handleCreateWire(
    from: { instanceId: string; pinId: string },
    to: { instanceId: string; pinId: string }
  ) {
    const exists = circuit.wires.some(
      (w) =>
        (w.from.instanceId === from.instanceId &&
          w.from.pinId === from.pinId &&
          w.to.instanceId === to.instanceId &&
          w.to.pinId === to.pinId) ||
        (w.from.instanceId === to.instanceId &&
          w.from.pinId === to.pinId &&
          w.to.instanceId === from.instanceId &&
          w.to.pinId === from.pinId)
    );
    if (exists) return;

    const fromInst = circuit.instances.find((i) => i.id === from.instanceId);
    const toInst = circuit.instances.find((i) => i.id === to.instanceId);
    const isFromBus = from.pinId === 'bus';
    const isToBus = to.pinId === 'bus';
    const busWidth =
      isFromBus && isToBus ? Math.max(fromInst?.bitWidth || 4, toInst?.bitWidth || 4) : 1;

    handleUpdateCircuit((c) => {
      c.wires.push({
        id: `wire_${Date.now().toString(36)}_${Math.random().toString(36).substring(2, 6)}`,
        from,
        to,
        bitWidth: busWidth > 1 ? busWidth : undefined
      });
    });
  }

  function handleDeleteSelected() {
    if (selectedInstanceIds.length === 0) return;
    const targetIds = new Set(selectedInstanceIds);
    handleUpdateCircuit((c) => {
      c.instances = c.instances.filter((i) => !targetIds.has(i.id));
      c.wires = c.wires.filter(
        (w) => !targetIds.has(w.from.instanceId) && !targetIds.has(w.to.instanceId)
      );
      selectedInstanceIds = [];
    });
  }

  function handleDeleteWire(wireId: string) {
    handleUpdateCircuit((c) => {
      c.wires = c.wires.filter((w) => w.id !== wireId);
    });
  }

  function handleDisconnectPinWires(instanceId: string, pinId: string) {
    handleUpdateCircuit((c) => {
      c.wires = c.wires.filter(
        (w) =>
          !(
            (w.from.instanceId === instanceId && w.from.pinId === pinId) ||
            (w.to.instanceId === instanceId && w.to.pinId === pinId)
          )
      );
    });
  }

  function handleRotateSelected() {
    if (selectedInstanceIds.length === 0) return;
    const targetIds = new Set(selectedInstanceIds);
    handleUpdateCircuit((c) => {
      for (const inst of c.instances) {
        if (targetIds.has(inst.id)) {
          inst.rotation = (((inst.rotation ?? 0) + 90) % 360) as 0 | 90 | 180 | 270;
        }
      }
    });
  }

  function handleDuplicateSelected() {
    if (selectedInstanceIds.length === 0) return;
    const targetIds = new Set(selectedInstanceIds);
    handleUpdateCircuit((c) => {
      const idMap = new Map<string, string>();
      const newInstances: CircuitInstance[] = [];

      for (const inst of c.instances) {
        if (targetIds.has(inst.id)) {
          const prefix = inst.type.startsWith('comp:') ? 'comp' : inst.type.replace('prim:', '');
          const newId = `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
          idMap.set(inst.id, newId);
          newInstances.push({
            ...JSON.parse(JSON.stringify(inst)),
            id: newId,
            x: inst.x + 40,
            y: inst.y + 40
          });
        }
      }

      // Also duplicate wires interconnecting the duplicated instances
      const newWires: Wire[] = [];
      for (const w of c.wires) {
        if (targetIds.has(w.from.instanceId) && targetIds.has(w.to.instanceId)) {
          const newFromId = idMap.get(w.from.instanceId);
          const newToId = idMap.get(w.to.instanceId);
          if (newFromId && newToId) {
            newWires.push({
              id: `w_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
              from: { instanceId: newFromId, pinId: w.from.pinId },
              to: { instanceId: newToId, pinId: w.to.pinId },
              bitWidth: w.bitWidth
            });
          }
        }
      }

      c.instances.push(...newInstances);
      c.wires.push(...newWires);
      selectedInstanceIds = Array.from(idMap.values());
    });
  }

  function handleToggleInputType() {
    if (selectedInstanceIds.length === 0) return;
    const targetIds = new Set(selectedInstanceIds);
    handleUpdateCircuit((c) => {
      for (const inst of c.instances) {
        if (targetIds.has(inst.id)) {
          if (inst.type === 'prim:switch') {
            inst.type = 'prim:push_button';
            inst.state = { isPressed: false };
          } else if (inst.type === 'prim:push_button') {
            inst.type = 'prim:switch';
            inst.state = { value: '0' };
          }
        }
      }
    });
  }

  function handleToggleBitGroup() {
    if (selectedInstanceIds.length < 2) return;
    const targetIds = new Set(selectedInstanceIds);
    const selectedInsts = circuit.instances.filter((i) => targetIds.has(i.id));
    const hasExisting = selectedInsts.some((i) => !!i.bitGroup);

    handleUpdateCircuit((c) => {
      if (hasExisting) {
        for (const inst of c.instances) {
          if (targetIds.has(inst.id)) {
            delete inst.bitGroup;
          }
        }
      } else {
        const newGroupId = `grp_${Date.now().toString(36)}`;
        for (const inst of c.instances) {
          if (targetIds.has(inst.id)) {
            inst.bitGroup = newGroupId;
          }
        }
      }
    });
  }

  function handleOpenEditLabel(id: string) {
    editingInstanceId = id;
    isEditLabelOpen = true;
  }

  function handleSaveInstanceLabel(newLabel: string) {
    if (!editingInstanceId) return;
    const id = editingInstanceId;
    handleUpdateCircuit((c) => {
      const inst = c.instances.find((i) => i.id === id);
      if (inst) {
        if (newLabel.trim()) {
          inst.label = newLabel.trim();
        } else {
          delete inst.label;
        }
      }
    });
  }

  function handleToggleInstanceCarry(id: string) {
    handleUpdateCircuit((c) => {
      const inst = c.instances.find((i) => i.id === id);
      if (inst) {
        if (isCarryOrReturnSignal(inst.label)) {
          delete inst.label;
        } else {
          const isInput = inst.type === 'prim:switch' || inst.type === 'prim:push_button';
          inst.label = isInput ? 'CIN' : 'COUT';
        }
      }
    });
  }

  function handleUndo() {
    if (undoStack.length === 0) return;
    const previous = undoStack.pop()!;
    redoStack.push(serializeCircuit(circuit));
    circuit = parseCircuit(previous);
    runSimulation();
  }

  function handleRedo() {
    if (redoStack.length === 0) return;
    const next = redoStack.pop()!;
    undoStack.push(serializeCircuit(circuit));
    circuit = parseCircuit(next);
    runSimulation();
  }

  function handleClearAll() {
    handleUpdateCircuit((c) => {
      c.instances = [];
      c.wires = [];
      selectedInstanceIds = [];
    });
  }

  function showToast(msg: string) {
    toastMessage = msg;
    setTimeout(() => {
      if (toastMessage === msg) toastMessage = null;
    }, 3000);
  }

  function handleShareUrl() {
    if (typeof window === 'undefined') return;
    const hash = encodeCircuitToUrlHash(circuit);
    const fullUrl = `${window.location.origin}${window.location.pathname}${hash}`;
    if (navigator.clipboard) {
      navigator.clipboard
        .writeText(fullUrl)
        .then(() => {
          showToast(t.shareCopied);
        })
        .catch(() => {
          showToast(t.shareCopied);
        });
    } else {
      showToast(t.shareCopied);
    }
    window.history.replaceState(null, '', hash);
  }

  function handleSaveToFile() {
    exportCircuitToFile(circuit);
  }

  function handleLoadFromFile() {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json,application/json';
    input.onchange = async () => {
      const file = input.files?.[0];
      if (!file) return;
      const text = await file.text();
      try {
        pushHistory();
        circuit = parseCircuit(text);
        runSimulation();
      } catch (err) {
        alert(t.importJsonError);
      }
    };
    input.click();
  }

  function handleGlobalKeyDown(e: KeyboardEvent) {
    if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
    if (e.key === 'f' || e.key === 'F') {
      e.preventDefault();
      isZenMode = !isZenMode;
    }
  }

  function handleSelectTemplate(tpl: TemplateDefinition) {
    handleUpdateCircuit((c) => {
      c.name = tpl.name[currentLocale];
      c.instances = JSON.parse(JSON.stringify(tpl.circuit.instances));
      c.wires = JSON.parse(JSON.stringify(tpl.circuit.wires));
      selectedInstanceIds = [];
    });
    canvasRef?.resetZoom();
  }

  function handleLoadInverterTemplate() {
    const inv = TEMPLATES_CATALOG.find((t) => t.id === 'tpl_not_gate');
    if (inv) {
      handleSelectTemplate(inv);
    }
  }

  // Marco M3: Component packaging
  function handleSaveComponent(name: string, category: string, symbolShape: SymbolShape) {
    const compId = `comp_${name.toLowerCase().replace(/\s+/g, '_')}_${Date.now().toString(36)}`;

    // Identify input and output pins from switches/buttons and LEDs/probes
    const pins = [];
    let inIdx = 0;
    let outIdx = 0;

    for (const inst of circuit.instances) {
      if (inst.type === 'prim:switch' || inst.type === 'prim:push_button') {
        const pinId = inst.label || `in_${inIdx + 1}`;
        pins.push({
          id: pinId,
          name: inst.label || `IN ${inIdx + 1}`,
          direction: 'in' as const,
          edgeIndex: inIdx++
        });
      } else if (inst.type === 'prim:led' || inst.type === 'prim:probe') {
        const pinId = inst.label || `out_${outIdx + 1}`;
        pins.push({
          id: pinId,
          name: inst.label || `OUT ${outIdx + 1}`,
          direction: 'out' as const,
          edgeIndex: outIdx++
        });
      }
    }

    const newComp: UserComponent = {
      schemaVersion: 1,
      id: compId,
      name,
      category,
      symbolShape,
      pins,
      circuit: JSON.parse(JSON.stringify(circuit))
    };

    const nextLib = new Map(libraryMap);
    nextLib.set(compId, newComp);
    libraryMap = nextLib;

    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(
        'logic-lab-components',
        JSON.stringify(Array.from(nextLib.values()))
      );
    }
  }

  // Marco M3: Open inside component (Breadcrumbs)
  function handleOpenComponent(componentId: string) {
    const comp = libraryMap.get(componentId);
    if (!comp) return;

    // Push current circuit to stack
    circuitStack = [
      ...circuitStack,
      { circuit: JSON.parse(JSON.stringify(circuit)), name: circuit.name }
    ];
    circuit = JSON.parse(JSON.stringify(comp.circuit));
    selectedInstanceIds = [];
    runSimulation();
  }

  function handleNavigateBreadcrumb(targetIndex: number) {
    if (targetIndex >= circuitStack.length) return;
    const target = circuitStack[targetIndex];
    if (!target) return;

    circuit = target.circuit;
    circuitStack = circuitStack.slice(0, targetIndex);
    selectedInstanceIds = [];
    runSimulation();
  }

  // Marco M3: Truth Table evaluation
  function handleOpenTruthTable() {
    const virtualComp: UserComponent = {
      schemaVersion: 1,
      id: 'current_circuit',
      name: circuit.name,
      category: 'Test',
      symbolShape: 'chip',
      pins: [
        ...circuit.instances
          .filter((i) => i.type === 'prim:switch' || i.type === 'prim:push_button')
          .map((i, idx) => ({
            id: i.id,
            name: i.label || `In ${idx + 1}`,
            direction: 'in' as const,
            edgeIndex: idx
          })),
        ...circuit.instances
          .filter((i) => i.type === 'prim:led' || i.type === 'prim:probe')
          .map((i, idx) => ({
            id: i.id,
            name: i.label || `Out ${idx + 1}`,
            direction: 'out' as const,
            edgeIndex: idx
          }))
      ],
      circuit: JSON.parse(JSON.stringify(circuit))
    };

    truthTableData = generateTruthTable(virtualComp, libraryMap);
    isTruthTableOpen = true;
  }

  onMount(() => {
    // Restore user components from storage, merging with built-in standard library
    const m = new Map<string, UserComponent>(STANDARD_USER_COMPONENTS.map((c) => [c.id, c]));
    if (typeof window !== 'undefined' && window.localStorage) {
      const storedComps = window.localStorage.getItem('logic-lab-components');
      if (storedComps) {
        try {
          const arr = JSON.parse(storedComps) as UserComponent[];
          for (const c of arr) m.set(c.id, c);
        } catch (e) {
          console.warn('Failed to load user components:', e);
        }
      }
    }
    libraryMap = m;

    // Restore shared circuit from URL hash if present
    if (typeof window !== 'undefined' && window.location.hash) {
      const shared = decodeCircuitFromUrlHash(window.location.hash);
      if (shared && shared.instances.length > 0) {
        circuit = shared;
        runSimulation();
        return;
      }
    }

    // Restore circuit from local storage or load inverter template
    const saved = loadFromLocalStorage();
    if (saved && saved.instances.length > 0) {
      circuit = saved;
    } else {
      handleLoadInverterTemplate();
    }
    runSimulation();
  });
</script>

<svelte:window onkeydown={handleGlobalKeyDown} />

<div class="app-layout" data-theme={theme} class:zen-mode={isZenMode}>
  <Toolbar
    {t}
    {currentLocale}
    {availableLocales}
    circuitName={circuit.name}
    {isPlaying}
    {clockFrequency}
    onChangeClockFrequency={(freq) => (clockFrequency = freq)}
    canUndo={undoStack.length > 0}
    canRedo={redoStack.length > 0}
    {breadcrumbs}
    onNavigateBreadcrumb={handleNavigateBreadcrumb}
    onTogglePlay={() => {
      isPlaying = !isPlaying;
      if (isPlaying) runSimulation();
    }}
    onStep={handleStep}
    onResetZoom={() => canvasRef?.resetZoom()}
    onUndo={handleUndo}
    onRedo={handleRedo}
    onRotate={handleRotateSelected}
    onDelete={handleDeleteSelected}
    onSave={handleSaveToFile}
    onLoad={handleLoadFromFile}
    onClear={handleClearAll}
    onShareUrl={handleShareUrl}
    onToggleLogicAnalyzer={() => (isLogicAnalyzerOpen = !isLogicAnalyzerOpen)}
    onToggleZenMode={() => (isZenMode = !isZenMode)}
    {isLogicAnalyzerOpen}
    {isZenMode}
    onOpenSettings={() => (isSettingsOpen = true)}
    onOpenTemplatesGallery={() => (isTemplatesOpen = true)}
    onOpenCreateComponent={() => (isCreateComponentOpen = true)}
    onOpenTruthTable={handleOpenTruthTable}
    onChangeLocale={(loc) => (currentLocale = loc)}
    onUpdateName={(name) => handleUpdateCircuit((c) => (c.name = name), false)}
  />

  <div class="main-body">
    {#if !isZenMode}
      <Palette {t} {userComponents} onSelectPiece={handleAddPiece} />
    {/if}

    <div class="canvas-wrapper">
      <Canvas
        bind:this={canvasRef}
        {t}
        instances={circuit.instances}
        wires={circuit.wires}
        {selectedInstanceId}
        {selectedInstanceIds}
        pinValues={evalResult?.pinValues ?? {}}
        wireValues={evalResult?.wireValues ?? {}}
        {theme}
        {gridStyle}
        library={libraryMap}
        onSelectInstance={(id) => {
          if (id) {
            selectedInstanceIds = [id];
          }
        }}
        onSelectInstances={(ids) => {
          selectedInstanceIds = ids;
        }}
        onMoveInstance={handleMoveInstance}
        onMoveInstances={handleMoveInstances}
        onToggleSwitch={handleToggleSwitch}
        onButtonPress={handleButtonPress}
        onCreateWire={handleCreateWire}
        onDeleteSelected={handleDeleteSelected}
        onRotateSelected={handleRotateSelected}
        onDuplicateSelected={handleDuplicateSelected}
        onOpenComponent={handleOpenComponent}
        onUndo={handleUndo}
        onRedo={handleRedo}
        onDropPiece={handleAddPiece}
        onDeleteWire={handleDeleteWire}
        onDisconnectPinWires={handleDisconnectPinWires}
        onToggleInputType={handleToggleInputType}
        onToggleBitGroup={handleToggleBitGroup}
        onEditInstanceLabel={handleOpenEditLabel}
        onSetInstanceCarry={handleToggleInstanceCarry}
      />

      <!-- Quick Chips Bar (like Digital Logic Sim) -->
      <div class="quick-chips-bar" role="toolbar" aria-label="Componentes rápidos">
        <button
          type="button"
          class="quick-chip-btn quick-chip-create"
          onclick={() => (isCreateComponentOpen = true)}
          title="Empacotar seleção em novo componente (CREATE)"
        >
          ➕ CREATE
        </button>

        {#each STANDARD_USER_COMPONENTS as stdComp}
          {@const colors = getComponentChipColor(stdComp.name)}
          <button
            type="button"
            class="quick-chip-btn"
            style="--chip-bg: {colors.bg}; --chip-border: {colors.border};"
            draggable="true"
            ondragstart={(e) => {
              e.dataTransfer?.setData('application/x-circuit-piece', `comp:${stdComp.id}`);
              e.dataTransfer?.setData('text/plain', `comp:${stdComp.id}`);
            }}
            onclick={() => handleAddPiece(`comp:${stdComp.id}`)}
            title={stdComp.description || stdComp.name}
          >
            {stdComp.name}
          </button>
        {/each}
      </div>
    </div>
  </div>

  <LogicAnalyzer
    {t}
    instances={circuit.instances}
    pinValues={evalResult?.pinValues ?? {}}
    isOpen={isLogicAnalyzerOpen}
    onClose={() => (isLogicAnalyzerOpen = false)}
  />

  <StatusBar {t} {isStable} {hasShortCircuit} {transistorCount} {wireCount} />

  {#if toastMessage}
    <div class="toast-notification" role="status" aria-live="polite">
      <span>✓ {toastMessage}</span>
    </div>
  {/if}

  {#if isSettingsOpen}
    <SettingsModal
      {t}
      {theme}
      {gridStyle}
      onChangeTheme={(m) => (theme = m)}
      onChangeGrid={(g) => (gridStyle = g)}
      onClose={() => (isSettingsOpen = false)}
    />
  {/if}

  {#if isCreateComponentOpen}
    <CreateComponentModal
      {t}
      defaultName={circuit.name}
      onSaveComponent={handleSaveComponent}
      onClose={() => (isCreateComponentOpen = false)}
    />
  {/if}

  {#if isTruthTableOpen && truthTableData}
    <TruthTableModal
      {t}
      componentName={circuit.name}
      table={truthTableData}
      onClose={() => (isTruthTableOpen = false)}
    />
  {/if}

  {#if isTemplatesOpen}
    <TemplatesModal
      {t}
      {currentLocale}
      onSelectTemplate={handleSelectTemplate}
      onClose={() => (isTemplatesOpen = false)}
    />
  {/if}

  {#if isEditLabelOpen && editingInstanceId}
    <EditLabelModal
      {t}
      initialLabel={editingInstanceLabel}
      onSaveLabel={handleSaveInstanceLabel}
      onClose={() => {
        isEditLabelOpen = false;
        editingInstanceId = null;
      }}
    />
  {/if}
</div>

<style>
  :global(:root) {
    --bg-color: #0b0f19;
    --canvas-bg: #0b0f19;
    --card-bg: #131826;
    --card-hover: #1b2236;
    --border-color: #263049;
    --text-color: #dbe2f2;
    --text-muted: #7f8bab;
    --accent-color: #3b82f6;
    --accent-bg: rgba(59, 130, 246, 0.15);
    --success-color: #22e07a;
    --warning-color: #ffc61a;
    --danger-color: #ff4d6a;
    font-family:
      -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
  }

  [data-theme='light'] {
    --bg-color: #f8fafc;
    --canvas-bg: #f8fafc;
    --card-bg: #ffffff;
    --text-color: #0f172a;
    --text-muted: #64748b;
    --accent-color: #0284c7;
    --accent-bg: rgba(2, 132, 199, 0.1);
    --border-color: #e2e8f0;
  }

  [data-theme='blueprint'] {
    --bg-color: #0c2340;
    --canvas-bg: #0c2340;
    --card-bg: #103764;
    --text-color: #e0f2fe;
    --text-muted: #93c5fd;
    --accent-color: #38bdf8;
    --accent-bg: rgba(56, 189, 248, 0.2);
    --border-color: #184a7e;
  }

  :global(body) {
    margin: 0;
    padding: 0;
    background-color: var(--bg-color);
    color: var(--text-color);
    overflow: hidden;
    height: 100vh;
    width: 100vw;
  }

  .app-layout {
    display: flex;
    flex-direction: column;
    height: 100vh;
    width: 100vw;
    overflow: hidden;
  }

  .main-body {
    display: flex;
    flex: 1;
    position: relative;
    overflow: hidden;
  }

  .canvas-wrapper {
    display: flex;
    flex-direction: column;
    flex: 1;
    position: relative;
    overflow: hidden;
  }

  .quick-chips-bar {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    padding: 0.45rem 0.85rem;
    background: var(--card-bg, #131826);
    border-top: 1px solid var(--border-color, #263049);
    overflow-x: auto;
    user-select: none;
    z-index: 10;
  }

  .quick-chip-btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    padding: 0.35rem 0.75rem;
    background: var(--chip-bg, #131826);
    border: 1.5px solid var(--chip-border, #3b82f6);
    border-radius: 6px;
    color: var(--text-color, #dbe2f2);
    font-size: 0.78rem;
    font-weight: 700;
    letter-spacing: 0.04em;
    cursor: grab;
    white-space: nowrap;
    transition: all 0.15s ease;
  }

  .quick-chip-btn:active {
    cursor: grabbing;
  }

  .quick-chip-btn:hover {
    transform: translateY(-2px);
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.4);
    filter: brightness(1.15);
  }

  .quick-chip-create {
    background: var(--accent-color, #3b82f6);
    border-color: var(--border-color, #263049);
    color: #ffffff;
    cursor: pointer;
  }

  .quick-chip-create:hover {
    filter: brightness(1.15);
  }

  .toast-notification {
    position: fixed;
    top: 60px;
    right: 20px;
    background: #0284c7;
    color: #ffffff;
    font-size: 0.85rem;
    font-weight: 600;
    padding: 0.6rem 1.2rem;
    border-radius: 8px;
    box-shadow: 0 4px 14px rgba(0, 0, 0, 0.4);
    z-index: 9999;
    animation: fadeIn 0.2s ease-out;
  }

  @keyframes fadeIn {
    from {
      opacity: 0;
      transform: translateY(-8px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }
</style>
