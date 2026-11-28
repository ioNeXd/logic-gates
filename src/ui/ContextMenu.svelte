<script lang="ts">
  import type { Translations } from '../i18n';

  interface Props {
    t: Translations;
    x: number;
    y: number;
    selectedCount: number;
    hasCompInstance: boolean;
    hasSwitchOrClock: boolean;
    hasInputToggleOrButton?: boolean;
    canToggleBitGroup?: boolean;
    hasExistingBitGroup?: boolean;
    wireSelected?: boolean;
    pinWiresCount?: number;
    onEditLabel?: () => void;
    onSetCarry?: () => void;
    onRotate: () => void;
    onDuplicate: () => void;
    onDelete: () => void;
    onDisconnectWire?: () => void;
    onDisconnectPinWires?: () => void;
    onOpenComponent?: () => void;
    onToggleState?: () => void;
    onToggleInputType?: () => void;
    onToggleBitGroup?: () => void;
    onUndo: () => void;
    onRedo: () => void;
    onResetZoom: () => void;
    onSelectAll: () => void;
    onClose: () => void;
  }

  let {
    t,
    x,
    y,
    selectedCount,
    hasCompInstance,
    hasSwitchOrClock,
    hasInputToggleOrButton = false,
    canToggleBitGroup = false,
    hasExistingBitGroup = false,
    wireSelected = false,
    pinWiresCount = 0,
    onEditLabel,
    onSetCarry,
    onRotate,
    onDuplicate,
    onDelete,
    onDisconnectWire,
    onDisconnectPinWires,
    onOpenComponent,
    onToggleState,
    onToggleInputType,
    onToggleBitGroup,
    onUndo,
    onRedo,
    onResetZoom,
    onSelectAll,
    onClose
  }: Props = $props();

  let adjustedX = $derived.by(() => {
    if (typeof window === 'undefined') return x;
    const menuWidth = 220;
    return x + menuWidth > window.innerWidth ? Math.max(10, window.innerWidth - menuWidth - 10) : x;
  });

  let adjustedY = $derived.by(() => {
    if (typeof window === 'undefined') return y;
    const menuHeight = 280;
    return y + menuHeight > window.innerHeight
      ? Math.max(10, window.innerHeight - menuHeight - 10)
      : y;
  });

  function handleAction(action: () => void) {
    action();
    onClose();
  }
</script>

<div
  class="context-menu-backdrop"
  onclick={onClose}
  oncontextmenu={(e) => {
    e.preventDefault();
    onClose();
  }}
  onkeydown={(e) => {
    if (e.key === 'Escape') onClose();
  }}
  role="presentation"
>
  <!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
  <div
    class="context-menu"
    style="left: {adjustedX}px; top: {adjustedY}px;"
    onclick={(e) => e.stopPropagation()}
    onkeydown={(e) => e.stopPropagation()}
    role="menu"
    tabindex="-1"
  >
    {#if wireSelected}
      <button
        type="button"
        class="menu-item danger"
        onclick={() => handleAction(onDisconnectWire!)}
      >
        <span class="icon">✂️</span>
        <span class="label">{t.ctxDisconnectWire}</span>
        <span class="shortcut">Del</span>
      </button>

      <div class="menu-divider"></div>
    {/if}

    {#if pinWiresCount > 0}
      <button
        type="button"
        class="menu-item danger"
        onclick={() => handleAction(onDisconnectPinWires!)}
      >
        <span class="icon">✂️</span>
        <span class="label">{t.ctxDisconnectPinWires} ({pinWiresCount})</span>
      </button>

      <div class="menu-divider"></div>
    {/if}

    {#if selectedCount > 0}
      <div class="menu-section-header">
        {selectedCount === 1 ? '1 item selecionado' : `${selectedCount} itens selecionados`}
      </div>

      <button type="button" class="menu-item" onclick={() => handleAction(onRotate)}>
        <span class="icon">🔄</span>
        <span class="label">{t.ctxRotate}</span>
        <span class="shortcut">R</span>
      </button>

      <button type="button" class="menu-item" onclick={() => handleAction(onDuplicate)}>
        <span class="icon">📋</span>
        <span class="label">{t.ctxDuplicate}</span>
        <span class="shortcut">Ctrl+D</span>
      </button>

      {#if onEditLabel}
        <button type="button" class="menu-item" onclick={() => handleAction(onEditLabel)}>
          <span class="icon">🏷️</span>
          <span class="label">{t.ctxEditLabel}</span>
        </button>
      {/if}

      {#if onSetCarry}
        <button type="button" class="menu-item" onclick={() => handleAction(onSetCarry)}>
          <span class="icon">⚡</span>
          <span class="label">{t.ctxSetCarry}</span>
        </button>
      {/if}

      {#if hasSwitchOrClock && onToggleState}
        <button type="button" class="menu-item" onclick={() => handleAction(onToggleState)}>
          <span class="icon">⚡</span>
          <span class="label">{t.ctxToggleState}</span>
        </button>
      {/if}

      {#if hasInputToggleOrButton && onToggleInputType}
        <button type="button" class="menu-item" onclick={() => handleAction(onToggleInputType)}>
          <span class="icon">🔘</span>
          <span class="label">{t.ctxToggleInputType}</span>
        </button>
      {/if}

      {#if canToggleBitGroup && onToggleBitGroup}
        <button type="button" class="menu-item" onclick={() => handleAction(onToggleBitGroup)}>
          <span class="icon">🔢</span>
          <span class="label"
            >{hasExistingBitGroup ? t.ctxUngroupBitGroup : t.ctxToggleBitGroup}</span
          >
        </button>
      {/if}

      {#if hasCompInstance && onOpenComponent}
        <button type="button" class="menu-item" onclick={() => handleAction(onOpenComponent)}>
          <span class="icon">🔍</span>
          <span class="label">{t.ctxOpenComponent}</span>
        </button>
      {/if}

      <button type="button" class="menu-item danger" onclick={() => handleAction(onDelete)}>
        <span class="icon">🗑️</span>
        <span class="label">{t.ctxDelete}</span>
        <span class="shortcut">Del</span>
      </button>

      <div class="menu-divider"></div>
    {/if}

    <button type="button" class="menu-item" onclick={() => handleAction(onUndo)}>
      <span class="icon">↩️</span>
      <span class="label">{t.ctxUndo}</span>
      <span class="shortcut">Ctrl+Z</span>
    </button>

    <button type="button" class="menu-item" onclick={() => handleAction(onRedo)}>
      <span class="icon">↪️</span>
      <span class="label">{t.ctxRedo}</span>
      <span class="shortcut">Ctrl+Y</span>
    </button>

    <button type="button" class="menu-item" onclick={() => handleAction(onSelectAll)}>
      <span class="icon">◻️</span>
      <span class="label">{t.ctxSelectAll}</span>
      <span class="shortcut">Ctrl+A</span>
    </button>

    <div class="menu-divider"></div>

    <button type="button" class="menu-item" onclick={() => handleAction(onResetZoom)}>
      <span class="icon">🎯</span>
      <span class="label">{t.ctxResetZoom}</span>
    </button>
  </div>
</div>

<style>
  .context-menu-backdrop {
    position: fixed;
    inset: 0;
    z-index: 9999;
    background: transparent;
  }

  .context-menu {
    position: fixed;
    min-width: 210px;
    background: var(--card-bg, #131826);
    border: 1px solid var(--border-color, #263049);
    border-radius: 10px;
    box-shadow:
      0 10px 25px -5px rgba(0, 0, 0, 0.6),
      0 8px 10px -6px rgba(0, 0, 0, 0.4);
    padding: 0.35rem;
    display: flex;
    flex-direction: column;
    gap: 0.15rem;
    animation: menu-appear 0.12s ease-out;
    user-select: none;
  }

  @keyframes menu-appear {
    from {
      opacity: 0;
      transform: scale(0.95);
    }
    to {
      opacity: 1;
      transform: scale(1);
    }
  }

  .menu-section-header {
    font-size: 0.72rem;
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    color: var(--text-muted, #7f8bab);
    padding: 0.35rem 0.6rem 0.2rem;
  }

  .menu-item {
    display: flex;
    align-items: center;
    gap: 0.6rem;
    width: 100%;
    padding: 0.45rem 0.65rem;
    border: none;
    background: transparent;
    border-radius: 6px;
    color: var(--text-color, #dbe2f2);
    font-size: 0.85rem;
    text-align: left;
    cursor: pointer;
    transition: background-color 0.1s ease;
  }

  .menu-item:hover {
    background: var(--card-hover, #1b2236);
  }

  .menu-item.danger {
    color: var(--danger-color, #ff4d6a);
  }

  .menu-item.danger:hover {
    background: rgba(255, 77, 106, 0.15);
  }

  .icon {
    font-size: 0.95rem;
    width: 18px;
    text-align: center;
  }

  .label {
    flex: 1;
  }

  .shortcut {
    font-size: 0.72rem;
    color: var(--text-muted, #7f8bab);
    font-family: ui-monospace, SFMono-Regular, monospace;
    background: rgba(255, 255, 255, 0.05);
    padding: 0.1rem 0.3rem;
    border-radius: 4px;
  }

  .menu-divider {
    height: 1px;
    background: var(--border-color, #263049);
    margin: 0.3rem 0;
  }
</style>
