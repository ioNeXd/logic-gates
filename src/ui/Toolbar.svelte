<script lang="ts">
  import type { Translations } from '../i18n';
  import type { Locale, LocaleMeta } from '../i18n';

  interface Props {
    t: Translations;
    currentLocale: Locale;
    availableLocales: LocaleMeta[];
    circuitName: string;
    isPlaying: boolean;
    clockFrequency?: number;
    canUndo: boolean;
    canRedo: boolean;
    breadcrumbs?: string[];
    onNavigateBreadcrumb?: (index: number) => void;
    onTogglePlay: () => void;
    onStep: () => void;
    onChangeClockFrequency?: (freq: number) => void;
    onResetZoom: () => void;
    onUndo: () => void;
    onRedo: () => void;
    onRotate: () => void;
    onDelete: () => void;
    onSave: () => void;
    onLoad: () => void;
    onClear: () => void;
    onShareUrl?: () => void;
    onToggleLogicAnalyzer?: () => void;
    onToggleZenMode?: () => void;
    isLogicAnalyzerOpen?: boolean;
    isZenMode?: boolean;
    onOpenSettings: () => void;
    onOpenTemplatesGallery?: () => void;
    onLoadTemplate?: () => void;
    onOpenCreateComponent?: () => void;
    onOpenTruthTable?: () => void;
    onChangeLocale: (loc: Locale) => void;
    onUpdateName: (name: string) => void;
  }

  let {
    t,
    currentLocale,
    availableLocales,
    circuitName,
    isPlaying,
    clockFrequency = 1,
    canUndo,
    canRedo,
    breadcrumbs = [],
    onNavigateBreadcrumb,
    onTogglePlay,
    onStep,
    onChangeClockFrequency,
    onResetZoom,
    onUndo,
    onRedo,
    onRotate,
    onDelete,
    onSave,
    onLoad,
    onClear,
    onShareUrl,
    onToggleLogicAnalyzer,
    onToggleZenMode,
    isLogicAnalyzerOpen = false,
    isZenMode = false,
    onOpenSettings,
    onOpenTemplatesGallery,
    onLoadTemplate,
    onOpenCreateComponent,
    onOpenTruthTable,
    onChangeLocale,
    onUpdateName
  }: Props = $props();

  let isEditingName = $state(false);
  let editValue = $state('');

  function startEdit() {
    editValue = circuitName;
    isEditingName = true;
  }

  function commitEdit() {
    if (editValue.trim()) {
      onUpdateName(editValue.trim());
    }
    isEditingName = false;
  }
</script>

<header class="toolbar">
  <!-- Left: Circuit Identity -->
  <div class="left-section">
    <div class="logo">
      <span class="logo-icon">⚡</span>
      <span class="logo-text">LogicLab</span>
    </div>

    <div class="circuit-title-container">
      {#if breadcrumbs.length > 1}
        <div class="breadcrumbs">
          {#each breadcrumbs as crumb, idx}
            {#if idx > 0}
              <span class="crumb-separator">/</span>
            {/if}
            <button
              type="button"
              class="crumb-btn"
              class:active={idx === breadcrumbs.length - 1}
              onclick={() => onNavigateBreadcrumb?.(idx)}
            >
              {crumb}
            </button>
          {/each}
        </div>
      {:else if isEditingName}
        <input
          class="name-input"
          bind:value={editValue}
          onblur={commitEdit}
          onkeydown={(e) => {
            if (e.key === 'Enter') commitEdit();
            if (e.key === 'Escape') isEditingName = false;
          }}
          aria-label="Edit Circuit Name"
        />
      {:else}
        <button type="button" class="name-button" onclick={startEdit} title="Click to rename">
          {circuitName}
          <span class="edit-icon">✎</span>
        </button>
      {/if}
    </div>
  </div>

  <!-- Center: Simulation Controls -->
  <div class="center-section">
    <button
      type="button"
      class="btn-play"
      class:active={isPlaying}
      onclick={onTogglePlay}
      title={isPlaying ? t.pause : t.play}
    >
      {#if isPlaying}
        ⏸ {t.pause}
      {:else}
        ▶ {t.play}
      {/if}
    </button>

    <button type="button" class="btn-icon" onclick={onStep} disabled={isPlaying} title={t.step}>
      ⏭
    </button>

    <div class="clock-speed-group" title={t.clockFrequency}>
      <span class="speed-icon">⏱️</span>
      <select
        class="speed-select"
        value={clockFrequency}
        onchange={(e) => onChangeClockFrequency?.(Number((e.target as HTMLSelectElement).value))}
        aria-label={t.clockFrequency}
      >
        <option value={0.5}>0.5 Hz</option>
        <option value={1}>1 Hz</option>
        <option value={2}>2 Hz</option>
        <option value={4}>4 Hz</option>
        <option value={8}>8 Hz</option>
      </select>
    </div>

    <div class="divider"></div>

    <button type="button" class="btn-icon" onclick={onUndo} disabled={!canUndo} title={t.undo}>
      ↩
    </button>

    <button type="button" class="btn-icon" onclick={onRedo} disabled={!canRedo} title={t.redo}>
      ↪
    </button>

    <button type="button" class="btn-icon" onclick={onRotate} title={t.rotate}> ↻ </button>

    <button type="button" class="btn-icon btn-danger" onclick={onDelete} title={t.delete}>
      🗑
    </button>
  </div>

  <!-- Right: Storage, Templates, Settings, Languages -->
  <div class="right-section">
    <button
      type="button"
      class="btn-action"
      onclick={onOpenCreateComponent}
      title="Empacotar como Componente"
    >
      📦 Empacotar
    </button>

    <button type="button" class="btn-action" onclick={onOpenTruthTable} title="Ver Tabela Verdade">
      📊 Tabela Verdade
    </button>

    <button
      type="button"
      class="btn-secondary"
      onclick={onOpenTemplatesGallery}
      title="Galeria de Templates"
    >
      📚 {currentLocale === 'pt-BR' ? 'Templates' : 'Templates'}
    </button>

    <button
      type="button"
      class="btn-action"
      class:active={isLogicAnalyzerOpen}
      onclick={onToggleLogicAnalyzer}
      title={t.logicAnalyzer}
    >
      📈 {currentLocale === 'pt-BR' ? 'Osciloscópio' : 'Analyzer'}
    </button>

    <button type="button" class="btn-icon" onclick={onShareUrl} title={t.shareUrl}> 🔗 </button>

    <button
      type="button"
      class="btn-icon"
      class:active={isZenMode}
      onclick={onToggleZenMode}
      title={t.zenMode}
    >
      🔲
    </button>

    <button type="button" class="btn-icon" onclick={onSave} title={t.save}> 💾 </button>

    <button type="button" class="btn-icon" onclick={onLoad} title={t.load}> 📂 </button>

    <button type="button" class="btn-icon" onclick={onClear} title={t.clear}> ⌫ </button>

    <button type="button" class="btn-icon" onclick={onResetZoom} title={t.resetZoom}> 🔍 </button>

    <button type="button" class="btn-icon" onclick={onOpenSettings} title={t.settings}> ⚙️ </button>

    <div class="lang-selector">
      {#each availableLocales as loc}
        <button
          type="button"
          class:active={currentLocale === loc.code}
          onclick={() => onChangeLocale(loc.code)}
          title={loc.label}
        >
          {loc.flag}
        </button>
      {/each}
    </div>
  </div>
</header>

<style>
  .toolbar {
    height: 52px;
    background-color: var(--card-bg, #1e293b);
    border-bottom: 1px solid var(--border-color, #334155);
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0 1rem;
    gap: 1rem;
    user-select: none;
    z-index: 10;
  }

  .left-section,
  .center-section,
  .right-section {
    display: flex;
    align-items: center;
    gap: 0.5rem;
  }

  .logo {
    display: flex;
    align-items: center;
    gap: 0.35rem;
    font-weight: 800;
    font-size: 1.1rem;
    color: var(--accent-color, #38bdf8);
    margin-right: 0.75rem;
  }

  .name-button {
    background: transparent;
    border: 1px solid transparent;
    color: var(--text-color, #f1f1f1);
    font-weight: 600;
    font-size: 0.95rem;
    padding: 0.3rem 0.65rem;
    border-radius: 8px;
    cursor: pointer;
    display: flex;
    align-items: center;
    gap: 0.35rem;
  }

  .name-button:hover {
    background: rgba(255, 255, 255, 0.08);
  }

  .edit-icon {
    font-size: 0.75rem;
    opacity: 0.6;
  }

  .name-input {
    background: var(--bg-color, #0b0f19);
    border: 1px solid var(--accent-color, #3b82f6);
    color: var(--text-color, #dbe2f2);
    font-weight: 600;
    padding: 0.3rem 0.65rem;
    border-radius: 8px;
    font-size: 0.95rem;
    outline: none;
  }

  .btn-play {
    background: var(--success-color, #22e07a);
    color: #0b0f19;
    border: none;
    border-radius: 18px;
    padding: 0.4rem 1rem;
    font-weight: 700;
    font-size: 0.875rem;
    cursor: pointer;
    display: flex;
    align-items: center;
    gap: 0.35rem;
    transition: all 0.15s ease;
  }

  .btn-play.active {
    background: var(--warning-color, #ffc61a);
    color: #0b0f19;
  }

  .btn-play:hover {
    filter: brightness(1.1);
    transform: scale(1.02);
  }

  .btn-icon {
    background: rgba(255, 255, 255, 0.07);
    border: 1px solid transparent;
    color: var(--text-color, #f1f1f1);
    border-radius: 18px;
    padding: 0.35rem 0.75rem;
    font-size: 0.9rem;
    cursor: pointer;
    transition: all 0.15s ease;
  }

  .clock-speed-group {
    display: flex;
    align-items: center;
    gap: 0.25rem;
    background: rgba(255, 255, 255, 0.08);
    border: 1px solid rgba(255, 255, 255, 0.12);
    border-radius: 18px;
    padding: 0.2rem 0.5rem;
  }

  .speed-icon {
    font-size: 0.8rem;
    line-height: 1;
  }

  .speed-select {
    background: transparent;
    border: none;
    color: var(--text-color, #f1f1f1);
    font-size: 0.8rem;
    font-weight: 600;
    cursor: pointer;
    outline: none;
  }

  .speed-select option {
    background: var(--card-bg, #131826);
    color: var(--text-color, #dbe2f2);
  }

  .btn-icon:disabled {
    opacity: 0.3;
    cursor: not-allowed;
  }

  .btn-icon:not(:disabled):hover {
    background: rgba(255, 255, 255, 0.15);
  }

  .btn-danger:not(:disabled):hover {
    background: rgba(255, 77, 106, 0.2);
    color: var(--danger-color, #ff4d6a);
  }

  .btn-secondary {
    background: rgba(255, 255, 255, 0.08);
    border: 1px solid transparent;
    color: var(--text-color, #f1f1f1);
    padding: 0.35rem 0.85rem;
    font-size: 0.85rem;
    font-weight: 600;
    border-radius: 18px;
    cursor: pointer;
    transition: all 0.15s ease;
  }

  .btn-secondary:hover {
    background: rgba(255, 255, 255, 0.16);
  }

  .btn-action {
    background: rgba(59, 130, 246, 0.15);
    border: 1px solid rgba(59, 130, 246, 0.35);
    color: var(--accent-color, #3b82f6);
    padding: 0.35rem 0.85rem;
    font-size: 0.85rem;
    font-weight: 600;
    border-radius: 18px;
    cursor: pointer;
    transition: all 0.15s ease;
  }

  .btn-action:hover {
    background: var(--accent-color, #3b82f6);
    color: #0b0f19;
  }

  .btn-action.active {
    background: var(--accent-color, #3b82f6);
    color: #ffffff;
  }

  .btn-icon.active {
    background: rgba(59, 130, 246, 0.4);
    outline: 2px solid var(--accent-color, #3b82f6);
  }

  .breadcrumbs {
    display: flex;
    align-items: center;
    gap: 0.35rem;
    font-size: 0.9rem;
    font-weight: 600;
  }

  .crumb-separator {
    color: var(--text-muted, #aaaaaa);
    opacity: 0.5;
  }

  .crumb-btn {
    background: transparent;
    border: none;
    color: var(--text-muted, #aaaaaa);
    cursor: pointer;
    padding: 0.2rem 0.4rem;
    border-radius: 4px;
    font-weight: 600;
  }

  .crumb-btn:hover {
    color: var(--text-color, #f1f1f1);
    background: rgba(255, 255, 255, 0.08);
  }

  .crumb-btn.active {
    color: var(--accent-color, #38bdf8);
  }

  .divider {
    width: 1px;
    height: 20px;
    background: var(--border-color, #334155);
    margin: 0 0.25rem;
  }

  .lang-selector {
    display: flex;
    gap: 0.2rem;
    background: rgba(0, 0, 0, 0.2);
    padding: 2px;
    border-radius: 6px;
    border: 1px solid var(--border-color, #334155);
  }

  .lang-selector button {
    background: transparent;
    border: none;
    border-radius: 4px;
    padding: 0.2rem 0.4rem;
    font-size: 0.85rem;
    cursor: pointer;
  }

  .lang-selector button.active {
    background: rgba(255, 255, 255, 0.15);
  }
</style>
