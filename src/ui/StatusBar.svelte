<script lang="ts">
  import type { Translations } from '../i18n';

  interface Props {
    t: Translations;
    isStable: boolean;
    hasShortCircuit: boolean;
    transistorCount: number;
    wireCount: number;
  }

  let { t, isStable, hasShortCircuit, transistorCount, wireCount }: Props = $props();
</script>

<footer class="status-bar">
  <div class="status-indicator">
    {#if hasShortCircuit}
      <span class="badge badge-error">❌ {t.statusShortCircuit}</span>
    {:else if !isStable}
      <span class="badge badge-warn">⚠️ {t.statusOscillating}</span>
    {:else}
      <span class="badge badge-success">✓ {t.statusStable}</span>
    {/if}
  </div>

  <div class="metrics">
    <span class="metric">
      {t.statusTransistors}: <strong>{transistorCount}</strong>
    </span>
    <span class="separator">|</span>
    <span class="metric">
      {t.statusWires}: <strong>{wireCount}</strong>
    </span>
  </div>

  <div class="shortcuts-hint">
    <span>💡 Espaço+Arrastar: Navegar · Del: Apagar · R: Girar · Ctrl+Z: Desfazer</span>
  </div>
</footer>

<style>
  .status-bar {
    height: 32px;
    background-color: var(--card-bg, #1e293b);
    border-top: 1px solid var(--border-color, #334155);
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0 1rem;
    font-size: 0.8rem;
    color: var(--text-muted, #94a3b8);
    user-select: none;
    z-index: 10;
  }

  .status-indicator {
    display: flex;
    align-items: center;
  }

  .badge {
    padding: 0.15rem 0.5rem;
    border-radius: 4px;
    font-weight: 600;
    font-size: 0.75rem;
  }

  .badge-success {
    background: rgba(34, 224, 122, 0.15);
    color: var(--success-color, #22e07a);
  }

  .badge-warn {
    background: rgba(255, 198, 26, 0.15);
    color: var(--warning-color, #ffc61a);
  }

  .badge-error {
    background: rgba(255, 77, 106, 0.2);
    color: var(--danger-color, #ff4d6a);
  }

  .metrics {
    display: flex;
    align-items: center;
    gap: 0.5rem;
  }

  .metric strong {
    color: var(--text-color, #f8fafc);
  }

  .separator {
    opacity: 0.3;
  }

  .shortcuts-hint {
    opacity: 0.8;
  }
</style>
