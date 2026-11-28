import type { CircuitInstance, LogicValue, UserComponent, Wire } from '../../model';
import {
  getInstancePinOffsets,
  getPinCanvasPosition,
  getComponentPinOffsets
} from './pinPositions';
import { calculateOrthogonalRoute } from './routing';

export type CanvasThemeMode = 'dark' | 'light' | 'blueprint';
export type GridStyle = 'dots' | 'grid' | 'none';

export interface ThemeColors {
  background: string;
  grid: string;
  componentBg: string;
  componentBorder: string;
  componentSelected: string;
  text: string;
  textMuted: string;
  wire0: string;
  wire1: string;
  wireZ: string;
  wireX: string;
  pinIdle: string;
  pinHover: string;
}

export const THEME_PALETTES: Record<CanvasThemeMode, ThemeColors> = {
  dark: {
    background: '#0b0f19',
    grid: '#1b2236',
    componentBg: '#131826',
    componentBorder: '#263049',
    componentSelected: '#3b82f6',
    text: '#dbe2f2',
    textMuted: '#7f8bab',
    wire0: '#475569',
    wire1: '#22e07a',
    wireZ: '#7f8bab',
    wireX: '#ff4d6a',
    pinIdle: '#7f8bab',
    pinHover: '#3b82f6'
  },
  light: {
    background: '#f8fafc',
    grid: '#e2e8f0',
    componentBg: '#ffffff',
    componentBorder: '#94a3b8',
    componentSelected: '#0284c7',
    text: '#0f172a',
    textMuted: '#64748b',
    wire0: '#64748b',
    wire1: '#16a34a',
    wireZ: '#94a3b8',
    wireX: '#dc2626',
    pinIdle: '#64748b',
    pinHover: '#0284c7'
  },
  blueprint: {
    background: '#0c2340',
    grid: '#184a7e',
    componentBg: '#103764',
    componentBorder: '#38bdf8',
    componentSelected: '#7dd3fc',
    text: '#e0f2fe',
    textMuted: '#93c5fd',
    wire0: '#3b82f6',
    wire1: '#38bdf8',
    wireZ: '#60a5fa',
    wireX: '#f87171',
    pinIdle: '#93c5fd',
    pinHover: '#ffffff'
  }
};

export interface RenderContext {
  ctx: CanvasRenderingContext2D;
  theme: CanvasThemeMode;
  gridStyle: GridStyle;
  panX: number;
  panY: number;
  zoom: number;
  width: number;
  height: number;
  selectedInstanceId?: string;
  selectedInstanceIds?: string[];
  selectedWireId?: string;
  hoveredWireId?: string;
  hoveredPin?: { instanceId: string; pinId: string };
  connectingWire?: {
    from: { instanceId: string; pinId: string };
    currentPos: { x: number; y: number };
  };
  marqueeSelection?: {
    start: { x: number; y: number };
    end: { x: number; y: number };
  };
  pinValues: Record<string, LogicValue>;
  wireValues: Record<string, LogicValue>;
  highlightedWireIds?: Set<string>;
  labels?: {
    nmosTypeBadge?: string;
    pmosTypeBadge?: string;
  };
  library?: Map<string, UserComponent>;
}

export function drawGrid(rc: RenderContext): void {
  const { ctx, theme, gridStyle, panX, panY, zoom, width, height } = rc;
  if (gridStyle === 'none') return;

  const colors = THEME_PALETTES[theme];
  const gridSize = 20 * zoom;
  const startX = panX % gridSize;
  const startY = panY % gridSize;

  ctx.save();
  ctx.strokeStyle = colors.grid;
  ctx.fillStyle = colors.grid;

  if (gridStyle === 'grid') {
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let x = startX; x < width; x += gridSize) {
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
    }
    for (let y = startY; y < height; y += gridSize) {
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
    }
    ctx.stroke();
  } else if (gridStyle === 'dots') {
    const radius = Math.max(1, 1.2 * zoom);
    for (let x = startX; x < width; x += gridSize) {
      for (let y = startY; y < height; y += gridSize) {
        ctx.beginPath();
        ctx.arc(x, y, radius, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
  ctx.restore();
}

function getWireColor(val: LogicValue | undefined, theme: CanvasThemeMode): string {
  const colors = THEME_PALETTES[theme];
  switch (val) {
    case '1':
      return colors.wire1;
    case '0':
      return colors.wire0;
    case 'X':
      return colors.wireX;
    case 'Z':
    default:
      return colors.wireZ;
  }
}

export function getComponentChipColor(name: string): { bg: string; border: string; text: string } {
  const norm = name.toUpperCase().trim();
  if (norm === 'NOT' || norm.includes('NOT') || norm.includes('INVERSOR')) {
    return { bg: '#881337', border: '#ff4d6a', text: '#ffffff' }; // Deep Rose + Danger
  }
  if (norm === 'AND' || (norm.includes('AND') && !norm.includes('NAND'))) {
    return { bg: '#1e3a8a', border: '#3b82f6', text: '#ffffff' }; // Blue + Accent
  }
  if (norm === 'NAND' || norm.includes('NAND')) {
    return { bg: '#312e81', border: '#818cf8', text: '#ffffff' }; // Indigo
  }
  if (norm === 'OR' || (norm.includes('OR') && !norm.includes('NOR') && !norm.includes('XOR'))) {
    return { bg: '#78350f', border: '#ffc61a', text: '#ffffff' }; // Warm Amber + Warning
  }
  if (norm === 'NOR' || norm.includes('NOR')) {
    return { bg: '#7c2d12', border: '#ea580c', text: '#ffffff' }; // Rust
  }
  if (norm === 'XOR' || norm.includes('XOR')) {
    return { bg: '#831843', border: '#ec4899', text: '#ffffff' }; // Pink/Magenta
  }
  if (norm.includes('ADDER') || norm.includes('SOMADOR')) {
    return { bg: '#14532d', border: '#22e07a', text: '#ffffff' }; // Emerald + Success
  }
  // Default chip
  return { bg: '#131826', border: '#263049', text: '#dbe2f2' };
}

/**
 * Checks whether a signal label or ID indicates a Carry, Return, Borrow, Resto, or Overflow signal.
 */
export function isCarryOrReturnSignal(labelOrId?: string): boolean {
  if (!labelOrId) return false;
  const s = labelOrId.trim().toLowerCase();
  return (
    s.includes('carry') ||
    s.includes('retorno') ||
    s.includes('resto') ||
    s.includes('overflow') ||
    s.includes('borrow') ||
    s.includes('vem-um') ||
    s.includes('vai-um') ||
    s === 'cin' ||
    s === 'cout' ||
    s === 'c_in' ||
    s === 'c_out' ||
    s === 'ci' ||
    s === 'co' ||
    s.startsWith('cin_') ||
    s.startsWith('cout_') ||
    (/^c\d*$/i.test(s) && (s.startsWith('cin') || s.startsWith('cout')))
  );
}

/**
 * Draws an interactive label / pill badge for inputs, outputs, and status signals.
 * Highlights Carry / Retorno signals in distinct glowing amber.
 */
export function drawInstanceLabelBadge(
  ctx: CanvasRenderingContext2D,
  label: string,
  x: number,
  y: number,
  zoom: number,
  theme: CanvasThemeMode,
  align: CanvasTextAlign = 'center'
): void {
  ctx.save();
  const isCarry = isCarryOrReturnSignal(label);
  const displayText = isCarry ? (label.includes('⚡') ? label : `⚡ ${label}`) : label;

  ctx.font = `bold ${9 * zoom}px system-ui, -apple-system, sans-serif`;
  const textMetrics = ctx.measureText(displayText);
  const textWidth = textMetrics.width;
  const padX = 5 * zoom;
  const badgeWidth = textWidth + padX * 2;
  const badgeHeight = 15 * zoom;

  let badgeLeft = x - badgeWidth / 2;
  if (align === 'left') {
    badgeLeft = x;
  } else if (align === 'right') {
    badgeLeft = x - badgeWidth;
  }
  const badgeTop = y - badgeHeight / 2;

  ctx.beginPath();
  ctx.roundRect(badgeLeft, badgeTop, badgeWidth, badgeHeight, 4 * zoom);

  if (isCarry) {
    ctx.fillStyle = theme === 'dark' ? 'rgba(255, 198, 26, 0.22)' : 'rgba(255, 198, 26, 0.3)';
    ctx.strokeStyle = '#ffc61a';
    ctx.lineWidth = 1.5 * zoom;
    if (theme === 'dark') {
      ctx.shadowColor = '#ffc61a';
      ctx.shadowBlur = 8 * zoom;
    }
  } else {
    ctx.fillStyle = theme === 'dark' ? 'rgba(19, 24, 38, 0.88)' : 'rgba(255, 255, 255, 0.9)';
    ctx.strokeStyle = theme === 'dark' ? '#3b82f6' : '#94a3b8';
    ctx.lineWidth = 1 * zoom;
  }

  ctx.fill();
  ctx.stroke();

  // Reset shadow for crisp text
  ctx.shadowBlur = 0;
  ctx.fillStyle = isCarry ? '#ffc61a' : theme === 'dark' ? '#dbe2f2' : '#0f172a';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(displayText, badgeLeft + badgeWidth / 2, y);

  ctx.restore();
}

/**
 * Draws grouping brackets and real-time decoded decimal values for bit groups (e.g. 4-bit numbers: 3, 4, -1).
 */
export function drawBitGroups(rc: RenderContext, instances: CircuitInstance[]): void {
  const { ctx, panX, panY, zoom, pinValues } = rc;

  // 1. Group instances by bitGroup or label prefix
  const groupsMap = new Map<
    string,
    { name: string; isInput: boolean; items: Array<{ inst: CircuitInstance; bitIdx: number }> }
  >();

  for (const inst of instances) {
    const isSwitch = inst.type === 'prim:switch' || inst.type === 'prim:push_button';
    const isLed = inst.type === 'prim:led' || inst.type === 'prim:probe';
    if (!isSwitch && !isLed) continue;

    // Exclude carry / return / resto / overflow signals from numeric group grouping
    if (isCarryOrReturnSignal(inst.label) || isCarryOrReturnSignal(inst.id)) {
      continue;
    }

    let groupKey: string | undefined = inst.bitGroup;
    let bitIdx = 0;

    if (!groupKey && inst.label) {
      const match = inst.label.match(/^([A-Za-z_]+)(\d+)$/);
      if (match) {
        groupKey = match[1];
        bitIdx = parseInt(match[2]!, 10);
      }
    } else if (inst.bitGroup && inst.label) {
      const match = inst.label.match(/\d+$/);
      if (match) bitIdx = parseInt(match[0], 10);
    }

    if (!groupKey) continue;

    let entry = groupsMap.get(groupKey);
    if (!entry) {
      entry = { name: groupKey, isInput: isSwitch, items: [] };
      groupsMap.set(groupKey, entry);
    }
    entry.items.push({ inst, bitIdx });
  }

  // 2. Render each group with >= 2 bits
  for (const group of groupsMap.values()) {
    if (group.items.length < 2) continue;

    // Sort bits: LSB (0) first
    group.items.sort((a, b) => a.bitIdx - b.bitIdx);

    const count = group.items.length;
    const isInput = group.isInput;
    const colX = group.items[0]!.inst.x;
    const minY = Math.min(...group.items.map((it) => it.inst.y));
    const maxY = Math.max(...group.items.map((it) => it.inst.y));
    const midY = (minY + maxY) / 2;

    // Calculate integer value
    let uintVal = 0;
    for (let i = 0; i < count; i++) {
      const it = group.items[i]!;
      const isHigh = isInput ? it.inst.state?.value === '1' : pinValues[`${it.inst.id}:in`] === '1';
      if (isHigh) {
        uintVal |= 1 << i;
      }
    }

    // Determine signed 2's complement if negative (for subtractors/ALU)
    let displayVal = `${uintVal}`;
    let isNegative = false;
    if (!isInput && uintVal >= 1 << (count - 1)) {
      const signedVal = uintVal - (1 << count);
      displayVal = `${signedVal}`;
      isNegative = true;
    }

    ctx.save();
    const bracketDistance = 36;
    const bx = panX + (isInput ? colX - bracketDistance : colX + bracketDistance) * zoom;
    const topY = panY + (minY - 10) * zoom;
    const botY = panY + (maxY + 10) * zoom;
    const centerY = panY + midY * zoom;
    const cuspDx = (isInput ? -8 : 8) * zoom;

    // Draw clean curly bracket
    ctx.strokeStyle = '#7f8bab';
    ctx.lineWidth = 2 * zoom;
    ctx.beginPath();

    if (isInput) {
      // Left bracket '{'
      ctx.moveTo(bx + 6 * zoom, topY);
      ctx.quadraticCurveTo(bx, topY, bx, topY + 10 * zoom);
      ctx.lineTo(bx, centerY - 6 * zoom);
      ctx.quadraticCurveTo(bx, centerY, bx + cuspDx, centerY);
      ctx.quadraticCurveTo(bx, centerY, bx, centerY + 6 * zoom);
      ctx.lineTo(bx, botY - 10 * zoom);
      ctx.quadraticCurveTo(bx, botY, bx + 6 * zoom, botY);
    } else {
      // Right bracket '}'
      ctx.moveTo(bx - 6 * zoom, topY);
      ctx.quadraticCurveTo(bx, topY, bx, topY + 10 * zoom);
      ctx.lineTo(bx, centerY - 6 * zoom);
      ctx.quadraticCurveTo(bx, centerY, bx + cuspDx, centerY);
      ctx.quadraticCurveTo(bx, centerY, bx, centerY + 6 * zoom);
      ctx.lineTo(bx, botY - 10 * zoom);
      ctx.quadraticCurveTo(bx, botY, bx - 6 * zoom, botY);
    }
    ctx.stroke();

    // Draw numeric decimal text label
    const textX = bx + cuspDx + (isInput ? -8 : 8) * zoom;
    ctx.fillStyle = isNegative ? '#ff4d6a' : '#dbe2f2';
    ctx.font = `bold ${15 * zoom}px system-ui, -apple-system, sans-serif`;
    ctx.textAlign = isInput ? 'right' : 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(displayVal, textX, centerY);

    ctx.restore();
  }
}

export function drawWires(rc: RenderContext, instances: CircuitInstance[], wires: Wire[]): void {
  const { ctx, theme, panX, panY, zoom, wireValues } = rc;
  const colors = THEME_PALETTES[theme];
  const instMap = new Map<string, CircuitInstance>(instances.map((i) => [i.id, i]));

  for (const wire of wires) {
    const fromInst = instMap.get(wire.from.instanceId);
    const toInst = instMap.get(wire.to.instanceId);
    if (!fromInst || !toInst) continue;

    const startPos = getPinCanvasPosition(fromInst, wire.from.pinId, rc.library);
    const endPos = getPinCanvasPosition(toInst, wire.to.pinId, rc.library);
    const route = calculateOrthogonalRoute(startPos, endPos, 20);

    const wireVal = wireValues[wire.id] ?? 'Z';
    const color = getWireColor(wireVal, theme);
    const isBus = (wire.bitWidth ?? 1) > 1;
    const isSelected = rc.selectedWireId === wire.id;
    const isHovered = rc.hoveredWireId === wire.id;
    const isNetHighlighted = rc.highlightedWireIds?.has(wire.id) ?? false;

    if (isSelected || isHovered || isNetHighlighted) {
      ctx.save();
      ctx.strokeStyle = isSelected
        ? colors.componentSelected
        : isNetHighlighted
          ? '#38bdf8'
          : colors.pinHover;
      ctx.lineWidth = (isBus ? 7.5 : 5.5) * zoom;
      ctx.shadowColor = isSelected
        ? colors.componentSelected
        : isNetHighlighted
          ? '#38bdf8'
          : colors.pinHover;
      ctx.shadowBlur = (isNetHighlighted ? 12 : 10) * zoom;
      ctx.beginPath();
      const p0 = route[0]!;
      ctx.moveTo(panX + p0.x * zoom, panY + p0.y * zoom);
      for (let k = 1; k < route.length; k++) {
        const p = route[k]!;
        ctx.lineTo(panX + p.x * zoom, panY + p.y * zoom);
      }
      ctx.stroke();
      ctx.restore();
    }

    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = isBus ? 4.5 * zoom : wireVal === '1' || wireVal === 'X' ? 3 * zoom : 2 * zoom;

    if (wireVal === 'Z' && !isBus) {
      ctx.setLineDash([4 * zoom, 4 * zoom]);
    } else {
      ctx.setLineDash([]);
    }

    if (wireVal === '1' && theme === 'dark') {
      ctx.shadowColor = color;
      ctx.shadowBlur = 8 * zoom;
    }

    ctx.beginPath();
    const p0 = route[0]!;
    ctx.moveTo(panX + p0.x * zoom, panY + p0.y * zoom);
    for (let k = 1; k < route.length; k++) {
      const p = route[k]!;
      ctx.lineTo(panX + p.x * zoom, panY + p.y * zoom);
    }
    ctx.stroke();

    // If bus wire, draw slash and bit width badge in the middle
    if (isBus && route.length >= 2) {
      const midIdx = Math.floor(route.length / 2);
      const pA = route[midIdx - 1]!;
      const pB = route[midIdx]!;
      const midX = panX + ((pA.x + pB.x) / 2) * zoom;
      const midY = panY + ((pA.y + pB.y) / 2) * zoom;

      ctx.save();
      ctx.strokeStyle = colors.componentBorder;
      ctx.lineWidth = 2 * zoom;
      ctx.beginPath();
      ctx.moveTo(midX - 4 * zoom, midY + 5 * zoom);
      ctx.lineTo(midX + 4 * zoom, midY - 5 * zoom);
      ctx.stroke();

      ctx.fillStyle = colors.text;
      ctx.font = `bold ${10 * zoom}px system-ui`;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'bottom';
      ctx.fillText(`${wire.bitWidth}`, midX + 6 * zoom, midY - 2 * zoom);
      ctx.restore();
    }

    ctx.restore();
  }

  // Draw wire currently being connected by the user
  if (rc.connectingWire) {
    const fromInst = instMap.get(rc.connectingWire.from.instanceId);
    if (fromInst) {
      const startPos = getPinCanvasPosition(fromInst, rc.connectingWire.from.pinId, rc.library);
      const endPos = rc.connectingWire.currentPos;
      const route = calculateOrthogonalRoute(startPos, endPos, 20);

      ctx.save();
      ctx.strokeStyle = THEME_PALETTES[theme].componentSelected;
      ctx.lineWidth = 2.5 * zoom;
      ctx.setLineDash([4 * zoom, 4 * zoom]);

      ctx.beginPath();
      const p0 = route[0]!;
      ctx.moveTo(panX + p0.x * zoom, panY + p0.y * zoom);
      for (let k = 1; k < route.length; k++) {
        const p = route[k]!;
        ctx.lineTo(panX + p.x * zoom, panY + p.y * zoom);
      }
      ctx.stroke();
      ctx.restore();
    }
  }
}

export function drawInstance(rc: RenderContext, inst: CircuitInstance): void {
  const { ctx, theme, panX, panY, zoom, selectedInstanceId, selectedInstanceIds, pinValues } = rc;
  const colors = THEME_PALETTES[theme];
  const isSelected =
    (selectedInstanceIds && selectedInstanceIds.includes(inst.id)) ||
    inst.id === selectedInstanceId;

  const cx = panX + inst.x * zoom;
  const cy = panY + inst.y * zoom;

  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(((inst.rotation ?? 0) * Math.PI) / 180);

  // Selection box
  if (isSelected) {
    ctx.save();
    ctx.strokeStyle = colors.componentSelected;
    ctx.lineWidth = 2;
    ctx.setLineDash([4, 4]);
    ctx.strokeRect(-36 * zoom, -36 * zoom, 72 * zoom, 72 * zoom);
    ctx.restore();
  }

  switch (inst.type) {
    case 'prim:vcc': {
      // VCC symbol: circular power node with + or VCC
      ctx.fillStyle = colors.wire1;
      ctx.beginPath();
      ctx.arc(0, -6 * zoom, 14 * zoom, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#ffffff';
      ctx.font = `bold ${10 * zoom}px system-ui`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('VCC', 0, -6 * zoom);

      // Lead to out pin
      ctx.strokeStyle = colors.wire1;
      ctx.lineWidth = 2 * zoom;
      ctx.beginPath();
      ctx.moveTo(0, 8 * zoom);
      ctx.lineTo(0, 24 * zoom);
      ctx.stroke();
      break;
    }

    case 'prim:gnd': {
      // GND symbol: 3 horizontal descending bars
      ctx.strokeStyle = colors.wire0;
      ctx.lineWidth = 2.5 * zoom;
      // Lead line
      ctx.beginPath();
      ctx.moveTo(0, -24 * zoom);
      ctx.lineTo(0, -4 * zoom);
      ctx.stroke();

      // Bars
      ctx.beginPath();
      ctx.moveTo(-16 * zoom, -4 * zoom);
      ctx.lineTo(16 * zoom, -4 * zoom);
      ctx.moveTo(-10 * zoom, 4 * zoom);
      ctx.lineTo(10 * zoom, 4 * zoom);
      ctx.moveTo(-4 * zoom, 12 * zoom);
      ctx.lineTo(4 * zoom, 12 * zoom);
      ctx.stroke();
      break;
    }

    case 'prim:nmos':
    case 'prim:pmos': {
      const isP = inst.type === 'prim:pmos';
      const gateVal = pinValues[`${inst.id}:gate`] ?? 'Z';
      const isConducting = isP ? gateVal === '0' : gateVal === '1';

      const accentColor =
        theme === 'blueprint'
          ? colors.componentBorder
          : isP
            ? theme === 'dark'
              ? '#c084fc'
              : '#7e22ce'
            : theme === 'dark'
              ? '#38bdf8'
              : '#0284c7';

      const boxBg =
        theme === 'blueprint'
          ? colors.componentBg
          : isP
            ? theme === 'dark'
              ? '#191329'
              : '#faf5ff'
            : theme === 'dark'
              ? '#101b2d'
              : '#f0f7ff';

      const borderCol = isSelected
        ? colors.componentSelected
        : isConducting
          ? colors.wire1
          : accentColor;
      const gateLeadColor =
        gateVal === '1' || gateVal === '0' || gateVal === 'X'
          ? getWireColor(gateVal, theme)
          : colors.componentBorder;
      const channelColor = isConducting ? colors.wire1 : colors.text;

      // 1. Rectangular component body (-24..+28 x -22..+22)
      ctx.save();
      ctx.fillStyle = boxBg;
      ctx.strokeStyle = borderCol;
      ctx.lineWidth = (isSelected ? 2.8 : 2) * zoom;
      if (isConducting && theme === 'dark') {
        ctx.shadowColor = colors.wire1;
        ctx.shadowBlur = 8 * zoom;
      }
      ctx.beginPath();
      ctx.roundRect(-24 * zoom, -22 * zoom, 52 * zoom, 44 * zoom, 6 * zoom);
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      // 2. External terminal stubs to pins: gate (-30, 0), top (0, -28), bottom (0, +28)
      ctx.save();
      ctx.strokeStyle = gateLeadColor;
      ctx.lineWidth = 2 * zoom;
      ctx.beginPath();
      ctx.moveTo(-30 * zoom, 0);
      ctx.lineTo(-24 * zoom, 0);
      ctx.stroke();

      ctx.strokeStyle = isConducting ? colors.wire1 : colors.componentBorder;
      ctx.beginPath();
      ctx.moveTo(0, -28 * zoom);
      ctx.lineTo(0, -22 * zoom);
      ctx.moveTo(0, 22 * zoom);
      ctx.lineTo(0, 28 * zoom);
      ctx.stroke();
      ctx.restore();

      // 3. MOSFET schematic symbol inside the rectangle (left side: x from -24 to +2)
      ctx.save();
      ctx.strokeStyle = gateLeadColor;
      ctx.lineWidth = 1.8 * zoom;

      if (isP) {
        // Gate lead + inversion bubble for PMOS
        ctx.beginPath();
        ctx.moveTo(-24 * zoom, 0);
        ctx.lineTo(-19.5 * zoom, 0);
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(-16.5 * zoom, 0, 3 * zoom, 0, Math.PI * 2);
        ctx.fillStyle = boxBg;
        ctx.fill();
        ctx.stroke();
      } else {
        // Straight gate lead for NMOS
        ctx.beginPath();
        ctx.moveTo(-24 * zoom, 0);
        ctx.lineTo(-12 * zoom, 0);
        ctx.stroke();
      }

      // Gate vertical plate
      ctx.beginPath();
      ctx.moveTo(-12 * zoom, -11 * zoom);
      ctx.lineTo(-12 * zoom, 11 * zoom);
      ctx.stroke();

      // Internal drain & source paths to top/bottom edges
      ctx.strokeStyle = channelColor;
      ctx.lineWidth = 1.8 * zoom;
      ctx.beginPath();
      ctx.moveTo(-7.5 * zoom, -10 * zoom);
      ctx.lineTo(0, -10 * zoom);
      ctx.lineTo(0, -22 * zoom);
      ctx.moveTo(-7.5 * zoom, 10 * zoom);
      ctx.lineTo(0, 10 * zoom);
      ctx.lineTo(0, 22 * zoom);
      ctx.stroke();

      // Channel vertical bar (highlighted when conducting)
      ctx.strokeStyle = channelColor;
      ctx.lineWidth = (isConducting ? 2.8 : 2.2) * zoom;
      ctx.beginPath();
      ctx.moveTo(-7.5 * zoom, -13.5 * zoom);
      ctx.lineTo(-7.5 * zoom, 13.5 * zoom);
      ctx.stroke();
      ctx.restore();

      // 4. Subtle internal divider & terminal micro-labels (S / D)
      ctx.save();
      ctx.strokeStyle = theme === 'light' ? 'rgba(15, 23, 42, 0.12)' : 'rgba(219, 226, 242, 0.14)';
      ctx.lineWidth = 1 * zoom;
      ctx.beginPath();
      ctx.moveTo(4 * zoom, -16 * zoom);
      ctx.lineTo(4 * zoom, 16 * zoom);
      ctx.stroke();

      ctx.fillStyle = colors.textMuted;
      ctx.font = `600 ${6.5 * zoom}px system-ui, -apple-system, sans-serif`;
      ctx.textAlign = 'right';
      ctx.textBaseline = 'middle';
      ctx.fillText(isP ? 'S' : 'D', -3 * zoom, -16 * zoom);
      ctx.fillText(isP ? 'D' : 'S', -3 * zoom, 16 * zoom);

      // 5. Type indicator & description inside the rectangle (right side: P / Tipo P or N / Tipo N)
      const typeLetter = isP ? 'P' : 'N';
      const typeDesc = isP
        ? (rc.labels?.pmosTypeBadge ?? 'Tipo P')
        : (rc.labels?.nmosTypeBadge ?? 'Tipo N');

      ctx.fillStyle = accentColor;
      ctx.font = `800 ${13 * zoom}px system-ui, -apple-system, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(typeLetter, 16 * zoom, -5 * zoom);

      ctx.fillStyle = colors.text;
      ctx.font = `700 ${7 * zoom}px system-ui, -apple-system, sans-serif`;
      ctx.fillText(typeDesc, 16 * zoom, 9 * zoom);
      ctx.restore();

      if (inst.label) {
        drawInstanceLabelBadge(ctx, inst.label, 34 * zoom, 0, zoom, theme, 'left');
      }
      break;
    }

    case 'prim:switch': {
      const isHigh = inst.state?.value === '1';
      // Switch housing box
      ctx.fillStyle = colors.componentBg;
      ctx.strokeStyle = colors.componentBorder;
      ctx.lineWidth = 2 * zoom;
      ctx.beginPath();
      ctx.roundRect(-24 * zoom, -18 * zoom, 48 * zoom, 36 * zoom, 6 * zoom);
      ctx.fill();
      ctx.stroke();

      // Switch lever / button
      ctx.fillStyle = isHigh ? colors.wire1 : colors.wire0;
      ctx.beginPath();
      ctx.arc(isHigh ? 6 * zoom : -6 * zoom, 0, 10 * zoom, 0, Math.PI * 2);
      ctx.fill();

      // Terminal lead to pin
      ctx.strokeStyle = colors.componentBorder;
      ctx.beginPath();
      ctx.moveTo(24 * zoom, 0);
      ctx.lineTo(32 * zoom, 0);
      ctx.stroke();

      ctx.fillStyle = '#ffffff';
      ctx.font = `bold ${10 * zoom}px monospace`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(isHigh ? '1' : '0', isHigh ? 6 * zoom : -6 * zoom, 0);

      const switchLabel = inst.label !== undefined ? inst.label : 'IN';
      if (switchLabel) {
        drawInstanceLabelBadge(ctx, switchLabel, 0, -28 * zoom, zoom, theme, 'center');
      }
      break;
    }

    case 'prim:push_button': {
      const isPressed = !!inst.state?.isPressed;
      ctx.fillStyle = colors.componentBg;
      ctx.strokeStyle = colors.componentBorder;
      ctx.lineWidth = 2 * zoom;
      ctx.beginPath();
      ctx.roundRect(-24 * zoom, -18 * zoom, 48 * zoom, 36 * zoom, 6 * zoom);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = isPressed ? colors.wire1 : colors.wire0;
      ctx.beginPath();
      ctx.arc(0, 0, 10 * zoom, 0, Math.PI * 2);
      ctx.fill();

      // Terminal lead
      ctx.strokeStyle = colors.componentBorder;
      ctx.beginPath();
      ctx.moveTo(24 * zoom, 0);
      ctx.lineTo(32 * zoom, 0);
      ctx.stroke();

      const btnLabel = inst.label !== undefined ? inst.label : 'BTN';
      if (btnLabel) {
        drawInstanceLabelBadge(ctx, btnLabel, 0, -28 * zoom, zoom, theme, 'center');
      }
      break;
    }

    case 'prim:clock': {
      const isHigh = inst.state?.value === '1';
      const clockColor = isHigh ? colors.wire1 : colors.wire0;

      // Outer housing box
      ctx.fillStyle = colors.componentBg;
      ctx.strokeStyle = colors.componentBorder;
      ctx.lineWidth = 2 * zoom;
      ctx.beginPath();
      ctx.roundRect(-24 * zoom, -18 * zoom, 48 * zoom, 36 * zoom, 6 * zoom);
      ctx.fill();
      ctx.stroke();

      // Draw square wave icon in the center: _|‾|_
      ctx.strokeStyle = clockColor;
      ctx.lineWidth = 2 * zoom;
      ctx.beginPath();
      ctx.moveTo(-16 * zoom, 4 * zoom);
      ctx.lineTo(-8 * zoom, 4 * zoom);
      ctx.lineTo(-8 * zoom, -8 * zoom);
      ctx.lineTo(8 * zoom, -8 * zoom);
      ctx.lineTo(8 * zoom, 4 * zoom);
      ctx.lineTo(16 * zoom, 4 * zoom);
      ctx.stroke();

      // State indicator dot
      ctx.fillStyle = clockColor;
      ctx.beginPath();
      ctx.arc(16 * zoom, -10 * zoom, 3 * zoom, 0, Math.PI * 2);
      ctx.fill();

      // Terminal lead
      ctx.strokeStyle = clockColor;
      ctx.lineWidth = 2 * zoom;
      ctx.beginPath();
      ctx.moveTo(24 * zoom, 0);
      ctx.lineTo(32 * zoom, 0);
      ctx.stroke();

      const clkLabel = inst.label !== undefined ? inst.label : 'CLK';
      if (clkLabel) {
        drawInstanceLabelBadge(ctx, clkLabel, 0, -28 * zoom, zoom, theme, 'center');
      }
      break;
    }

    case 'prim:bus_splitter': {
      const width = inst.bitWidth || 4;
      const height = Math.max(56, width * 16);

      ctx.fillStyle = colors.componentBg;
      ctx.strokeStyle = colors.componentBorder;
      ctx.lineWidth = 2 * zoom;
      ctx.beginPath();
      ctx.roundRect(-24 * zoom, (-height / 2) * zoom, 48 * zoom, height * zoom, 6 * zoom);
      ctx.fill();
      ctx.stroke();

      // Badge / text
      ctx.fillStyle = colors.wire1;
      ctx.font = `bold ${9 * zoom}px system-ui`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(`SPLIT`, 0, -8 * zoom);
      ctx.fillStyle = colors.text;
      ctx.fillText(`/${width}`, 0, 8 * zoom);

      // Bus lead on the left (thick)
      ctx.strokeStyle = colors.componentBorder;
      ctx.lineWidth = 3.5 * zoom;
      ctx.beginPath();
      ctx.moveTo(-20 * zoom, 0);
      ctx.lineTo(-24 * zoom, 0);
      ctx.stroke();

      // Bit leads on the right (thin)
      ctx.lineWidth = 1.5 * zoom;
      const step = width > 1 ? 48 / (width - 1) : 0;
      for (let i = 0; i < width; i++) {
        const dy = width === 1 ? 0 : -24 + i * step;
        ctx.beginPath();
        ctx.moveTo(20 * zoom, dy * zoom);
        ctx.lineTo(24 * zoom, dy * zoom);
        ctx.stroke();
      }
      break;
    }

    case 'prim:bus_joiner': {
      const width = inst.bitWidth || 4;
      const height = Math.max(56, width * 16);

      ctx.fillStyle = colors.componentBg;
      ctx.strokeStyle = colors.componentBorder;
      ctx.lineWidth = 2 * zoom;
      ctx.beginPath();
      ctx.roundRect(-24 * zoom, (-height / 2) * zoom, 48 * zoom, height * zoom, 6 * zoom);
      ctx.fill();
      ctx.stroke();

      // Badge / text
      ctx.fillStyle = colors.wire1;
      ctx.font = `bold ${9 * zoom}px system-ui`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(`JOIN`, 0, -8 * zoom);
      ctx.fillStyle = colors.text;
      ctx.fillText(`/${width}`, 0, 8 * zoom);

      // Bit leads on the left (thin)
      ctx.strokeStyle = colors.componentBorder;
      ctx.lineWidth = 1.5 * zoom;
      const step = width > 1 ? 48 / (width - 1) : 0;
      for (let i = 0; i < width; i++) {
        const dy = width === 1 ? 0 : -24 + i * step;
        ctx.beginPath();
        ctx.moveTo(-20 * zoom, dy * zoom);
        ctx.lineTo(-24 * zoom, dy * zoom);
        ctx.stroke();
      }

      // Bus lead on the right (thick)
      ctx.lineWidth = 3.5 * zoom;
      ctx.beginPath();
      ctx.moveTo(20 * zoom, 0);
      ctx.lineTo(24 * zoom, 0);
      ctx.stroke();
      break;
    }

    case 'prim:led': {
      const inVal = pinValues[`${inst.id}:in`] ?? 'Z';
      const ledColor = getWireColor(inVal, theme);

      // Bulb circle
      ctx.fillStyle = inVal === '1' ? ledColor : colors.componentBg;
      ctx.strokeStyle = ledColor;
      ctx.lineWidth = 2.5 * zoom;
      ctx.beginPath();
      ctx.arc(0, 0, 16 * zoom, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      if (inVal === '1' && theme === 'dark') {
        ctx.shadowColor = ledColor;
        ctx.shadowBlur = 16 * zoom;
      }

      // Input lead
      ctx.strokeStyle = ledColor;
      ctx.lineWidth = 2 * zoom;
      ctx.beginPath();
      ctx.moveTo(-16 * zoom, 0);
      ctx.lineTo(-24 * zoom, 0);
      ctx.stroke();

      const ledLabel = inst.label !== undefined ? inst.label : 'OUT';
      if (ledLabel) {
        const isCarry = isCarryOrReturnSignal(ledLabel);
        if (isCarry && !inst.bitGroup) {
          drawInstanceLabelBadge(ctx, ledLabel, 26 * zoom, 0, zoom, theme, 'left');
        } else {
          drawInstanceLabelBadge(ctx, ledLabel, 0, -26 * zoom, zoom, theme, 'center');
        }
      }
      break;
    }

    case 'prim:probe': {
      const inVal = pinValues[`${inst.id}:in`] ?? 'Z';
      const probeColor = getWireColor(inVal, theme);

      // Display meter box
      ctx.fillStyle = colors.componentBg;
      ctx.strokeStyle = probeColor;
      ctx.lineWidth = 2 * zoom;
      ctx.beginPath();
      ctx.roundRect(-16 * zoom, -16 * zoom, 32 * zoom, 32 * zoom, 6 * zoom);
      ctx.fill();
      ctx.stroke();

      // Digital reading
      ctx.fillStyle = probeColor;
      ctx.font = `bold ${16 * zoom}px monospace`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(inVal, 0, 0);

      // Input lead
      ctx.strokeStyle = probeColor;
      ctx.beginPath();
      ctx.moveTo(-16 * zoom, 0);
      ctx.lineTo(-24 * zoom, 0);
      ctx.stroke();

      const probeLabel = inst.label !== undefined ? inst.label : 'PRB';
      if (probeLabel) {
        const isCarry = isCarryOrReturnSignal(probeLabel);
        if (isCarry && !inst.bitGroup) {
          drawInstanceLabelBadge(ctx, probeLabel, 26 * zoom, 0, zoom, theme, 'left');
        } else {
          drawInstanceLabelBadge(ctx, probeLabel, 0, -26 * zoom, zoom, theme, 'center');
        }
      }
      break;
    }

    case 'prim:seven_segment': {
      const pinA = pinValues[`${inst.id}:a`] ?? '0';
      const pinB = pinValues[`${inst.id}:b`] ?? '0';
      const pinC = pinValues[`${inst.id}:c`] ?? '0';
      const pinD = pinValues[`${inst.id}:d`] ?? '0';
      const pinE = pinValues[`${inst.id}:e`] ?? '0';
      const pinF = pinValues[`${inst.id}:f`] ?? '0';
      const pinG = pinValues[`${inst.id}:g`] ?? '0';
      const pinDp = pinValues[`${inst.id}:dp`] ?? '0';

      const onColor = theme === 'dark' ? '#ff3355' : '#dc2626';
      const offColor = theme === 'dark' ? 'rgba(255, 51, 85, 0.12)' : 'rgba(220, 38, 38, 0.15)';
      const bodyBg = theme === 'dark' ? '#080c16' : '#f8fafc';
      const bodyBorder = theme === 'dark' ? '#263049' : '#cbd5e1';
      const innerBezel = theme === 'dark' ? '#05070e' : '#e2e8f0';

      // 1. Display casing
      ctx.fillStyle = bodyBg;
      ctx.strokeStyle = isSelected ? colors.componentSelected : bodyBorder;
      ctx.lineWidth = (isSelected ? 3 : 2) * zoom;
      ctx.beginPath();
      ctx.roundRect(-24 * zoom, -42 * zoom, 50 * zoom, 84 * zoom, 6 * zoom);
      ctx.fill();
      ctx.stroke();

      // 2. Inner screen recessed bezel
      ctx.fillStyle = innerBezel;
      ctx.beginPath();
      ctx.roundRect(-16 * zoom, -36 * zoom, 36 * zoom, 72 * zoom, 4 * zoom);
      ctx.fill();

      // Helper function to draw a single 7-segment bar
      const drawSegment = (val: LogicValue, cx: number, cy: number, w: number, h: number) => {
        const isOn = val === '1';
        ctx.fillStyle = isOn ? onColor : offColor;
        if (isOn && theme === 'dark') {
          ctx.shadowColor = onColor;
          ctx.shadowBlur = 8 * zoom;
        } else {
          ctx.shadowBlur = 0;
        }
        ctx.beginPath();
        ctx.roundRect(
          (cx - w / 2) * zoom,
          (cy - h / 2) * zoom,
          w * zoom,
          h * zoom,
          Math.min(w, h) * 0.45 * zoom
        );
        ctx.fill();
        ctx.shadowBlur = 0;
      };

      // Digit center offset
      const dx = 2;
      const segLen = 17;
      const segThick = 4.2;

      // Segment A (Top horizontal)
      drawSegment(pinA, dx, -24, segLen, segThick);
      // Segment B (Top-right vertical)
      drawSegment(pinB, dx + 9.5, -12.5, segThick, segLen);
      // Segment C (Bottom-right vertical)
      drawSegment(pinC, dx + 9.5, 12.5, segThick, segLen);
      // Segment D (Bottom horizontal)
      drawSegment(pinD, dx, 24, segLen, segThick);
      // Segment E (Bottom-left vertical)
      drawSegment(pinE, dx - 9.5, 12.5, segThick, segLen);
      // Segment F (Top-left vertical)
      drawSegment(pinF, dx - 9.5, -12.5, segThick, segLen);
      // Segment G (Middle horizontal)
      drawSegment(pinG, dx, 0, segLen, segThick);

      // Decimal point (DP) or Minus
      const isDpOn = pinDp === '1';
      ctx.fillStyle = isDpOn ? onColor : offColor;
      if (isDpOn && theme === 'dark') {
        ctx.shadowColor = onColor;
        ctx.shadowBlur = 8 * zoom;
      }
      ctx.beginPath();
      ctx.arc((dx + 14) * zoom, 24 * zoom, 2.5 * zoom, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;

      // 3. Input pin leads & mini labels on the left
      const pinDefs: Array<{ id: string; name: string; dy: number; val: LogicValue }> = [
        { id: 'a', name: 'a', dy: -35, val: pinA },
        { id: 'b', name: 'b', dy: -25, val: pinB },
        { id: 'c', name: 'c', dy: -15, val: pinC },
        { id: 'd', name: 'd', dy: -5, val: pinD },
        { id: 'e', name: 'e', dy: 5, val: pinE },
        { id: 'f', name: 'f', dy: 15, val: pinF },
        { id: 'g', name: 'g', dy: 25, val: pinG },
        { id: 'dp', name: 'dp', dy: 35, val: pinDp }
      ];

      for (const p of pinDefs) {
        const wireCol = getWireColor(p.val, theme);
        ctx.strokeStyle = wireCol;
        ctx.lineWidth = 1.8 * zoom;
        ctx.beginPath();
        ctx.moveTo(-32 * zoom, p.dy * zoom);
        ctx.lineTo(-24 * zoom, p.dy * zoom);
        ctx.stroke();

        // Pin indicator dot / micro-label
        ctx.fillStyle = theme === 'dark' ? '#7f8bab' : '#64748b';
        ctx.font = `600 ${7 * zoom}px sans-serif`;
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        ctx.fillText(p.name, -22 * zoom, p.dy * zoom);
      }

      // 4. Component Label Badge on Top
      const dispLabel = inst.label !== undefined ? inst.label : 'DISP';
      if (dispLabel) {
        drawInstanceLabelBadge(ctx, dispLabel, 0, -48 * zoom, zoom, theme, 'center');
      }
      break;
    }

    default: {
      // User Component instance (comp:<id>)
      if (inst.type.startsWith('comp:')) {
        const compId = inst.type.replace('comp:', '');
        const def = rc.library?.get(compId);
        const shape = def?.symbolShape ?? 'chip';
        const name = inst.label || def?.name || 'GATE';

        ctx.fillStyle = colors.componentBg;
        ctx.strokeStyle = colors.componentBorder;
        ctx.lineWidth = 2 * zoom;

        if (shape === 'ansi-and' || shape === 'ansi-nand') {
          // ANSI AND "D" Symbol
          const chipColor = getComponentChipColor(name);
          ctx.fillStyle = colors.componentBg;
          ctx.strokeStyle = chipColor.border;
          ctx.lineWidth = 2.5 * zoom;

          ctx.beginPath();
          ctx.moveTo(-24 * zoom, -24 * zoom);
          ctx.lineTo(0, -24 * zoom);
          ctx.arc(0, 0, 24 * zoom, -Math.PI / 2, Math.PI / 2);
          ctx.lineTo(-24 * zoom, 24 * zoom);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();

          // Input terminal leads to pins at -40
          ctx.beginPath();
          ctx.moveTo(-40 * zoom, -20 * zoom);
          ctx.lineTo(-24 * zoom, -20 * zoom);
          ctx.moveTo(-40 * zoom, 20 * zoom);
          ctx.lineTo(-24 * zoom, 20 * zoom);
          ctx.stroke();

          if (shape === 'ansi-nand') {
            // Inversion bubble
            ctx.beginPath();
            ctx.arc(28 * zoom, 0, 4 * zoom, 0, Math.PI * 2);
            ctx.fillStyle = colors.componentBg;
            ctx.fill();
            ctx.stroke();

            // Terminal lead to output pin at 40
            ctx.beginPath();
            ctx.moveTo(32 * zoom, 0);
            ctx.lineTo(40 * zoom, 0);
            ctx.stroke();
          } else {
            // Terminal lead to output pin at 40
            ctx.beginPath();
            ctx.moveTo(24 * zoom, 0);
            ctx.lineTo(40 * zoom, 0);
            ctx.stroke();
          }

          ctx.fillStyle = colors.text;
          ctx.font = `bold ${10 * zoom}px system-ui`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(name, -4 * zoom, 0);
        } else if (shape === 'ansi-or' || shape === 'ansi-nor' || shape === 'ansi-xor') {
          // ANSI OR curved symbol
          const chipColor = getComponentChipColor(name);
          ctx.fillStyle = colors.componentBg;
          ctx.strokeStyle = chipColor.border;
          ctx.lineWidth = 2.5 * zoom;

          ctx.beginPath();
          ctx.moveTo(-24 * zoom, -24 * zoom);
          ctx.quadraticCurveTo(-14 * zoom, 0, -24 * zoom, 24 * zoom);
          ctx.quadraticCurveTo(8 * zoom, 24 * zoom, 24 * zoom, 0);
          ctx.quadraticCurveTo(8 * zoom, -24 * zoom, -24 * zoom, -24 * zoom);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();

          if (shape === 'ansi-xor') {
            // Extra rear curve for XOR
            ctx.beginPath();
            ctx.moveTo(-28 * zoom, -24 * zoom);
            ctx.quadraticCurveTo(-18 * zoom, 0, -28 * zoom, 24 * zoom);
            ctx.stroke();
          }

          // Input leads to pins at -40
          ctx.beginPath();
          ctx.moveTo(-40 * zoom, -20 * zoom);
          ctx.lineTo(-24 * zoom, -20 * zoom);
          ctx.moveTo(-40 * zoom, 20 * zoom);
          ctx.lineTo(-24 * zoom, 20 * zoom);
          ctx.stroke();

          if (shape === 'ansi-nor') {
            // Bubble
            ctx.beginPath();
            ctx.arc(28 * zoom, 0, 4 * zoom, 0, Math.PI * 2);
            ctx.fillStyle = colors.componentBg;
            ctx.fill();
            ctx.stroke();

            ctx.beginPath();
            ctx.moveTo(32 * zoom, 0);
            ctx.lineTo(40 * zoom, 0);
            ctx.stroke();
          } else {
            ctx.beginPath();
            ctx.moveTo(24 * zoom, 0);
            ctx.lineTo(40 * zoom, 0);
            ctx.stroke();
          }

          ctx.fillStyle = colors.text;
          ctx.font = `bold ${10 * zoom}px system-ui`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(name, -4 * zoom, 0);
        } else if (shape === 'ansi-not') {
          // ANSI NOT triangle + bubble
          const chipColor = getComponentChipColor(name);
          ctx.fillStyle = colors.componentBg;
          ctx.strokeStyle = chipColor.border;
          ctx.lineWidth = 2.5 * zoom;

          ctx.beginPath();
          ctx.moveTo(-24 * zoom, -20 * zoom);
          ctx.lineTo(16 * zoom, 0);
          ctx.lineTo(-24 * zoom, 20 * zoom);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();

          // Input lead to pin at -40
          ctx.beginPath();
          ctx.moveTo(-40 * zoom, 0);
          ctx.lineTo(-24 * zoom, 0);
          ctx.stroke();

          // Bubble
          ctx.beginPath();
          ctx.arc(20 * zoom, 0, 4 * zoom, 0, Math.PI * 2);
          ctx.fillStyle = colors.componentBg;
          ctx.fill();
          ctx.stroke();

          // Output lead to pin at 40
          ctx.beginPath();
          ctx.moveTo(24 * zoom, 0);
          ctx.lineTo(40 * zoom, 0);
          ctx.stroke();

          // Text label
          ctx.fillStyle = colors.text;
          ctx.font = `bold ${9 * zoom}px system-ui`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(name, -10 * zoom, 0);
        } else {
          // Rectangular chip box with vibrant palette and dynamic height
          const inPins = def?.pins.filter((p) => p.direction === 'in') ?? [];
          const outPins = def?.pins.filter((p) => p.direction === 'out') ?? [];
          const isWide = name.length > 6 || Math.max(inPins.length, outPins.length) > 4;
          const boxDx = isWide ? 60 : 40;
          const chipOffsets = getComponentPinOffsets(def);
          const maxDy = chipOffsets.reduce((m, p) => Math.max(m, Math.abs(p.dy)), 0);
          const boxHalfHeight = Math.max(28, maxDy + 14);
          const boxHalfWidth = boxDx;

          const chipColor = getComponentChipColor(name);
          ctx.fillStyle = chipColor.bg;
          ctx.strokeStyle = chipColor.border;
          ctx.lineWidth = 2.5 * zoom;
          ctx.beginPath();
          ctx.roundRect(
            -boxHalfWidth * zoom,
            -boxHalfHeight * zoom,
            boxHalfWidth * 2 * zoom,
            boxHalfHeight * 2 * zoom,
            6 * zoom
          );
          ctx.fill();
          ctx.stroke();

          // Terminal lead lines from box border to pins
          ctx.strokeStyle = chipColor.border;
          ctx.lineWidth = 2 * zoom;
          for (const p of chipOffsets) {
            ctx.beginPath();
            const edgeX = p.dx < 0 ? -boxHalfWidth : boxHalfWidth;
            ctx.moveTo(edgeX * zoom, p.dy * zoom);
            ctx.lineTo(p.dx * zoom, p.dy * zoom);
            ctx.stroke();
          }

          // Pin labels inside the chip border
          for (const p of chipOffsets) {
            const isInput = p.dx < 0;
            const pinDef = def?.pins.find((pin) => pin.id === p.pinId);
            const pinName = pinDef?.name || p.pinId;
            const isCarry = isCarryOrReturnSignal(pinName) || isCarryOrReturnSignal(p.pinId);

            ctx.save();
            ctx.textBaseline = 'middle';
            if (isCarry) {
              ctx.fillStyle = '#ffc61a';
              ctx.font = `bold ${8 * zoom}px system-ui, -apple-system, sans-serif`;
            } else {
              ctx.fillStyle =
                theme === 'dark' ? 'rgba(219, 226, 242, 0.75)' : 'rgba(15, 23, 42, 0.75)';
              ctx.font = `${8 * zoom}px system-ui, -apple-system, sans-serif`;
            }

            if (isInput) {
              ctx.textAlign = 'left';
              ctx.fillText(
                isCarry ? `⚡${pinName}` : pinName,
                (-boxHalfWidth + 6) * zoom,
                p.dy * zoom
              );
            } else {
              ctx.textAlign = 'right';
              ctx.fillText(
                isCarry ? `${pinName}⚡` : pinName,
                (boxHalfWidth - 6) * zoom,
                p.dy * zoom
              );
            }
            ctx.restore();
          }

          ctx.fillStyle = chipColor.text;
          ctx.font = `bold ${Math.max(9, Math.min(13, 14 - name.length * 0.35)) * zoom}px system-ui, -apple-system, sans-serif`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(name, 0, 0);
        }
      }
      break;
    }
  }

  // Draw pins
  const pinOffsets = getInstancePinOffsets(inst, rc.library);
  for (const p of pinOffsets) {
    const isHovered = rc.hoveredPin?.instanceId === inst.id && rc.hoveredPin?.pinId === p.pinId;
    const isBus = p.pinId === 'bus';
    const pinRadius = isHovered ? (isBus ? 7 * zoom : 6 * zoom) : isBus ? 4.5 * zoom : 3.5 * zoom;

    ctx.save();
    ctx.fillStyle = isHovered ? colors.pinHover : isBus ? colors.wire1 : colors.pinIdle;
    ctx.strokeStyle = colors.componentBg;
    ctx.lineWidth = 1.5 * zoom;

    ctx.beginPath();
    if (isBus) {
      ctx.roundRect(
        (p.dx - pinRadius) * zoom,
        (p.dy - pinRadius) * zoom,
        pinRadius * 2 * zoom,
        pinRadius * 2 * zoom,
        2 * zoom
      );
    } else {
      ctx.arc(p.dx * zoom, p.dy * zoom, pinRadius, 0, Math.PI * 2);
    }
    ctx.fill();
    ctx.stroke();

    if (isHovered) {
      // Magnetic target pulse ring
      ctx.strokeStyle = colors.pinHover;
      ctx.lineWidth = 1.5 * zoom;
      ctx.beginPath();
      ctx.arc(p.dx * zoom, p.dy * zoom, 10 * zoom, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }

  // Restore instance canvas transformation (translate & rotate)
  ctx.restore();
}

export function drawMarquee(
  rc: RenderContext,
  marquee: { start: { x: number; y: number }; end: { x: number; y: number } }
): void {
  const { ctx, panX, panY, zoom } = rc;
  const x1 = panX + Math.min(marquee.start.x, marquee.end.x) * zoom;
  const y1 = panY + Math.min(marquee.start.y, marquee.end.y) * zoom;
  const w = Math.abs(marquee.end.x - marquee.start.x) * zoom;
  const h = Math.abs(marquee.end.y - marquee.start.y) * zoom;

  ctx.save();
  ctx.fillStyle = 'rgba(59, 130, 246, 0.15)';
  ctx.strokeStyle = '#3b82f6';
  ctx.lineWidth = 1.5;
  ctx.setLineDash([4, 3]);
  ctx.fillRect(x1, y1, w, h);
  ctx.strokeRect(x1, y1, w, h);
  ctx.restore();
}
