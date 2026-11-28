<script lang="ts">
  import type { Translations } from '../i18n';
  import { isCarryOrReturnSignal } from './canvas/renderer';

  interface Props {
    t: Translations;
    initialLabel?: string;
    onSaveLabel: (label: string) => void;
    onClose: () => void;
  }

  let { t, initialLabel = '', onSaveLabel, onClose }: Props = $props();

  let labelValue = $state('');
  let inputRef = $state<HTMLInputElement | null>(null);

  $effect(() => {
    labelValue = initialLabel;
    setTimeout(() => inputRef?.focus(), 50);
  });

  const carryPresets = [
    { label: 'CIN', text: '⚡ CIN (Carry In)' },
    { label: 'COUT', text: '⚡ COUT (Carry Out)' },
    { label: 'Retorno', text: '⚡ Retorno / Resto' },
    { label: 'Overflow', text: '⚡ Overflow (V)' }
  ];

  const dataPresets = ['A0', 'A1', 'A2', 'A3', 'B0', 'B1', 'B2', 'B3', 'S0', 'S1', 'S2', 'S3'];
  const controlPresets = ['CLK', 'ENABLE', 'RESET', 'FLAG'];

  function handleSave() {
    onSaveLabel(labelValue.trim());
    onClose();
  }

  function handleClear() {
    onSaveLabel('');
    onClose();
  }

  function handleSelectPreset(preset: string) {
    labelValue = preset;
  }

  function handleKeyDown(e: KeyboardEvent) {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleSave();
    } else if (e.key === 'Escape') {
      onClose();
    }
  }
</script>

<div
  class="modal-backdrop"
  onclick={onClose}
  onkeydown={(e) => {
    if (e.key === 'Escape') onClose();
  }}
  role="presentation"
>
  <!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
  <div
    class="modal-card"
    onclick={(e) => e.stopPropagation()}
    onkeydown={handleKeyDown}
    role="dialog"
    aria-labelledby="edit-label-title"
    tabindex="-1"
  >
    <header class="modal-header">
      <h2 id="edit-label-title" class="title">🏷️ {t.labelModalTitle}</h2>
      <button type="button" class="close-btn" onclick={onClose} aria-label={t.close}> ✕ </button>
    </header>

    <div class="modal-body">
      <p class="desc">{t.labelModalDesc}</p>

      <div class="input-wrapper">
        <input
          bind:this={inputRef}
          type="text"
          class="label-input"
          class:is-carry={isCarryOrReturnSignal(labelValue)}
          bind:value={labelValue}
          placeholder={t.labelPlaceholder}
          maxlength="20"
        />
        {#if isCarryOrReturnSignal(labelValue)}
          <span class="carry-indicator-pill">⚡ CARRY / RETORNO</span>
        {/if}
      </div>

      <div class="presets-section">
        <span class="presets-title">{t.labelPresetsTitle}:</span>

        <!-- Carry / Return Presets -->
        <div class="preset-group">
          <span class="group-label">Status & Carry:</span>
          <div class="preset-chips">
            {#each carryPresets as cp}
              <button
                type="button"
                class="chip-btn carry-chip"
                class:active={labelValue === cp.label}
                onclick={() => handleSelectPreset(cp.label)}
              >
                {cp.text}
              </button>
            {/each}
          </div>
        </div>

        <!-- Data Bus Presets -->
        <div class="preset-group">
          <span class="group-label">Dados (Bits):</span>
          <div class="preset-chips">
            {#each dataPresets as dp}
              <button
                type="button"
                class="chip-btn"
                class:active={labelValue === dp}
                onclick={() => handleSelectPreset(dp)}
              >
                {dp}
              </button>
            {/each}
          </div>
        </div>

        <!-- Control Signals -->
        <div class="preset-group">
          <span class="group-label">Controle:</span>
          <div class="preset-chips">
            {#each controlPresets as ctrl}
              <button
                type="button"
                class="chip-btn"
                class:active={labelValue === ctrl}
                onclick={() => handleSelectPreset(ctrl)}
              >
                {ctrl}
              </button>
            {/each}
          </div>
        </div>
      </div>
    </div>

    <footer class="modal-footer">
      <button type="button" class="btn-clear" onclick={handleClear}>
        {t.clearLabel}
      </button>
      <div class="footer-actions">
        <button type="button" class="btn-secondary" onclick={onClose}>
          {t.cancel}
        </button>
        <button type="button" class="btn-primary" onclick={handleSave}>
          {t.saveLabel}
        </button>
      </div>
    </footer>
  </div>
</div>

<style>
  .modal-backdrop {
    position: fixed;
    inset: 0;
    background: rgba(11, 15, 25, 0.75);
    backdrop-filter: blur(4px);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 1000;
  }

  .modal-card {
    background: #131826;
    border: 1px solid #263049;
    border-radius: 12px;
    width: 440px;
    max-width: 92vw;
    box-shadow: 0 16px 36px rgba(0, 0, 0, 0.6);
    overflow: hidden;
    display: flex;
    flex-direction: column;
    animation: modalPop 0.16s ease-out;
  }

  @keyframes modalPop {
    from {
      opacity: 0;
      transform: scale(0.95);
    }
    to {
      opacity: 1;
      transform: scale(1);
    }
  }

  .modal-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0.9rem 1.2rem;
    border-bottom: 1px solid #263049;
    background: #0f1420;
  }

  .title {
    margin: 0;
    font-size: 1.05rem;
    font-weight: 700;
    color: #dbe2f2;
  }

  .close-btn {
    background: transparent;
    border: none;
    color: #7f8bab;
    font-size: 1.1rem;
    cursor: pointer;
    padding: 0.2rem 0.5rem;
    border-radius: 4px;
    transition: all 0.15s ease;
  }

  .close-btn:hover {
    color: #ffffff;
    background: #1b2236;
  }

  .modal-body {
    padding: 1.2rem;
    display: flex;
    flex-direction: column;
    gap: 1rem;
  }

  .desc {
    margin: 0;
    font-size: 0.85rem;
    color: #7f8bab;
    line-height: 1.4;
  }

  .input-wrapper {
    display: flex;
    flex-direction: column;
    gap: 0.4rem;
  }

  .label-input {
    width: 100%;
    box-sizing: border-box;
    padding: 0.65rem 0.85rem;
    background: #0b0f19;
    border: 1.5px solid #263049;
    border-radius: 6px;
    color: #dbe2f2;
    font-size: 1rem;
    font-family: inherit;
    font-weight: 600;
    transition: border-color 0.15s ease;
  }

  .label-input:focus {
    outline: none;
    border-color: #3b82f6;
  }

  .label-input.is-carry {
    border-color: #ffc61a;
    background: rgba(255, 198, 26, 0.05);
  }

  .carry-indicator-pill {
    align-self: flex-start;
    font-size: 0.72rem;
    font-weight: 700;
    letter-spacing: 0.04em;
    padding: 0.2rem 0.55rem;
    border-radius: 999px;
    background: rgba(255, 198, 26, 0.2);
    border: 1px solid #ffc61a;
    color: #ffc61a;
  }

  .presets-section {
    display: flex;
    flex-direction: column;
    gap: 0.65rem;
    background: #0b0f19;
    padding: 0.75rem;
    border-radius: 8px;
    border: 1px solid #1b2236;
  }

  .presets-title {
    font-size: 0.8rem;
    font-weight: 700;
    color: #7f8bab;
    text-transform: uppercase;
    letter-spacing: 0.05em;
  }

  .preset-group {
    display: flex;
    flex-direction: column;
    gap: 0.35rem;
  }

  .group-label {
    font-size: 0.75rem;
    color: #7f8bab;
  }

  .preset-chips {
    display: flex;
    flex-wrap: wrap;
    gap: 0.35rem;
  }

  .chip-btn {
    background: #1b2236;
    border: 1px solid #263049;
    border-radius: 4px;
    color: #dbe2f2;
    font-size: 0.76rem;
    font-weight: 600;
    padding: 0.25rem 0.55rem;
    cursor: pointer;
    transition: all 0.15s ease;
  }

  .chip-btn:hover {
    background: #263049;
    color: #ffffff;
    border-color: #3b82f6;
  }

  .chip-btn.active {
    background: #3b82f6;
    border-color: #3b82f6;
    color: #ffffff;
  }

  .chip-btn.carry-chip {
    border-color: rgba(255, 198, 26, 0.5);
    background: rgba(255, 198, 26, 0.1);
    color: #ffc61a;
  }

  .chip-btn.carry-chip:hover {
    background: rgba(255, 198, 26, 0.25);
    border-color: #ffc61a;
  }

  .chip-btn.carry-chip.active {
    background: #ffc61a;
    color: #0b0f19;
    border-color: #ffc61a;
  }

  .modal-footer {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0.85rem 1.2rem;
    border-top: 1px solid #263049;
    background: #0f1420;
  }

  .footer-actions {
    display: flex;
    align-items: center;
    gap: 0.5rem;
  }

  .btn-clear {
    background: transparent;
    border: 1px solid transparent;
    color: #ff4d6a;
    font-size: 0.82rem;
    font-weight: 600;
    padding: 0.45rem 0.75rem;
    border-radius: 6px;
    cursor: pointer;
    transition: all 0.15s ease;
  }

  .btn-clear:hover {
    background: rgba(255, 77, 106, 0.1);
    border-color: rgba(255, 77, 106, 0.3);
  }

  .btn-secondary {
    background: #1b2236;
    border: 1px solid #263049;
    color: #dbe2f2;
    font-size: 0.85rem;
    font-weight: 600;
    padding: 0.45rem 0.85rem;
    border-radius: 6px;
    cursor: pointer;
    transition: all 0.15s ease;
  }

  .btn-secondary:hover {
    background: #263049;
    color: #ffffff;
  }

  .btn-primary {
    background: #3b82f6;
    border: 1px solid #3b82f6;
    color: #ffffff;
    font-size: 0.85rem;
    font-weight: 600;
    padding: 0.45rem 0.95rem;
    border-radius: 6px;
    cursor: pointer;
    transition: all 0.15s ease;
  }

  .btn-primary:hover {
    background: #2563eb;
    border-color: #2563eb;
  }
</style>
