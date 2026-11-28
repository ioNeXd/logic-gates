<script lang="ts">
  import type { Translations } from '../i18n';
  import type { CircuitInstance, LogicValue } from '../model';

  interface Props {
    t: Translations;
    instances: CircuitInstance[];
    pinValues: Record<string, LogicValue>;
    isOpen: boolean;
    onClose: () => void;
  }

  let { t, instances, pinValues, isOpen, onClose }: Props = $props();

  export type WaveformMode = 'logic' | 'voltage';
  let mode = $state<WaveformMode>('logic');

  interface SignalSample {
    name: string;
    pinKey: string;
    type: string;
    history: LogicValue[];
  }

  let signalHistories = $state<Map<string, LogicValue[]>>(new Map());
  const maxSamples = 40;

  // Trackable instances: clocks, switches, buttons, leds, probes, or any instance with a label
  const trackableSignals = $derived.by(() => {
    const list: Array<{ id: string; name: string; pinKey: string; type: string }> = [];
    for (const inst of instances) {
      if (inst.type === 'prim:clock') {
        list.push({
          id: inst.id,
          name: inst.label ? `Clock (${inst.label})` : 'Clock ⏱️',
          pinKey: `${inst.id}:out`,
          type: 'clock'
        });
      } else if (inst.type === 'prim:switch' || inst.type === 'prim:push_button') {
        list.push({
          id: inst.id,
          name: inst.label || (inst.type === 'prim:switch' ? 'Chave 🎚️' : 'Botão 🔘'),
          pinKey: `${inst.id}:out`,
          type: 'input'
        });
      } else if (inst.type === 'prim:led' || inst.type === 'prim:probe') {
        list.push({
          id: inst.id,
          name: inst.label || (inst.type === 'prim:led' ? 'LED 💡' : 'Sonda 📍'),
          pinKey: `${inst.id}:in`,
          type: 'output'
        });
      } else if (inst.label) {
        list.push({
          id: inst.id,
          name: inst.label,
          pinKey: `${inst.id}:out`,
          type: 'custom'
        });
      }
    }
    return list;
  });

  // Whenever pinValues changes, record a sample for each trackable signal
  $effect(() => {
    // Reactive access to pinValues
    pinValues;

    for (const sig of trackableSignals) {
      const currentVal: LogicValue = pinValues[sig.pinKey] ?? 'Z';
      let hist = signalHistories.get(sig.pinKey);
      if (!hist) {
        hist = [];
        signalHistories.set(sig.pinKey, hist);
      }
      hist.push(currentVal);
      if (hist.length > maxSamples) {
        hist.shift();
      }
    }
  });

  function clearHistory() {
    signalHistories.clear();
    signalHistories = new Map();
  }

  function getVoltageLabel(val: LogicValue): string {
    switch (val) {
      case '1':
        return '+5.0V';
      case '0':
        return '0.0V (GND)';
      case 'Z':
        return 'Hi-Z (Alta impedância)';
      case 'X':
        return 'Curto (Indefinido)';
      default:
        return 'Z';
    }
  }

  function getLogicColor(val: LogicValue): string {
    switch (val) {
      case '1':
        return '#22e07a';
      case '0':
        return '#64748b';
      case 'X':
        return '#ff4d6a';
      case 'Z':
      default:
        return '#94a3b8';
    }
  }
</script>

{#if isOpen}
  <section class="logic-analyzer-panel" aria-label={t.analyzerTitle}>
    <header class="analyzer-header">
      <div class="header-left">
        <span class="analyzer-icon">📈</span>
        <h3 class="analyzer-heading">{t.analyzerTitle}</h3>
        <span class="signal-badge">{trackableSignals.length} sinais</span>
      </div>

      <div class="header-controls">
        <div class="mode-toggle">
          <button
            type="button"
            class="mode-btn"
            class:active={mode === 'logic'}
            onclick={() => (mode = 'logic')}
            title="Lógica Booleana: 0 e 1 digitais"
          >
            {t.analyzerLogicMode}
          </button>
          <button
            type="button"
            class="mode-btn"
            class:active={mode === 'voltage'}
            onclick={() => (mode = 'voltage')}
            title="Tensão Elétrica: 0V, 5V, Alta Impedância (Z) e Curto (X)"
          >
            {t.analyzerVoltageMode}
          </button>
        </div>

        <button
          type="button"
          class="btn-sm btn-clear"
          onclick={clearHistory}
          title={t.analyzerClear}
        >
          🧹 {t.analyzerClear}
        </button>

        <button
          type="button"
          class="btn-close"
          onclick={onClose}
          aria-label={t.close}
          title={t.close}
        >
          ✕
        </button>
      </div>
    </header>

    <div class="analyzer-body">
      {#if trackableSignals.length === 0}
        <div class="analyzer-empty">
          <p>{t.analyzerEmpty}</p>
        </div>
      {:else}
        <div class="signal-tracks-container">
          {#each trackableSignals as sig}
            {@const history = signalHistories.get(sig.pinKey) ?? []}
            {@const currentVal = pinValues[sig.pinKey] ?? 'Z'}
            <div class="signal-row">
              <div class="signal-info">
                <span class="signal-name" title={sig.name}>{sig.name}</span>
                <span class="signal-current-val" style="color: {getLogicColor(currentVal)}">
                  {#if mode === 'logic'}
                    {currentVal}
                  {:else}
                    {getVoltageLabel(currentVal)}
                  {/if}
                </span>
              </div>

              <div class="signal-waveform-track">
                <!-- Time-grid background ticks -->
                <div class="timeline-ticks">
                  {#each Array(maxSamples) as _, idx}
                    <div class="tick-col"></div>
                  {/each}
                </div>

                <!-- Digital stepped waveform SVG -->
                <svg
                  class="waveform-svg"
                  viewBox="0 0 {maxSamples * 12} 32"
                  preserveAspectRatio="none"
                >
                  {#if history.length > 0}
                    <!-- High line guides -->
                    <line
                      x1="0"
                      y1="6"
                      x2={maxSamples * 12}
                      y2="6"
                      stroke="rgba(255,255,255,0.06)"
                      stroke-dasharray="2,2"
                    />
                    <!-- Low line guides -->
                    <line
                      x1="0"
                      y1="26"
                      x2={maxSamples * 12}
                      y2="26"
                      stroke="rgba(255,255,255,0.06)"
                      stroke-dasharray="2,2"
                    />

                    <!-- Stepped logic path -->
                    <path
                      d={(() => {
                        let path = '';
                        const startOffset = maxSamples - history.length;
                        for (let i = 0; i < history.length; i++) {
                          const val = history[i];
                          const x = (startOffset + i) * 12;
                          const nextX = (startOffset + i + 1) * 12;
                          // 1: y=6, 0: y=26, Z: y=16 (dashed), X: y=16
                          const y = val === '1' ? 6 : val === '0' ? 26 : 16;
                          if (i === 0) {
                            path += `M ${x} ${y}`;
                          } else {
                            path += ` L ${x} ${y}`;
                          }
                          path += ` L ${nextX} ${y}`;
                        }
                        return path;
                      })()}
                      fill="none"
                      stroke={getLogicColor(currentVal)}
                      stroke-width={mode === 'voltage' && currentVal === 'X' ? '3' : '2'}
                      stroke-dasharray={currentVal === 'Z' ? '3,3' : 'none'}
                    />
                  {/if}
                </svg>
              </div>
            </div>
          {/each}
        </div>
      {/if}
    </div>
  </section>
{/if}

<style>
  .logic-analyzer-panel {
    position: fixed;
    bottom: 26px; /* above status bar */
    left: 0;
    right: 0;
    max-height: 240px;
    height: 220px;
    background: #0f172a;
    border-top: 2px solid #334155;
    box-shadow: 0 -4px 16px rgba(0, 0, 0, 0.4);
    display: flex;
    flex-direction: column;
    z-index: 100;
    user-select: none;
    font-family:
      system-ui,
      -apple-system,
      sans-serif;
  }

  .analyzer-header {
    height: 40px;
    background: #1e293b;
    border-bottom: 1px solid #334155;
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0 1rem;
  }

  .header-left {
    display: flex;
    align-items: center;
    gap: 0.5rem;
  }

  .analyzer-icon {
    font-size: 1.1rem;
  }

  .analyzer-heading {
    margin: 0;
    font-size: 0.85rem;
    font-weight: 600;
    color: #f1f5f9;
  }

  .signal-badge {
    background: #334155;
    color: #94a3b8;
    font-size: 0.72rem;
    padding: 2px 6px;
    border-radius: 9999px;
  }

  .header-controls {
    display: flex;
    align-items: center;
    gap: 0.75rem;
  }

  .mode-toggle {
    display: flex;
    background: #0f172a;
    border: 1px solid #334155;
    border-radius: 6px;
    overflow: hidden;
  }

  .mode-btn {
    background: transparent;
    border: none;
    padding: 4px 10px;
    font-size: 0.75rem;
    color: #94a3b8;
    cursor: pointer;
    transition: all 0.15s;
  }

  .mode-btn.active {
    background: #2563eb;
    color: #ffffff;
    font-weight: 600;
  }

  .btn-sm {
    background: #334155;
    color: #cbd5e1;
    border: none;
    padding: 4px 8px;
    font-size: 0.75rem;
    border-radius: 4px;
    cursor: pointer;
  }

  .btn-sm:hover {
    background: #475569;
    color: #ffffff;
  }

  .btn-close {
    background: transparent;
    border: none;
    color: #94a3b8;
    font-size: 1.1rem;
    cursor: pointer;
    padding: 2px 6px;
    border-radius: 4px;
  }

  .btn-close:hover {
    color: #ffffff;
    background: rgba(255, 255, 255, 0.1);
  }

  .analyzer-body {
    flex: 1;
    overflow-y: auto;
    overflow-x: hidden;
    padding: 0.5rem 1rem;
  }

  .analyzer-empty {
    display: flex;
    align-items: center;
    justify-content: center;
    height: 100%;
    color: #64748b;
    font-size: 0.85rem;
    text-align: center;
  }

  .signal-tracks-container {
    display: flex;
    flex-direction: column;
    gap: 0.4rem;
  }

  .signal-row {
    display: flex;
    align-items: center;
    background: #131d33;
    border: 1px solid #1e293b;
    border-radius: 6px;
    height: 36px;
    overflow: hidden;
  }

  .signal-info {
    width: 180px;
    min-width: 180px;
    padding: 0 0.75rem;
    display: flex;
    align-items: center;
    justify-content: space-between;
    border-right: 1px solid #1e293b;
    background: #17223b;
    height: 100%;
  }

  .signal-name {
    font-size: 0.78rem;
    font-weight: 500;
    color: #e2e8f0;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .signal-current-val {
    font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
    font-size: 0.75rem;
    font-weight: 700;
  }

  .signal-waveform-track {
    flex: 1;
    height: 100%;
    position: relative;
    background: #0a0f1d;
    overflow: hidden;
  }

  .timeline-ticks {
    position: absolute;
    inset: 0;
    display: flex;
    pointer-events: none;
  }

  .tick-col {
    flex: 1;
    border-right: 1px solid rgba(255, 255, 255, 0.03);
    height: 100%;
  }

  .waveform-svg {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
  }
</style>
