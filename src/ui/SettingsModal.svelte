<script lang="ts">
  import type { Translations } from '../i18n';
  import type { CanvasThemeMode, GridStyle } from './canvas/renderer';

  interface Props {
    t: Translations;
    theme: CanvasThemeMode;
    gridStyle: GridStyle;
    onChangeTheme: (theme: CanvasThemeMode) => void;
    onChangeGrid: (style: GridStyle) => void;
    onClose: () => void;
  }

  let { t, theme, gridStyle, onChangeTheme, onChangeGrid, onClose }: Props = $props();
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
    onkeydown={(e) => e.stopPropagation()}
    role="dialog"
    aria-labelledby="modal-title"
    tabindex="-1"
  >
    <header class="modal-header">
      <h2 id="modal-title" class="title">{t.settingsTitle}</h2>
      <button type="button" class="close-btn" onclick={onClose} aria-label={t.close}> ✕ </button>
    </header>

    <div class="modal-body">
      <!-- Theme Selection -->
      <section class="section">
        <h3 class="section-title">{t.themeTitle}</h3>
        <div class="options-group">
          <button
            type="button"
            class="option-btn"
            class:active={theme === 'dark'}
            onclick={() => onChangeTheme('dark')}
          >
            🌙 {t.themeDark}
          </button>
          <button
            type="button"
            class="option-btn"
            class:active={theme === 'light'}
            onclick={() => onChangeTheme('light')}
          >
            ☀️ {t.themeLight}
          </button>
          <button
            type="button"
            class="option-btn"
            class:active={theme === 'blueprint'}
            onclick={() => onChangeTheme('blueprint')}
          >
            📐 {t.themeBlueprint}
          </button>
        </div>
      </section>

      <!-- Grid Selection -->
      <section class="section">
        <h3 class="section-title">{t.gridTitle}</h3>
        <div class="options-group">
          <button
            type="button"
            class="option-btn"
            class:active={gridStyle === 'dots'}
            onclick={() => onChangeGrid('dots')}
          >
            :: {t.gridDots}
          </button>
          <button
            type="button"
            class="option-btn"
            class:active={gridStyle === 'grid'}
            onclick={() => onChangeGrid('grid')}
          >
            ⊞ {t.gridLines}
          </button>
          <button
            type="button"
            class="option-btn"
            class:active={gridStyle === 'none'}
            onclick={() => onChangeGrid('none')}
          >
            ∅ {t.gridNone}
          </button>
        </div>
      </section>
    </div>

    <footer class="modal-footer">
      <button type="button" class="btn-primary" onclick={onClose}>
        {t.close}
      </button>
    </footer>
  </div>
</div>

<style>
  .modal-backdrop {
    position: fixed;
    inset: 0;
    background: rgba(0, 0, 0, 0.6);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 50;
    backdrop-filter: blur(2px);
  }

  .modal-card {
    background: var(--card-bg, #131826);
    border: 1px solid var(--border-color, #263049);
    border-radius: 8px;
    width: 90%;
    max-width: 440px;
    box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.4);
    display: flex;
    flex-direction: column;
    overflow: hidden;
  }

  .modal-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 1rem 1.25rem;
    border-bottom: 1px solid var(--border-color, #263049);
  }

  .title {
    font-size: 1.1rem;
    font-weight: 700;
    margin: 0;
    color: var(--text-color, #dbe2f2);
  }

  .close-btn {
    background: transparent;
    border: none;
    color: var(--text-muted, #7f8bab);
    font-size: 1.1rem;
    cursor: pointer;
    padding: 0.25rem;
    border-radius: 4px;
  }

  .close-btn:hover {
    color: var(--text-color, #dbe2f2);
  }

  .modal-body {
    padding: 1.25rem;
    display: flex;
    flex-direction: column;
    gap: 1.5rem;
  }

  .section-title {
    font-size: 0.85rem;
    font-weight: 600;
    color: var(--text-muted, #7f8bab);
    margin: 0 0 0.5rem 0;
    text-transform: uppercase;
    letter-spacing: 0.05em;
  }

  .options-group {
    display: flex;
    flex-direction: column;
    gap: 0.4rem;
  }

  .option-btn {
    text-align: left;
    padding: 0.55rem 0.85rem;
    background: rgba(255, 255, 255, 0.03);
    border: 1px solid var(--border-color, #263049);
    border-radius: 6px;
    color: var(--text-color, #dbe2f2);
    font-size: 0.9rem;
    font-weight: 500;
    cursor: pointer;
    transition: all 0.15s ease;
  }

  .option-btn:hover {
    background: rgba(255, 255, 255, 0.07);
    border-color: var(--accent-color, #3b82f6);
  }

  .option-btn.active {
    background: var(--accent-bg, rgba(59, 130, 246, 0.15));
    border-color: var(--accent-color, #3b82f6);
    color: var(--accent-color, #3b82f6);
    font-weight: 600;
  }

  .modal-footer {
    padding: 0.85rem 1.25rem;
    border-top: 1px solid var(--border-color, #263049);
    display: flex;
    justify-content: flex-end;
  }

  .btn-primary {
    background: var(--accent-color, #3b82f6);
    color: #ffffff;
    border: none;
    border-radius: 6px;
    padding: 0.4rem 1rem;
    font-weight: 600;
    font-size: 0.9rem;
    cursor: pointer;
  }
</style>
