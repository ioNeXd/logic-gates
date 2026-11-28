<script lang="ts">
  import type { Translations } from '../i18n';
  import type { TruthTableResult } from '../engine';

  interface Props {
    t: Translations;
    componentName: string;
    table: TruthTableResult;
    onClose: () => void;
  }

  let { t, componentName, table, onClose }: Props = $props();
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
    aria-labelledby="tt-title"
    tabindex="-1"
  >
    <header class="modal-header">
      <h2 id="tt-title" class="title">📊 Tabela Verdade: {componentName}</h2>
      <button type="button" class="close-btn" onclick={onClose} aria-label={t.close}> ✕ </button>
    </header>

    <div class="modal-body">
      {#if table.rows.length === 0}
        <div class="empty-state">
          <p>
            Não há entradas ou saídas suficientes no circuito para calcular a tabela de verdade.
          </p>
          <span class="hint">Adicione chaves (como entradas) e LEDs (como saídas) para testar!</span
          >
        </div>
      {:else}
        <div class="table-wrapper">
          <table class="truth-table">
            <thead>
              <tr>
                {#each table.inputNames as inName}
                  <th class="th-in">{inName}</th>
                {/each}
                {#each table.outputNames as outName}
                  <th class="th-out">{outName}</th>
                {/each}
              </tr>
            </thead>
            <tbody>
              {#each table.rows as row}
                <tr>
                  {#each table.inputNames as inName}
                    <td class="td-val td-in">{row.inputs[inName] ?? '0'}</td>
                  {/each}
                  {#each table.outputNames as outName}
                    {@const val = row.outputs[outName] ?? 'Z'}
                    <td class="td-val td-out" class:val-1={val === '1'} class:val-0={val === '0'}>
                      {val}
                    </td>
                  {/each}
                </tr>
              {/each}
            </tbody>
          </table>
        </div>

        {#if table.isFullyResolved}
          <div class="resolved-badge">
            ✓ Circuito Combinacional Válido (Todas as saídas perfeitamente resolvidas em 0 e 1)
          </div>
        {/if}
      {/if}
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
    background: rgba(0, 0, 0, 0.7);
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
    width: 90%;
    max-width: 480px;
    box-shadow: 0 16px 32px rgba(0, 0, 0, 0.5);
    display: flex;
    flex-direction: column;
    overflow: hidden;
  }

  .modal-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 1.1rem 1.25rem;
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
  }

  .modal-body {
    padding: 1.25rem;
    display: flex;
    flex-direction: column;
    gap: 1rem;
    max-height: 60vh;
    overflow-y: auto;
  }

  .table-wrapper {
    overflow-x: auto;
    border: 1px solid var(--border-color, #263049);
    border-radius: 8px;
  }

  .truth-table {
    width: 100%;
    border-collapse: collapse;
    text-align: center;
    font-family: monospace;
    font-size: 0.95rem;
  }

  th {
    padding: 0.65rem;
    border-bottom: 2px solid var(--border-color, #263049);
    font-weight: 700;
  }

  .th-in {
    background: rgba(59, 130, 246, 0.12);
    color: var(--accent-color, #3b82f6);
  }

  .th-out {
    background: rgba(34, 224, 122, 0.12);
    color: var(--success-color, #22e07a);
  }

  td {
    padding: 0.55rem;
    border-bottom: 1px solid rgba(255, 255, 255, 0.05);
  }

  .td-val {
    font-weight: 600;
  }

  .td-in {
    color: var(--text-color, #dbe2f2);
  }

  .td-out {
    color: var(--text-muted, #7f8bab);
  }

  .val-1 {
    color: var(--success-color, #22e07a);
    font-weight: 800;
  }

  .val-0 {
    color: var(--text-muted, #7f8bab);
  }

  .resolved-badge {
    background: rgba(34, 224, 122, 0.15);
    color: var(--success-color, #22e07a);
    padding: 0.5rem 0.75rem;
    border-radius: 6px;
    font-size: 0.8rem;
    font-weight: 600;
    text-align: center;
  }

  .empty-state {
    text-align: center;
    color: var(--text-muted, #7f8bab);
    padding: 1.5rem 0;
  }

  .hint {
    display: block;
    font-size: 0.8rem;
    color: var(--accent-color, #3b82f6);
    margin-top: 0.5rem;
  }

  .modal-footer {
    padding: 1rem 1.25rem;
    border-top: 1px solid var(--border-color, #263049);
    display: flex;
    justify-content: flex-end;
  }

  .btn-primary {
    background: var(--accent-color, #3b82f6);
    color: #ffffff;
    border: none;
    border-radius: 18px;
    padding: 0.4rem 1.25rem;
    font-weight: 700;
    font-size: 0.875rem;
    cursor: pointer;
  }
</style>
