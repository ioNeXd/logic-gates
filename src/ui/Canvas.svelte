<script lang="ts">
  import { onMount } from 'svelte';
  import type { CircuitInstance, InstanceType, LogicValue, UserComponent, Wire } from '../model';
  import type { Translations } from '../i18n';
  import {
    drawGrid,
    drawWires,
    drawInstance,
    drawBitGroups,
    drawMarquee,
    type CanvasThemeMode,
    type GridStyle,
    type RenderContext
  } from './canvas/renderer';
  import { getInstancePinOffsets, getPinCanvasPosition } from './canvas/pinPositions';
  import { findWireAt } from './canvas/routing';
  import { evaluateInstanceFastDoubleClick, type ClickRecord } from './canvas/interaction';
  import ContextMenu from './ContextMenu.svelte';

  interface Props {
    t: Translations;
    instances: CircuitInstance[];
    wires: Wire[];
    selectedInstanceId?: string;
    selectedInstanceIds?: string[];
    pinValues: Record<string, LogicValue>;
    wireValues: Record<string, LogicValue>;
    theme: CanvasThemeMode;
    gridStyle: GridStyle;
    library?: Map<string, UserComponent>;
    onSelectInstance: (id?: string) => void;
    onSelectInstances?: (ids: string[]) => void;
    onMoveInstance: (id: string, x: number, y: number) => void;
    onMoveInstances?: (moves: Array<{ id: string; x: number; y: number }>) => void;
    onToggleSwitch: (id: string) => void;
    onButtonPress: (id: string, isPressed: boolean) => void;
    onCreateWire: (
      from: { instanceId: string; pinId: string },
      to: { instanceId: string; pinId: string }
    ) => void;
    onDeleteSelected: () => void;
    onRotateSelected: () => void;
    onDuplicateSelected?: () => void;
    onOpenComponent?: (componentId: string) => void;
    onUndo: () => void;
    onRedo: () => void;
    onDropPiece?: (type: InstanceType, x: number, y: number) => void;
    onDeleteWire?: (wireId: string) => void;
    onDisconnectPinWires?: (instanceId: string, pinId: string) => void;
    onToggleInputType?: () => void;
    onToggleBitGroup?: () => void;
    onEditInstanceLabel?: (instanceId: string) => void;
    onSetInstanceCarry?: (instanceId: string) => void;
  }

  let {
    t,
    instances,
    wires,
    selectedInstanceId,
    selectedInstanceIds = [],
    pinValues,
    wireValues,
    theme,
    gridStyle,
    library,
    onSelectInstance,
    onSelectInstances,
    onMoveInstance,
    onMoveInstances,
    onToggleSwitch,
    onButtonPress,
    onCreateWire,
    onDeleteSelected,
    onRotateSelected,
    onDuplicateSelected,
    onOpenComponent,
    onUndo,
    onRedo,
    onDropPiece,
    onDeleteWire,
    onDisconnectPinWires,
    onToggleInputType,
    onToggleBitGroup,
    onEditInstanceLabel,
    onSetInstanceCarry
  }: Props = $props();

  let canvasEl = $state<HTMLCanvasElement | null>(null);
  let containerEl = $state<HTMLDivElement | null>(null);

  // Viewport state
  let panX = $state(150);
  let panY = $state(100);
  let zoom = $state(1);

  // Mouse interaction state
  let isSpacePressed = $state(false);
  let isShiftPressed = $state(false);
  let isMiddleMouseDown = $state(false);
  let isLeftMouseDown = $state(false);
  let isCanvasPanning = $state(false);
  let hasDraggedInstance = $state(false);

  // Wire interaction & selection state
  let selectedWireId = $state<string | null>(null);
  let hoveredWireId = $state<string | null>(null);

  // Marquee box selection state (Shift + Drag)
  let isMarqueeSelecting = $state(false);
  let marqueeStart = $state({ x: 0, y: 0 });
  let marqueeEnd = $state({ x: 0, y: 0 });

  // Context Menu state (Right click)
  let contextMenuState = $state<{ x: number; y: number } | null>(null);
  let contextMenuWireId = $state<string | null>(null);
  let contextMenuPinTarget = $state<{ instanceId: string; pinId: string } | null>(null);
  let contextMenuPinWires = $state<number>(0);

  let mouseDragStart = { x: 0, y: 0 };
  let initialPan = { x: 0, y: 0 };
  let initialInstancePos = { x: 0, y: 0 };
  let initialGroupPositions = new Map<string, { x: number; y: number }>();

  let activeDragInstanceId = $state<string | null>(null);
  let lastCompClick: ClickRecord | null = null;
  let connectingFrom = $state<{ instanceId: string; pinId: string } | null>(null);
  let currentWireEnd = $state<{ x: number; y: number }>({ x: 0, y: 0 });
  let hoveredPin = $state<{ instanceId: string; pinId: string } | undefined>(undefined);
  let hoveredInstance = $state<CircuitInstance | undefined>(undefined);

  const hasCompInstance = $derived(
    selectedInstanceIds.some((id) => instances.find((i) => i.id === id)?.type.startsWith('comp:'))
  );

  const hasSwitchOrClock = $derived(
    selectedInstanceIds.some((id) => {
      const type = instances.find((i) => i.id === id)?.type;
      return type === 'prim:switch' || type === 'prim:clock';
    })
  );

  const hasInputToggleOrButton = $derived(
    selectedInstanceIds.some((id) => {
      const type = instances.find((i) => i.id === id)?.type;
      return type === 'prim:switch' || type === 'prim:push_button';
    })
  );

  const canToggleBitGroup = $derived(
    selectedInstanceIds.length >= 2 &&
      selectedInstanceIds.every((id) => {
        const type = instances.find((i) => i.id === id)?.type;
        return (
          type === 'prim:switch' ||
          type === 'prim:push_button' ||
          type === 'prim:led' ||
          type === 'prim:probe'
        );
      })
  );

  const hasExistingBitGroup = $derived(
    selectedInstanceIds.some((id) => !!instances.find((i) => i.id === id)?.bitGroup)
  );

  const highlightedWireIds = $derived.by(() => {
    const startPins: Array<{ instanceId: string; pinId: string }> = [];
    if (hoveredPin) {
      startPins.push(hoveredPin);
    } else if (hoveredWireId) {
      const w = wires.find((wire) => wire.id === hoveredWireId);
      if (w) {
        startPins.push(w.from, w.to);
      }
    }
    if (startPins.length === 0) return undefined;

    const visitedPins = new Set<string>();
    const netWires = new Set<string>();
    const queue = [...startPins];

    for (const p of startPins) {
      visitedPins.add(`${p.instanceId}:${p.pinId}`);
    }

    while (queue.length > 0) {
      const cur = queue.pop()!;
      const curKey = `${cur.instanceId}:${cur.pinId}`;
      for (const w of wires) {
        const fromKey = `${w.from.instanceId}:${w.from.pinId}`;
        const toKey = `${w.to.instanceId}:${w.to.pinId}`;
        if (fromKey === curKey) {
          netWires.add(w.id);
          if (!visitedPins.has(toKey)) {
            visitedPins.add(toKey);
            queue.push(w.to);
          }
        } else if (toKey === curKey) {
          netWires.add(w.id);
          if (!visitedPins.has(fromKey)) {
            visitedPins.add(fromKey);
            queue.push(w.from);
          }
        }
      }
    }
    return netWires.size > 0 ? netWires : undefined;
  });

  export function resetZoom() {
    panX = 150;
    panY = 100;
    zoom = 1;
    requestRender();
  }

  export function getViewportCenter(): { x: number; y: number } {
    if (!canvasEl) return { x: 300, y: 200 };
    return canvasToWorld(canvasEl.width / 2, canvasEl.height / 2);
  }

  function canvasToWorld(cx: number, cy: number): { x: number; y: number } {
    return {
      x: (cx - panX) / zoom,
      y: (cy - panY) / zoom
    };
  }

  function findPinAt(
    wx: number,
    wy: number,
    tolerance = 14
  ): { instanceId: string; pinId: string } | undefined {
    for (const inst of instances) {
      const pinOffsets = getInstancePinOffsets(inst, library);
      for (const p of pinOffsets) {
        const pinPos = getPinCanvasPosition(inst, p.pinId, library);
        const distSq = (pinPos.x - wx) ** 2 + (pinPos.y - wy) ** 2;
        if (distSq <= tolerance ** 2) {
          return { instanceId: inst.id, pinId: p.pinId };
        }
      }
    }
    return undefined;
  }

  function findInstanceAt(wx: number, wy: number, radius = 30): CircuitInstance | undefined {
    for (let i = instances.length - 1; i >= 0; i--) {
      const inst = instances[i]!;
      if (inst.type === 'prim:seven_segment') {
        if (Math.abs(inst.x - wx) <= 32 && Math.abs(inst.y - wy) <= 48) {
          return inst;
        }
      }
      if (inst.type === 'prim:nmos' || inst.type === 'prim:pmos') {
        const rot = inst.rotation ?? 0;
        const isVerticalRot = rot === 90 || rot === 270;
        const halfW = isVerticalRot ? 24 : 28;
        const halfH = isVerticalRot ? 28 : 24;
        if (Math.abs(inst.x - wx) <= halfW && Math.abs(inst.y - wy) <= halfH) {
          return inst;
        }
      }
      const distSq = (inst.x - wx) ** 2 + (inst.y - wy) ** 2;
      if (distSq <= radius ** 2) {
        return inst;
      }
    }
    return undefined;
  }

  function render() {
    if (!canvasEl) return;
    const ctx = canvasEl.getContext('2d');
    if (!ctx) return;

    const width = canvasEl.width;
    const height = canvasEl.height;

    // Clear background
    ctx.clearRect(0, 0, width, height);

    const rc: RenderContext = {
      ctx,
      theme,
      gridStyle,
      panX,
      panY,
      zoom,
      width,
      height,
      selectedInstanceId,
      selectedInstanceIds,
      selectedWireId: selectedWireId ?? undefined,
      hoveredWireId: hoveredWireId ?? undefined,
      hoveredPin,
      connectingWire: connectingFrom
        ? { from: connectingFrom, currentPos: currentWireEnd }
        : undefined,
      marqueeSelection: isMarqueeSelecting ? { start: marqueeStart, end: marqueeEnd } : undefined,
      pinValues,
      wireValues,
      highlightedWireIds,
      labels: {
        nmosTypeBadge: t.nmosTypeBadge,
        pmosTypeBadge: t.pmosTypeBadge
      },
      library
    };

    drawGrid(rc);
    drawWires(rc, instances, wires);

    for (const inst of instances) {
      drawInstance(rc, inst);
    }

    drawBitGroups(rc, instances);

    if (rc.marqueeSelection) {
      drawMarquee(rc, rc.marqueeSelection);
    }
  }

  let renderPending = false;
  function requestRender() {
    if (!renderPending) {
      renderPending = true;
      requestAnimationFrame(() => {
        render();
        renderPending = false;
      });
    }
  }

  $effect(() => {
    // Re-render when reactive dependencies change
    t;
    instances;
    wires;
    selectedInstanceId;
    selectedInstanceIds;
    selectedWireId;
    hoveredWireId;
    pinValues;
    wireValues;
    theme;
    gridStyle;
    panX;
    panY;
    zoom;
    hoveredPin;
    connectingFrom;
    currentWireEnd;
    isMarqueeSelecting;
    marqueeStart;
    marqueeEnd;
    requestRender();
  });

  onMount(() => {
    function updateSize() {
      if (!canvasEl || !containerEl) return;
      canvasEl.width = containerEl.clientWidth;
      canvasEl.height = containerEl.clientHeight;
      requestRender();
    }

    const observer = new ResizeObserver(updateSize);
    if (containerEl) observer.observe(containerEl);
    updateSize();

    return () => observer.disconnect();
  });

  // Mouse Handlers
  function handleMouseDown(e: MouseEvent) {
    if (!canvasEl) return;
    const rect = canvasEl.getBoundingClientRect();
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;
    const world = canvasToWorld(mouseX, mouseY);

    contextMenuState = null;

    if (e.button === 1 || isSpacePressed) {
      e.preventDefault();
      // Pan viewport
      isMiddleMouseDown = true;
      mouseDragStart = { x: mouseX, y: mouseY };
      initialPan = { x: panX, y: panY };
      return;
    }

    if (e.button === 0) {
      isLeftMouseDown = true;
      mouseDragStart = { x: mouseX, y: mouseY };
      hasDraggedInstance = false;

      // 1. Shift + Left Click on empty canvas -> Marquee selection
      if (
        (e.shiftKey || isShiftPressed) &&
        !findInstanceAt(world.x, world.y) &&
        !findPinAt(world.x, world.y)
      ) {
        selectedWireId = null;
        isMarqueeSelecting = true;
        marqueeStart = { x: world.x, y: world.y };
        marqueeEnd = { x: world.x, y: world.y };
        return;
      }

      // 2. Check if clicking on a pin to start wiring
      const pin = findPinAt(world.x, world.y);
      if (pin) {
        selectedWireId = null;
        connectingFrom = pin;
        currentWireEnd = { x: world.x, y: world.y };
        return;
      }

      // 3. Check if clicking on an instance
      const clickedInst = findInstanceAt(world.x, world.y);
      if (clickedInst) {
        selectedWireId = null;

        // If clicking on an already selected item (whether Shift is held or not), initiate group drag!
        if (selectedInstanceIds.includes(clickedInst.id)) {
          activeDragInstanceId = clickedInst.id;
          initialInstancePos = { x: clickedInst.x, y: clickedInst.y };
          initialGroupPositions.clear();
          for (const id of selectedInstanceIds) {
            const it = instances.find((i) => i.id === id);
            if (it) initialGroupPositions.set(id, { x: it.x, y: it.y });
          }
          if (clickedInst.type === 'prim:push_button') {
            onButtonPress(clickedInst.id, true);
          }
          return;
        }

        // If Shift is pressed and clicked an unselected instance, add it to selection
        if (e.shiftKey || isShiftPressed) {
          const nextArr = [...selectedInstanceIds, clickedInst.id];
          onSelectInstances?.(nextArr);
          if (nextArr.length === 1) onSelectInstance(nextArr[0]);

          activeDragInstanceId = clickedInst.id;
          initialInstancePos = { x: clickedInst.x, y: clickedInst.y };
          initialGroupPositions.clear();
          for (const id of nextArr) {
            const it = instances.find((i) => i.id === id);
            if (it) initialGroupPositions.set(id, { x: it.x, y: it.y });
          }
          return;
        }

        // Regular click on an unselected item: select only this one and start dragging
        onSelectInstances?.([clickedInst.id]);
        onSelectInstance(clickedInst.id);

        activeDragInstanceId = clickedInst.id;
        initialInstancePos = { x: clickedInst.x, y: clickedInst.y };
        initialGroupPositions.clear();
        initialGroupPositions.set(clickedInst.id, { x: clickedInst.x, y: clickedInst.y });

        if (clickedInst.type === 'prim:push_button') {
          onButtonPress(clickedInst.id, true);
        }
        return;
      }

      // 4. Check if clicking on a wire
      const clickedWire = findWireAt(world.x, world.y, wires, instances, library);
      if (clickedWire) {
        selectedWireId = clickedWire.id;
        onSelectInstances?.([]);
        onSelectInstance(undefined);
        requestRender();
        return;
      }

      // 5. Clicked on empty canvas without Shift -> Deselect everything and Pan!
      selectedWireId = null;
      onSelectInstances?.([]);
      onSelectInstance(undefined);
      isCanvasPanning = true;
      initialPan = { x: panX, y: panY };
    }
  }

  function handleMouseMove(e: MouseEvent) {
    if (!canvasEl) return;
    const rect = canvasEl.getBoundingClientRect();
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;
    const world = canvasToWorld(mouseX, mouseY);

    // Update hovered elements
    const prevPin = hoveredPin;
    hoveredPin = findPinAt(world.x, world.y);
    hoveredInstance = findInstanceAt(world.x, world.y);

    if (prevPin?.instanceId !== hoveredPin?.instanceId || prevPin?.pinId !== hoveredPin?.pinId) {
      requestRender();
    }

    if (
      !isCanvasPanning &&
      !activeDragInstanceId &&
      !isMarqueeSelecting &&
      !connectingFrom &&
      !hoveredPin &&
      !hoveredInstance
    ) {
      const wireUnderMouse = findWireAt(world.x, world.y, wires, instances, library);
      const nextHoveredWireId = wireUnderMouse ? wireUnderMouse.id : null;
      if (nextHoveredWireId !== hoveredWireId) {
        hoveredWireId = nextHoveredWireId;
        requestRender();
      }
    } else if (hoveredWireId !== null) {
      hoveredWireId = null;
      requestRender();
    }

    // Marquee box selection drag
    if (isMarqueeSelecting) {
      marqueeEnd = { x: world.x, y: world.y };
      const minX = Math.min(marqueeStart.x, marqueeEnd.x);
      const maxX = Math.max(marqueeStart.x, marqueeEnd.x);
      const minY = Math.min(marqueeStart.y, marqueeEnd.y);
      const maxY = Math.max(marqueeStart.y, marqueeEnd.y);

      const insideIds = instances
        .filter(
          (inst) =>
            inst.x + 40 >= minX && inst.x - 40 <= maxX && inst.y + 35 >= minY && inst.y - 35 <= maxY
        )
        .map((inst) => inst.id);

      onSelectInstances?.(insideIds);
      if (insideIds.length === 1) {
        onSelectInstance(insideIds[0]);
      }
      requestRender();
      return;
    }

    // Pan viewport (middle mouse, space+left, or left drag on empty canvas)
    if (isMiddleMouseDown || (isLeftMouseDown && (isSpacePressed || isCanvasPanning))) {
      panX = initialPan.x + (mouseX - mouseDragStart.x);
      panY = initialPan.y + (mouseY - mouseDragStart.y);
      requestRender();
      return;
    }

    if (connectingFrom) {
      currentWireEnd = { x: world.x, y: world.y };
      requestRender();
      return;
    }

    if (activeDragInstanceId && isLeftMouseDown) {
      const mouseDist = Math.hypot(mouseX - mouseDragStart.x, mouseY - mouseDragStart.y);
      if (mouseDist > 3) {
        hasDraggedInstance = true;
      }
      const dx = (mouseX - mouseDragStart.x) / zoom;
      const dy = (mouseY - mouseDragStart.y) / zoom;
      const snappedDx = Math.round(dx / 20) * 20;
      const snappedDy = Math.round(dy / 20) * 20;

      if (initialGroupPositions.size > 1 && onMoveInstances) {
        const moves: Array<{ id: string; x: number; y: number }> = [];
        for (const [id, initPos] of initialGroupPositions.entries()) {
          moves.push({ id, x: initPos.x + snappedDx, y: initPos.y + snappedDy });
        }
        onMoveInstances(moves);
      } else {
        const rawX = initialInstancePos.x + dx;
        const rawY = initialInstancePos.y + dy;
        const snappedX = Math.round(rawX / 20) * 20;
        const snappedY = Math.round(rawY / 20) * 20;
        onMoveInstance(activeDragInstanceId, snappedX, snappedY);
      }
    }
  }

  function handleMouseUp(e: MouseEvent) {
    if (isMarqueeSelecting) {
      isMarqueeSelecting = false;
      const minX = Math.min(marqueeStart.x, marqueeEnd.x);
      const maxX = Math.max(marqueeStart.x, marqueeEnd.x);
      const minY = Math.min(marqueeStart.y, marqueeEnd.y);
      const maxY = Math.max(marqueeStart.y, marqueeEnd.y);

      if (Math.hypot(maxX - minX, maxY - minY) > 4) {
        const insideIds = instances
          .filter(
            (inst) =>
              inst.x + 40 >= minX &&
              inst.x - 40 <= maxX &&
              inst.y + 35 >= minY &&
              inst.y - 35 <= maxY
          )
          .map((inst) => inst.id);

        onSelectInstances?.(insideIds);
        if (insideIds.length === 1) {
          onSelectInstance(insideIds[0]);
        }
      }
      requestRender();
    }

    if (connectingFrom && canvasEl) {
      const rect = canvasEl.getBoundingClientRect();
      const world = canvasToWorld(e.clientX - rect.left, e.clientY - rect.top);
      const targetPin = findPinAt(world.x, world.y);

      // Validate connection: cannot connect pin to itself
      if (
        targetPin &&
        (targetPin.instanceId !== connectingFrom.instanceId ||
          targetPin.pinId !== connectingFrom.pinId)
      ) {
        onCreateWire(connectingFrom, targetPin);
      }
    }

    if (activeDragInstanceId && isLeftMouseDown) {
      const inst = instances.find((i) => i.id === activeDragInstanceId);
      if (inst) {
        // If user clicked without moving, trigger the interactive toggle or fast double-click inspect!
        if (!hasDraggedInstance) {
          if (inst.type === 'prim:switch' || inst.type === 'prim:clock') {
            onToggleSwitch(inst.id);
          }
          const dbl = evaluateInstanceFastDoubleClick(
            inst,
            lastCompClick,
            performance.now(),
            e.clientX,
            e.clientY,
            false,
            library
          );
          lastCompClick = dbl.nextClick;
          if (dbl.openComponentId) {
            onOpenComponent?.(dbl.openComponentId);
          }
        } else {
          lastCompClick = null;
        }
        if (inst.type === 'prim:push_button') {
          onButtonPress(inst.id, false);
        }
      }
    } else {
      lastCompClick = null;
    }

    connectingFrom = null;
    activeDragInstanceId = null;
    isCanvasPanning = false;
    isLeftMouseDown = false;
    isMiddleMouseDown = false;
    hasDraggedInstance = false;
    requestRender();
  }

  function handleMouseLeave() {
    if (activeDragInstanceId && isLeftMouseDown) {
      const inst = instances.find((i) => i.id === activeDragInstanceId);
      if (inst?.type === 'prim:push_button') {
        onButtonPress(inst.id, false);
      }
    }
    connectingFrom = null;
    activeDragInstanceId = null;
    isCanvasPanning = false;
    isLeftMouseDown = false;
    isMiddleMouseDown = false;
    hasDraggedInstance = false;
    isMarqueeSelecting = false;
    hoveredPin = undefined;
    hoveredInstance = undefined;
    hoveredWireId = null;
    requestRender();
  }

  function handleContextMenu(e: MouseEvent) {
    e.preventDefault();
    if (!canvasEl) return;
    const rect = canvasEl.getBoundingClientRect();
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;
    const world = canvasToWorld(mouseX, mouseY);

    contextMenuWireId = null;
    contextMenuPinTarget = null;
    contextMenuPinWires = 0;

    // 1. Check if right-clicking on a pin
    const clickedPin = findPinAt(world.x, world.y);
    if (clickedPin) {
      const pinWires = wires.filter(
        (w) =>
          (w.from.instanceId === clickedPin.instanceId && w.from.pinId === clickedPin.pinId) ||
          (w.to.instanceId === clickedPin.instanceId && w.to.pinId === clickedPin.pinId)
      );
      if (pinWires.length > 0) {
        contextMenuPinTarget = clickedPin;
        contextMenuPinWires = pinWires.length;
        contextMenuState = { x: e.clientX, y: e.clientY };
        return;
      }
    }

    // 2. Check if right-clicking on an instance
    const clickedInst = findInstanceAt(world.x, world.y);
    if (clickedInst) {
      selectedWireId = null;
      if (!selectedInstanceIds.includes(clickedInst.id)) {
        onSelectInstances?.([clickedInst.id]);
        onSelectInstance(clickedInst.id);
      }
      contextMenuState = { x: e.clientX, y: e.clientY };
      return;
    }

    // 3. Check if right-clicking on a wire
    const clickedWire = findWireAt(world.x, world.y, wires, instances, library);
    if (clickedWire) {
      selectedWireId = clickedWire.id;
      contextMenuWireId = clickedWire.id;
      onSelectInstances?.([]);
      onSelectInstance(undefined);
      requestRender();
      contextMenuState = { x: e.clientX, y: e.clientY };
      return;
    }

    // 4. Right clicked on empty canvas
    contextMenuState = { x: e.clientX, y: e.clientY };
  }

  function handleContextToggleState() {
    for (const id of selectedInstanceIds) {
      const inst = instances.find((i) => i.id === id);
      if (inst && (inst.type === 'prim:switch' || inst.type === 'prim:clock')) {
        onToggleSwitch(inst.id);
      }
    }
  }

  function handleContextOpenComponent() {
    for (const id of selectedInstanceIds) {
      const inst = instances.find((i) => i.id === id);
      if (inst && inst.type.startsWith('comp:')) {
        const compId = inst.type.replace('comp:', '');
        onOpenComponent?.(compId);
        break;
      }
    }
  }

  function handleSelectAll() {
    const allIds = instances.map((i) => i.id);
    onSelectInstances?.(allIds);
    onSelectInstance(allIds.length === 1 ? allIds[0] : undefined);
  }

  function handleWheel(e: WheelEvent) {
    e.preventDefault();
    if (!canvasEl) return;
    const rect = canvasEl.getBoundingClientRect();
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;

    const zoomFactor = e.deltaY < 0 ? 1.1 : 0.9;
    const newZoom = Math.min(Math.max(zoom * zoomFactor, 0.3), 2.5);

    // Zoom centered on cursor
    panX = mouseX - (mouseX - panX) * (newZoom / zoom);
    panY = mouseY - (mouseY - panY) * (newZoom / zoom);
    zoom = newZoom;
    requestRender();
  }

  // Keyboard Handlers
  function handleKeyDown(e: KeyboardEvent) {
    if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;

    if (e.code === 'Space') {
      isSpacePressed = true;
    } else if (e.key === 'Shift') {
      isShiftPressed = true;
    } else if (e.key === 'Escape') {
      if (contextMenuState) {
        contextMenuState = null;
      } else if (selectedWireId) {
        selectedWireId = null;
        requestRender();
      } else {
        onSelectInstances?.([]);
        onSelectInstance(undefined);
      }
    } else if (e.key === 'Delete' || e.key === 'Backspace') {
      if (selectedWireId && onDeleteWire) {
        onDeleteWire(selectedWireId);
        selectedWireId = null;
        requestRender();
      } else {
        onDeleteSelected();
      }
    } else if (e.key === 'r' || e.key === 'R') {
      onRotateSelected();
    } else if ((e.ctrlKey || e.metaKey) && (e.key === 'a' || e.key === 'A')) {
      e.preventDefault();
      handleSelectAll();
    } else if ((e.ctrlKey || e.metaKey) && (e.key === 'd' || e.key === 'D')) {
      e.preventDefault();
      onDuplicateSelected?.();
    } else if ((e.ctrlKey || e.metaKey) && (e.key === 'z' || e.key === 'Z')) {
      if (e.shiftKey) {
        onRedo();
      } else {
        onUndo();
      }
    } else if ((e.ctrlKey || e.metaKey) && (e.key === 'y' || e.key === 'Y')) {
      onRedo();
    }
  }

  function handleKeyUp(e: KeyboardEvent) {
    if (e.code === 'Space') {
      isSpacePressed = false;
    } else if (e.key === 'Shift') {
      isShiftPressed = false;
    }
  }
</script>

<svelte:window onkeydown={handleKeyDown} onkeyup={handleKeyUp} />

<div
  class="canvas-container"
  bind:this={containerEl}
  class:panning={isSpacePressed || isMiddleMouseDown || isCanvasPanning}
  class:dragging-piece={!!activeDragInstanceId && isLeftMouseDown}
  class:hover-piece={!isCanvasPanning && !activeDragInstanceId && !!hoveredInstance && !hoveredPin}
  class:hover-pin={!!hoveredPin}
  class:hover-wire={!isCanvasPanning &&
    !activeDragInstanceId &&
    !hoveredInstance &&
    !hoveredPin &&
    !!hoveredWireId}
  class:crosshair={!!connectingFrom || isMarqueeSelecting}
  oncontextmenu={handleContextMenu}
  ondragover={(e) => {
    e.preventDefault();
    if (e.dataTransfer) e.dataTransfer.dropEffect = 'copy';
  }}
  ondrop={(e) => {
    e.preventDefault();
    if (!canvasEl) return;
    const type = (e.dataTransfer?.getData('application/x-circuit-piece') ||
      e.dataTransfer?.getData('text/plain')) as InstanceType | undefined;
    if (type) {
      const rect = canvasEl.getBoundingClientRect();
      const mouseX = e.clientX - rect.left;
      const mouseY = e.clientY - rect.top;
      const world = canvasToWorld(mouseX, mouseY);
      const snappedX = Math.round(world.x / 20) * 20;
      const snappedY = Math.round(world.y / 20) * 20;
      onDropPiece?.(type, snappedX, snappedY);
    }
  }}
  role="region"
  aria-label="Circuits Canvas"
>
  <canvas
    bind:this={canvasEl}
    onmousedown={handleMouseDown}
    onmousemove={handleMouseMove}
    onmouseup={handleMouseUp}
    onmouseleave={handleMouseLeave}
    onwheel={handleWheel}
  ></canvas>

  {#if contextMenuState}
    <ContextMenu
      {t}
      x={contextMenuState.x}
      y={contextMenuState.y}
      selectedCount={selectedInstanceIds.length}
      wireSelected={!!contextMenuWireId || !!selectedWireId}
      pinWiresCount={contextMenuPinWires}
      {hasCompInstance}
      {hasSwitchOrClock}
      {hasInputToggleOrButton}
      {canToggleBitGroup}
      {hasExistingBitGroup}
      onRotate={onRotateSelected}
      onDuplicate={() => onDuplicateSelected?.()}
      onDelete={onDeleteSelected}
      onDisconnectWire={() => {
        const idToDelete = contextMenuWireId || selectedWireId;
        if (idToDelete && onDeleteWire) {
          onDeleteWire(idToDelete);
          selectedWireId = null;
          contextMenuWireId = null;
          requestRender();
        }
      }}
      onDisconnectPinWires={() => {
        if (contextMenuPinTarget && onDisconnectPinWires) {
          onDisconnectPinWires(contextMenuPinTarget.instanceId, contextMenuPinTarget.pinId);
          contextMenuPinTarget = null;
          contextMenuPinWires = 0;
          requestRender();
        }
      }}
      onOpenComponent={handleContextOpenComponent}
      onToggleState={handleContextToggleState}
      onEditLabel={selectedInstanceId && onEditInstanceLabel
        ? () => onEditInstanceLabel(selectedInstanceId!)
        : undefined}
      onSetCarry={selectedInstanceId && onSetInstanceCarry
        ? () => onSetInstanceCarry(selectedInstanceId!)
        : undefined}
      {onToggleInputType}
      {onToggleBitGroup}
      {onUndo}
      {onRedo}
      onResetZoom={resetZoom}
      onSelectAll={handleSelectAll}
      onClose={() => (contextMenuState = null)}
    />
  {/if}
</div>

<style>
  .canvas-container {
    flex: 1;
    position: relative;
    overflow: hidden;
    background-color: var(--canvas-bg, #0b0f19);
    cursor: grab;
  }

  .canvas-container.panning,
  .canvas-container.dragging-piece {
    cursor: grabbing;
  }

  .canvas-container.hover-piece {
    cursor: move;
  }

  .canvas-container.hover-wire {
    cursor: pointer;
  }

  .canvas-container.hover-pin,
  .canvas-container.crosshair {
    cursor: crosshair;
  }

  canvas {
    display: block;
    width: 100%;
    height: 100%;
  }
</style>
