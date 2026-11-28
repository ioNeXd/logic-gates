<script lang="ts">
  import type { Locale, Translations } from '../i18n';
  import { TEMPLATES_CATALOG, type TemplateDefinition } from '../templates';

  interface Props {
    t: Translations;
    currentLocale: Locale;
    onSelectTemplate: (tpl: TemplateDefinition) => void;
    onClose: () => void;
  }

  let { t, currentLocale, onSelectTemplate, onClose }: Props = $props();

  let activeTab = $state<number>(1); // Default to Level 1: Logic Gates

  const filteredTemplates = $derived(TEMPLATES_CATALOG.filter((tpl) => tpl.level === activeTab));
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
    aria-labelledby="templates-title"
    tabindex="-1"
  >
    <header class="modal-header">
      <div class="header-left">
        <span class="icon">📚</span>
        <h2 id="templates-title" class="title">
          {currentLocale === 'pt-BR' ? 'Galeria de Templates' : 'Templates Gallery'}
        </h2>
      </div>
      <button type="button" class="close-btn" onclick={onClose} aria-label={t.close}> ✕ </button>
    </header>

    <!-- Level Tabs -->
    <nav class="tabs-nav" aria-label="Template Levels">
      <button
        type="button"
        class="tab-btn"
        class:active={activeTab === 0}
        onclick={() => (activeTab = 0)}
      >
        {currentLocale === 'pt-BR' ? 'Nível 0: Fundamentos' : 'Level 0: Primitives'}
      </button>
      <button
        type="button"
        class="tab-btn"
        class:active={activeTab === 1}
        onclick={() => (activeTab = 1)}
      >
        {currentLocale === 'pt-BR' ? 'Nível 1: Portas Lógicas' : 'Level 1: Logic Gates'}
      </button>
      <button
        type="button"
        class="tab-btn"
        class:active={activeTab === 2}
        onclick={() => (activeTab = 2)}
      >
        {currentLocale === 'pt-BR' ? 'Nível 2: Aritmética & Soma' : 'Level 2: Arithmetic'}
      </button>
      <button
        type="button"
        class="tab-btn"
        class:active={activeTab === 3}
        onclick={() => (activeTab = 3)}
      >
        {currentLocale === 'pt-BR' ? 'Nível 3: Memória & Clock' : 'Level 3: Memory & Clock'}
      </button>
      <button
        type="button"
        class="tab-btn"
        class:active={activeTab === 4}
        onclick={() => (activeTab = 4)}
      >
        {currentLocale === 'pt-BR' ? 'Nível 4: Unidade Lógica (ALU)' : 'Level 4: Arithmetic (ALU)'}
      </button>
      <button
        type="button"
        class="tab-btn"
        class:active={activeTab === 5}
        onclick={() => (activeTab = 5)}
      >
        {currentLocale === 'pt-BR' ? 'Nível 5: Computador Mínimo (CPU)' : 'Level 5: Minimal CPU'}
      </button>
    </nav>

    <div class="modal-body">
      <div class="templates-grid">
        {#each filteredTemplates as tpl}
          <div class="template-card">
            <div class="card-header">
              <h3 class="card-title">{tpl.name[currentLocale]}</h3>
              <span class="level-badge">Nível {tpl.level}</span>
            </div>

            <p class="card-summary">{tpl.summary[currentLocale]}</p>

            <div class="observe-box">
              <span class="observe-label"
                >💡 {currentLocale === 'pt-BR' ? 'O que observar:' : 'What to observe:'}</span
              >
              <p class="observe-text">{tpl.whatToObserve[currentLocale]}</p>
            </div>

            <div class="card-footer">
              <span class="pieces-count">
                {tpl.circuit.instances.length}
                {currentLocale === 'pt-BR' ? 'peças' : 'components'} · {tpl.circuit.wires.length}
                {currentLocale === 'pt-BR' ? 'fios' : 'wires'}
              </span>
              <button
                type="button"
                class="btn-open"
                onclick={() => {
                  onSelectTemplate(tpl);
                  onClose();
                }}
              >
                {currentLocale === 'pt-BR' ? 'Abrir no Canvas ➔' : 'Open in Canvas ➔'}
              </button>
            </div>
          </div>
        {/each}
      </div>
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
    background: rgba(0, 0, 0, 0.75);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 50;
    backdrop-filter: blur(4px);
  }

  .modal-card {
    background: var(--card-bg, #131826);
    border: 1px solid var(--border-color, #263049);
    border-radius: 12px;
    width: 92%;
    max-width: 720px;
    max-height: 85vh;
    box-shadow: 0 20px 40px rgba(0, 0, 0, 0.6);
    display: flex;
    flex-direction: column;
    overflow: hidden;
  }

  .modal-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 1.1rem 1.4rem;
    border-bottom: 1px solid var(--border-color, #263049);
  }

  .header-left {
    display: flex;
    align-items: center;
    gap: 0.5rem;
  }

  .icon {
    font-size: 1.25rem;
  }

  .title {
    font-size: 1.15rem;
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
  }

  .tabs-nav {
    display: flex;
    background: var(--bg-color, #0b0f19);
    border-bottom: 1px solid var(--border-color, #263049);
    padding: 0 1rem;
    gap: 0.5rem;
  }

  .tab-btn {
    background: transparent;
    border: none;
    border-bottom: 2px solid transparent;
    color: var(--text-muted, #7f8bab);
    font-size: 0.875rem;
    font-weight: 600;
    padding: 0.75rem 0.85rem;
    cursor: pointer;
    transition: all 0.15s ease;
  }

  .tab-btn:hover {
    color: var(--text-color, #dbe2f2);
  }

  .tab-btn.active {
    color: var(--accent-color, #3b82f6);
    border-bottom-color: var(--accent-color, #3b82f6);
  }

  .modal-body {
    padding: 1.25rem;
    overflow-y: auto;
    flex: 1;
  }

  .templates-grid {
    display: flex;
    flex-direction: column;
    gap: 1rem;
  }

  .template-card {
    background: var(--card-hover, #1b2236);
    border: 1px solid var(--border-color, #263049);
    border-radius: 10px;
    padding: 1.1rem 1.25rem;
    display: flex;
    flex-direction: column;
    gap: 0.75rem;
    transition: border-color 0.15s ease;
  }

  .template-card:hover {
    border-color: var(--accent-color, #3b82f6);
  }

  .card-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
  }

  .card-title {
    font-size: 1.05rem;
    font-weight: 700;
    margin: 0;
    color: var(--text-color, #dbe2f2);
  }

  .level-badge {
    background: rgba(59, 130, 246, 0.15);
    color: var(--accent-color, #3b82f6);
    padding: 0.2rem 0.55rem;
    border-radius: 12px;
    font-size: 0.75rem;
    font-weight: 600;
  }

  .card-summary {
    font-size: 0.9rem;
    color: var(--text-muted, #7f8bab);
    margin: 0;
    line-height: 1.4;
  }

  .observe-box {
    background: rgba(255, 255, 255, 0.03);
    border-left: 3px solid var(--accent-color, #3b82f6);
    padding: 0.5rem 0.75rem;
    border-radius: 0 6px 6px 0;
  }

  .observe-label {
    display: block;
    font-size: 0.75rem;
    font-weight: 700;
    color: var(--accent-color, #3b82f6);
    margin-bottom: 0.15rem;
  }

  .observe-text {
    font-size: 0.825rem;
    color: var(--text-muted, #7f8bab);
    margin: 0;
    line-height: 1.35;
  }

  .card-footer {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-top: 0.25rem;
  }

  .pieces-count {
    font-size: 0.8rem;
    color: var(--text-muted, #7f8bab);
  }

  .btn-open {
    background: var(--accent-color, #3b82f6);
    color: #ffffff;
    border: none;
    border-radius: 16px;
    padding: 0.35rem 0.85rem;
    font-size: 0.825rem;
    font-weight: 700;
    cursor: pointer;
    transition: filter 0.15s ease;
  }

  .btn-open:hover {
    filter: brightness(1.15);
  }

  .modal-footer {
    padding: 0.85rem 1.4rem;
    border-top: 1px solid var(--border-color, #263049);
    display: flex;
    justify-content: flex-end;
  }

  .btn-primary {
    background: var(--card-hover, #1b2236);
    color: var(--text-color, #dbe2f2);
    border: 1px solid var(--border-color, #263049);
    border-radius: 18px;
    padding: 0.4rem 1.25rem;
    font-weight: 600;
    font-size: 0.875rem;
    cursor: pointer;
  }

  .btn-primary:hover {
    filter: brightness(1.15);
  }
</style>
