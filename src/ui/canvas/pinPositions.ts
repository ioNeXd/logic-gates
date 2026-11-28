import type { CircuitInstance, PrimitiveType, UserComponent } from '../../model';

export interface PinLocalOffset {
  pinId: string;
  dx: number;
  dy: number;
}

export const PRIMITIVE_PIN_OFFSETS: Record<PrimitiveType, PinLocalOffset[]> = {
  'prim:vcc': [{ pinId: 'out', dx: 0, dy: 24 }],
  'prim:gnd': [{ pinId: 'out', dx: 0, dy: -24 }],
  'prim:nmos': [
    { pinId: 'gate', dx: -30, dy: 0 },
    { pinId: 'source', dx: 0, dy: 28 },
    { pinId: 'drain', dx: 0, dy: -28 }
  ],
  'prim:pmos': [
    { pinId: 'gate', dx: -30, dy: 0 },
    { pinId: 'source', dx: 0, dy: -28 },
    { pinId: 'drain', dx: 0, dy: 28 }
  ],
  'prim:switch': [{ pinId: 'out', dx: 32, dy: 0 }],
  'prim:push_button': [{ pinId: 'out', dx: 32, dy: 0 }],
  'prim:led': [{ pinId: 'in', dx: -24, dy: 0 }],
  'prim:probe': [{ pinId: 'in', dx: -24, dy: 0 }],
  'prim:clock': [{ pinId: 'out', dx: 32, dy: 0 }],
  'prim:seven_segment': [
    { pinId: 'a', dx: -32, dy: -35 },
    { pinId: 'b', dx: -32, dy: -25 },
    { pinId: 'c', dx: -32, dy: -15 },
    { pinId: 'd', dx: -32, dy: -5 },
    { pinId: 'e', dx: -32, dy: 5 },
    { pinId: 'f', dx: -32, dy: 15 },
    { pinId: 'g', dx: -32, dy: 25 },
    { pinId: 'dp', dx: -32, dy: 35 }
  ],
  'prim:bus_splitter': [
    { pinId: 'bus', dx: -24, dy: 0 },
    { pinId: 'bit0', dx: 24, dy: -24 },
    { pinId: 'bit1', dx: 24, dy: -8 },
    { pinId: 'bit2', dx: 24, dy: 8 },
    { pinId: 'bit3', dx: 24, dy: 24 }
  ],
  'prim:bus_joiner': [
    { pinId: 'bit0', dx: -24, dy: -24 },
    { pinId: 'bit1', dx: -24, dy: -8 },
    { pinId: 'bit2', dx: -24, dy: 8 },
    { pinId: 'bit3', dx: -24, dy: 24 },
    { pinId: 'bus', dx: 24, dy: 0 }
  ]
};

export function getGridAlignedOffsets(count: number, pitch = 20): number[] {
  if (count <= 0) return [];
  if (count === 1) return [0];
  if (count % 2 === 1) {
    const half = (count - 1) / 2;
    const res: number[] = [];
    for (let i = 0; i < count; i++) {
      res.push((i - half) * pitch);
    }
    return res;
  } else {
    const half = count / 2;
    const res: number[] = [];
    for (let i = 0; i < count; i++) {
      const rank = i < half ? i - half : i - half + 1;
      res.push(rank * pitch);
    }
    return res;
  }
}

export function getComponentPinOffsets(componentDef?: UserComponent): PinLocalOffset[] {
  if (!componentDef) {
    return [
      { pinId: 'in1', dx: -40, dy: -20 },
      { pinId: 'in2', dx: -40, dy: 20 },
      { pinId: 'out', dx: 40, dy: 0 }
    ];
  }

  const inPins = componentDef.pins.filter((p) => p.direction === 'in');
  const outPins = componentDef.pins.filter((p) => p.direction === 'out');
  const isWide = componentDef.name.length > 6 || Math.max(inPins.length, outPins.length) > 4;
  const boxDx = isWide ? 60 : 40;

  const inDys = getGridAlignedOffsets(inPins.length, 20);
  const outDys = getGridAlignedOffsets(outPins.length, 20);

  const offsets: PinLocalOffset[] = [];

  inPins.forEach((p, idx) => {
    offsets.push({ pinId: p.id, dx: -boxDx, dy: inDys[idx] ?? 0 });
  });

  outPins.forEach((p, idx) => {
    offsets.push({ pinId: p.id, dx: boxDx, dy: outDys[idx] ?? 0 });
  });

  return offsets;
}

export function getInstancePinOffsets(
  instance: CircuitInstance,
  library?: Map<string, UserComponent>
): PinLocalOffset[] {
  if (instance.type === 'prim:bus_splitter') {
    const width = instance.bitWidth || 4;
    const offsets: PinLocalOffset[] = [{ pinId: 'bus', dx: -24, dy: 0 }];
    const step = width > 1 ? 48 / (width - 1) : 0;
    for (let i = 0; i < width; i++) {
      const dy = width === 1 ? 0 : -24 + i * step;
      offsets.push({ pinId: `bit${i}`, dx: 24, dy });
    }
    return offsets;
  }
  if (instance.type === 'prim:bus_joiner') {
    const width = instance.bitWidth || 4;
    const offsets: PinLocalOffset[] = [{ pinId: 'bus', dx: 24, dy: 0 }];
    const step = width > 1 ? 48 / (width - 1) : 0;
    for (let i = 0; i < width; i++) {
      const dy = width === 1 ? 0 : -24 + i * step;
      offsets.push({ pinId: `bit${i}`, dx: -24, dy });
    }
    return offsets;
  }
  if (instance.type.startsWith('comp:')) {
    const compId = instance.type.replace('comp:', '');
    const def = library?.get(compId);
    return getComponentPinOffsets(def);
  }
  return PRIMITIVE_PIN_OFFSETS[instance.type as PrimitiveType] ?? [];
}

export function getPinCanvasPosition(
  instance: CircuitInstance,
  pinId: string,
  library?: Map<string, UserComponent>
): { x: number; y: number } {
  const offsets = getInstancePinOffsets(instance, library);
  const offset = offsets.find((o) => o.pinId === pinId) ?? { dx: 0, dy: 0 };

  let { dx, dy } = offset;
  const rot = instance.rotation ?? 0;
  if (rot === 90) {
    const tmp = dx;
    dx = -dy;
    dy = tmp;
  } else if (rot === 180) {
    dx = -dx;
    dy = -dy;
  } else if (rot === 270) {
    const tmp = dx;
    dx = dy;
    dy = -tmp;
  }

  return {
    x: instance.x + dx,
    y: instance.y + dy
  };
}
