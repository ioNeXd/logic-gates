<script lang="ts">
  import type { Translations } from '../i18n';
  import { detectSymbolShape, type SymbolShape } from '../model';

  interface Props {
    t: Translations;
    defaultName?: string;
    onSaveComponent: (name: string, category: string, symbolShape: SymbolShape) => void;
    onClose: () => void;
  }

  let { t, defaultName = '', onSaveComponent, onClose }: Props = $props();

  let name = $state('');
  let category = $state('Minhas Peças');
  let symbolShape = $state<SymbolShape>('chip');

  $effect(() => {
    name = defaultName || 'AND';
    symbolShape = detectSymbolShape(name);
  });

  function handleNameChange(e: Event) {
    const target = e.target as HTMLInputElement;
    name = target.value;
    symbolShape = detectSymbolShape(name);
  }

  function handleConfirm() {
    if (!name.trim()) return;
    onSaveComponent(name.trim(), category.trim() || 'Minhas Peças', symbolShape);
    onClose();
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
    onkeydown={(e) => e.stopPropagation()}
    role="dialog"
    aria-labelledby="create-comp-title"
    tabindex="-1"
  >
    <header class="modal-header">
      <h2 id="create-comp-title" class="title">📦 Salvar como Componente</h2>
      <button type="button" class="close-btn" onclick={onClose} aria-label={t.close}> ✕ </button>
    </header>

    <div class="modal-body">
      <div class="form-group">
        <label for="comp-name">Nome do Componente:</label>
        <input
          id="comp-name"
          class="input"
          bind:value={name}
          oninput={handleNameChange}
          placeholder="Ex: AND, NAND, XOR, Somador..."
        />
        <span class="hint"
          >Nomes clássicos (AND, OR, NOT, NAND, NOR, XOR) ativam o símbolo oficial ANSI!</span
        >
      </div>

      <div class="form-group">
        <label for="comp-cat">Categoria na Paleta:</label>
        <input
          id="comp-cat"
          class="input"
          bind:value={category}
          placeholder="Ex: Portas Lógicas, Minhas Peças"
        />
      </div>

      <div class="form-group">
        <label for="comp-shape">Formato Visual do Símbolo:</label>
        <select id="comp-shape" class="input" bind:value={symbolShape}>
          <option value="chip">Chip Retangular (Padrão para circuitos novos)</option>
          <option value="ansi-and">Símbolo ANSI AND ("D")</option>
          <option value="ansi-nand">Símbolo ANSI NAND ("D" com bolha)</option>
          <option value="ansi-or">Símbolo ANSI OR (Ponta curva)</option>
          <option value="ansi-nor">Símbolo ANSI NOR (Ponta curva com bolha)</option>
          <option value="ansi-xor">Símbolo ANSI XOR (Arco duplo)</option>
          <option value="ansi-not">Símbolo ANSI NOT (Triângulo com bolha)</option>
        </select>
      </div>
    </div>

    <footer class="modal-footer">
      <button type="button" class="btn-secondary" onclick={onClose}> Cancelar </button>
      <button type="button" class="btn-primary" onclick={handleConfirm} disabled={!name.trim()}>
        Salvar Componente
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
    max-width: 440px;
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
    gap: 1.2rem;
  }

  .form-group {
    display: flex;
    flex-direction: column;
    gap: 0.4rem;
  }

  label {
    font-size: 0.85rem;
    font-weight: 600;
    color: var(--text-muted, #7f8bab);
  }

  .input {
    background: var(--bg-color, #0b0f19);
    border: 1px solid var(--border-color, #263049);
    color: var(--text-color, #dbe2f2);
    border-radius: 8px;
    padding: 0.55rem 0.75rem;
    font-size: 0.95rem;
    outline: none;
    transition: border-color 0.15s ease;
  }

  .input:focus {
    border-color: var(--accent-color, #3b82f6);
  }

  .hint {
    font-size: 0.75rem;
    color: var(--accent-color, #3b82f6);
    opacity: 0.9;
  }

  .modal-footer {
    padding: 1rem 1.25rem;
    border-top: 1px solid var(--border-color, #263049);
    display: flex;
    justify-content: flex-end;
    gap: 0.5rem;
  }

  .btn-secondary {
    background: transparent;
    border: 1px solid var(--border-color, #263049);
    color: var(--text-color, #dbe2f2);
    border-radius: 18px;
    padding: 0.4rem 1rem;
    font-weight: 600;
    font-size: 0.875rem;
    cursor: pointer;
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
    transition: filter 0.15s ease;
  }

  .btn-primary:disabled {
    opacity: 0.4;
    cursor: not-allowed;
  }

  .btn-primary:not(:disabled):hover {
    filter: brightness(1.1);
  }
</style>
