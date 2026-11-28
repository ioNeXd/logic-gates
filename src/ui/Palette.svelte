<script lang="ts">
  import type { Translations } from '../i18n';
  import type { PrimitiveType, UserComponent } from '../model';
  import { getComponentChipColor } from './canvas/renderer';

  interface Props {
    t: Translations;
    userComponents?: UserComponent[];
    onSelectPiece: (type: PrimitiveType | `comp:${string}`) => void;
  }

  let { t, userComponents = [], onSelectPiece }: Props = $props();

  const logicGates = $derived(userComponents.filter((c) => c.category === 'Portas Lógicas'));

  const arithmetic = $derived(userComponents.filter((c) => c.category === 'Aritmética'));

  const customComps = $derived(
    userComponents.filter((c) => c.category !== 'Portas Lógicas' && c.category !== 'Aritmética')
  );

  interface PaletteItem {
    type: PrimitiveType;
    name: string;
    desc: string;
    subDesc?: string;
    icon: string;
  }

  const basics = $derived<PaletteItem[]>([
    { type: 'prim:vcc', name: t.vccName, desc: t.vccDesc, icon: '⚡' },
    { type: 'prim:gnd', name: t.gndName, desc: t.gndDesc, icon: '⏚' },
    {
      type: 'prim:nmos',
      name: t.nmosName,
      desc: t.nmosDesc,
      subDesc: t.nmosSubDesc,
      icon: 'N'
    },
    {
      type: 'prim:pmos',
      name: t.pmosName,
      desc: t.pmosDesc,
      subDesc: t.pmosSubDesc,
      icon: 'P'
    }
  ]);

  const interaction = $derived<PaletteItem[]>([
    { type: 'prim:clock', name: t.clockName, desc: t.clockDesc, icon: '⏱️' },
    { type: 'prim:switch', name: t.switchName, desc: t.switchDesc, icon: '🔘' },
    { type: 'prim:push_button', name: t.buttonName, desc: t.buttonDesc, icon: '⏹' },
    { type: 'prim:led', name: t.ledName, desc: t.ledDesc, icon: '💡' },
    { type: 'prim:seven_segment', name: t.sevenSegmentName, desc: t.sevenSegmentDesc, icon: '🎛️' },
    { type: 'prim:probe', name: t.probeName, desc: t.probeDesc, icon: '📟' }
  ]);

  const buses = $derived<PaletteItem[]>([
    { type: 'prim:bus_splitter', name: t.busSplitterName, desc: t.busSplitterDesc, icon: '🔱' },
    { type: 'prim:bus_joiner', name: t.busJoinerName, desc: t.busJoinerDesc, icon: '🔀' }
  ]);
</script>

<aside class="palette">
  <div class="palette-header">
    <h2 class="palette-title">{t.paletteTitle}</h2>
  </div>

  <div class="palette-content">
    {#if logicGates.length > 0}
      <div class="category">
        <h3 class="category-title">{t.catLogicGates}</h3>
        <div class="items-grid">
          {#each logicGates as comp}
            {@const colors = getComponentChipColor(comp.name)}
            <button
              type="button"
              class="item-card item-card-chip"
              style="--chip-bg: {colors.bg}; --chip-border: {colors.border};"
              draggable="true"
              ondragstart={(e) => {
                e.dataTransfer?.setData('application/x-circuit-piece', `comp:${comp.id}`);
                e.dataTransfer?.setData('text/plain', `comp:${comp.id}`);
              }}
              onclick={() => onSelectPiece(`comp:${comp.id}`)}
              title={comp.description || comp.name}
            >
              <span class="chip-badge" style="background: {colors.border};">{comp.name}</span>
              <span class="item-name">{comp.name}</span>
            </button>
          {/each}
        </div>
      </div>
    {/if}

    {#if arithmetic.length > 0}
      <div class="category">
        <h3 class="category-title">{t.catArithmetic}</h3>
        <div class="items-grid">
          {#each arithmetic as comp}
            {@const colors = getComponentChipColor(comp.name)}
            <button
              type="button"
              class="item-card item-card-chip"
              style="--chip-bg: {colors.bg}; --chip-border: {colors.border};"
              draggable="true"
              ondragstart={(e) => {
                e.dataTransfer?.setData('application/x-circuit-piece', `comp:${comp.id}`);
                e.dataTransfer?.setData('text/plain', `comp:${comp.id}`);
              }}
              onclick={() => onSelectPiece(`comp:${comp.id}`)}
              title={comp.description || comp.name}
            >
              <span class="chip-badge" style="background: {colors.border};">{comp.name}</span>
              <span class="item-name">{comp.name}</span>
            </button>
          {/each}
        </div>
      </div>
    {/if}

    {#if customComps.length > 0}
      <div class="category">
        <h3 class="category-title">{t.catCustomPieces}</h3>
        <div class="items-grid">
          {#each customComps as comp}
            <button
              type="button"
              class="item-card item-card-custom"
              draggable="true"
              ondragstart={(e) => {
                e.dataTransfer?.setData('application/x-circuit-piece', `comp:${comp.id}`);
                e.dataTransfer?.setData('text/plain', `comp:${comp.id}`);
              }}
              onclick={() => onSelectPiece(`comp:${comp.id}`)}
              title={comp.description || comp.name}
            >
              <span class="item-icon">🧩</span>
              <span class="item-name">{comp.name}</span>
            </button>
          {/each}
        </div>
      </div>
    {/if}

    <div class="category">
      <h3 class="category-title">{t.catInteraction}</h3>
      <div class="items-grid">
        {#each interaction as item}
          <button
            type="button"
            class="item-card"
            draggable="true"
            ondragstart={(e) => {
              e.dataTransfer?.setData('application/x-circuit-piece', item.type);
              e.dataTransfer?.setData('text/plain', item.type);
            }}
            onclick={() => onSelectPiece(item.type)}
            title={item.desc}
          >
            <span class="item-icon">{item.icon}</span>
            <span class="item-name">{item.name}</span>
          </button>
        {/each}
      </div>
    </div>

    <div class="category">
      <h3 class="category-title">{t.catBasics}</h3>
      <div class="items-grid">
        {#each basics as item}
          <button
            type="button"
            class="item-card"
            class:item-card-nmos={item.type === 'prim:nmos'}
            class:item-card-pmos={item.type === 'prim:pmos'}
            draggable="true"
            ondragstart={(e) => {
              e.dataTransfer?.setData('application/x-circuit-piece', item.type);
              e.dataTransfer?.setData('text/plain', item.type);
            }}
            onclick={() => onSelectPiece(item.type)}
            title={item.desc}
          >
            {#if item.type === 'prim:nmos' || item.type === 'prim:pmos'}
              {@const isP = item.type === 'prim:pmos'}
              <span class="mos-rect-icon" class:mos-p={isP} aria-hidden="true">
                <svg viewBox="0 0 36 28" width="34" height="26">
                  <rect
                    x="2"
                    y="2"
                    width="32"
                    height="24"
                    rx="4"
                    fill="currentColor"
                    fill-opacity="0.12"
                    stroke="currentColor"
                    stroke-width="1.6"
                  />
                  {#if isP}
                    <line
                      x1="2"
                      y1="14"
                      x2="7.5"
                      y2="14"
                      stroke="currentColor"
                      stroke-width="1.5"
                    />
                    <circle
                      cx="9.8"
                      cy="14"
                      r="2"
                      fill="none"
                      stroke="currentColor"
                      stroke-width="1.4"
                    />
                  {:else}
                    <line
                      x1="2"
                      y1="14"
                      x2="12.5"
                      y2="14"
                      stroke="currentColor"
                      stroke-width="1.5"
                    />
                  {/if}
                  <line
                    x1="12.5"
                    y1="8"
                    x2="12.5"
                    y2="20"
                    stroke="currentColor"
                    stroke-width="1.5"
                  />
                  <line
                    x1="16"
                    y1="6.5"
                    x2="16"
                    y2="21.5"
                    stroke="currentColor"
                    stroke-width="1.8"
                  />
                  <polyline
                    points="16,8.5 21,8.5 21,2"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="1.4"
                  />
                  <polyline
                    points="16,19.5 21,19.5 21,26"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="1.4"
                  />
                  <text
                    x="27.5"
                    y="17.5"
                    text-anchor="middle"
                    font-size="9.5"
                    font-weight="800"
                    fill="currentColor">{isP ? 'P' : 'N'}</text
                  >
                </svg>
              </span>
            {:else}
              <span class="item-icon">{item.icon}</span>
            {/if}
            <span class="item-text-col">
              <span class="item-name">{item.name}</span>
              {#if item.subDesc}
                <span class="item-subdesc">{item.subDesc}</span>
              {/if}
            </span>
          </button>
        {/each}
      </div>
    </div>

    <div class="category">
      <h3 class="category-title">{t.catBuses}</h3>
      <div class="items-grid">
        {#each buses as item}
          <button
            type="button"
            class="item-card"
            draggable="true"
            ondragstart={(e) => {
              e.dataTransfer?.setData('application/x-circuit-piece', item.type);
              e.dataTransfer?.setData('text/plain', item.type);
            }}
            onclick={() => onSelectPiece(item.type)}
            title={item.desc}
          >
            <span class="item-icon">{item.icon}</span>
            <span class="item-name">{item.name}</span>
          </button>
        {/each}
      </div>
    </div>
  </div>
</aside>

<style>
  .palette {
    width: 220px;
    background-color: var(--card-bg, #1e293b);
    border-right: 1px solid var(--border-color, #334155);
    display: flex;
    flex-direction: column;
    user-select: none;
    z-index: 5;
    overflow-y: auto;
  }

  .palette-header {
    padding: 0.85rem 1rem;
    border-bottom: 1px solid var(--border-color, #334155);
  }

  .palette-title {
    font-size: 0.85rem;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    color: var(--text-muted, #94a3b8);
    margin: 0;
  }

  .palette-content {
    padding: 1rem 0.75rem;
    display: flex;
    flex-direction: column;
    gap: 1.25rem;
  }

  .category-title {
    font-size: 0.8rem;
    font-weight: 600;
    color: var(--text-muted, #94a3b8);
    margin: 0 0 0.5rem 0.25rem;
  }

  .items-grid {
    display: flex;
    flex-direction: column;
    gap: 0.4rem;
  }

  .item-card {
    display: flex;
    align-items: center;
    gap: 0.65rem;
    padding: 0.55rem 0.75rem;
    background: rgba(255, 255, 255, 0.04);
    border: 1px solid rgba(255, 255, 255, 0.06);
    border-radius: 8px;
    color: var(--text-color, #f1f1f1);
    cursor: grab;
    user-select: none;
    text-align: left;
    transition: all 0.15s ease;
  }

  .item-card:active {
    cursor: grabbing;
  }

  .item-card:hover {
    background: rgba(255, 255, 255, 0.1);
    border-color: rgba(255, 255, 255, 0.15);
    transform: translateX(3px);
  }

  .item-icon {
    font-size: 1.1rem;
    width: 28px;
    height: 28px;
    display: flex;
    align-items: center;
    justify-content: center;
    background: rgba(0, 0, 0, 0.35);
    border-radius: 6px;
    font-weight: 800;
    color: var(--accent-color, #38bdf8);
  }

  .item-name {
    font-size: 0.85rem;
    font-weight: 500;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .item-card-chip {
    background: var(--chip-bg, rgba(255, 255, 255, 0.04));
    border-color: var(--chip-border, rgba(255, 255, 255, 0.2));
  }

  .item-card-chip:hover {
    border-color: var(--chip-border, rgba(255, 255, 255, 0.4));
    box-shadow: 0 0 10px rgba(0, 0, 0, 0.4);
  }

  .chip-badge {
    font-size: 0.65rem;
    font-weight: 800;
    padding: 0.2rem 0.45rem;
    border-radius: 4px;
    color: #ffffff;
    min-width: 32px;
    text-align: center;
    letter-spacing: 0.03em;
  }

  .item-card-custom {
    border-left: 3px solid #38bdf8;
  }

  .item-card-nmos {
    border-color: rgba(56, 189, 248, 0.3);
  }

  .item-card-pmos {
    border-color: rgba(192, 132, 252, 0.3);
  }

  .mos-rect-icon {
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    color: #38bdf8;
  }

  .mos-rect-icon.mos-p {
    color: #c084fc;
  }

  .item-text-col {
    display: flex;
    flex-direction: column;
    min-width: 0;
    gap: 1px;
  }

  .item-subdesc {
    font-size: 0.7rem;
    font-weight: 600;
    color: var(--text-muted, #94a3b8);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
</style>
