# Mapeamento de Benchmarks e "Armadura" dos Simuladores

Este documento consolida as ideias centrais e recursos estruturais ("armadura") dos 10 maiores simuladores de circuitos do mundo, mapeando o que estamos incorporando ao nosso simulador mantendo nossa base única: **motor puro de simulação física a partir de transistores CMOS, terra e energia**.

---

## 1. Síntese dos 10 Simuladores Analisados

| Simulador | Ideia Central | Elemento Estrutural de Destaque ("Armadura") |
|---|---|---|
| **Falstad** | Eletricidade viva e visual | Fluxo de corrente animado (partículas neon) e Osciloscópio temporal contínuo. |
| **EveryCircuit** | Estética visual premium & tátil | Dark Neon Glow, osciloscópios flutuantes acoplados aos pinos e ajuste direto sem modais. |
| **CircuitSim** | Engenharia esquemática séria | Sondas de medição interativas no canvas e painel lateral de propriedades. |
| **Tinkercad Circuits** | Tangibilidade amigável & física | Cores de fios por função (VCC=vermelho, GND=preto) e alerta visual de curto-circuito. |
| **Wokwi** | Simulação digital de sistemas e periféricos | Analisador Lógico de 8 canais, teclas do teclado vinculadas aos botões e clock passo a passo. |
| **de:volt** | Gamificação e aprendizado guiado | Modo Desafio com validação automática de metas e realce da rede elétrica inteira (Net Glow). |
| **CircuitVerse** | Grande escala & Arquitetura de CPUs | Minimapa radar de navegação, abas de subcircuitos e displays hexadecimais em barramentos. |
| **designElectronics** | Da abstração lógica ao silício | Modo Raio-X dos transistores nos chips e exportação em arquivo único 100% offline. |
| **Antika Labs** | Diagnóstico inteligente de falhas | Verificador de integridade (detecta pinos soltos, flutuantes e conflitos de lógica). |
| **Zen Circuit Lab** | Calma, foco e precisão técnica | Modo Zen (tela cheia sem distrações) e Fichas Técnicas (Datasheets) rápidas por peça. |

---

## 2. A "Armadura" Adaptada para o Nosso Projeto

### A. Persistência e Compartilhamento Sem Servidor (Zero-Backend)
- **Auto-Save Local contínuo (`localStorage` / Cookies):** Salva o progresso do usuário a cada clique/fio com debounce. Se recarregar ou fechar a aba, o circuito volta exatamente como estava.
- **Compartilhamento por Link (`Share URL`):** O circuito é comprimido em Base64 na hash da URL (`#circuit=...`). O usuário clica em "Copiar Link" e qualquer pessoa no mundo abre o circuito instantaneamente sem precisar de conta nem banco de dados.
- **Exportação/Importação JSON:** Download e upload com 1 clique de arquivos `.circuit.json`.

### B. Visualização e Gráficos de Voltagem vs. Nível Lógico (Abstração Flexível)
- **Analisador Lógico / Osciloscópio Digital no Rodapé:**
  - Plota ondas quadradas temporais de canais selecionados (Clock, PC, Barramento, Flags).
  - **Modo Lógico Puro:** Exibe níveis digitais (`0` e `1`).
  - **Modo Elétrico/Voltagem:** Exibe tensões reais (`0V (GND)`, `+5V (VCC)`, `Z (Flutuante/High-Z)` e `X (Curto-circuito)`). O usuário escolhe se quer ver a física ou a abstração digital!
- **Sondas Flutuantes no Canvas:** Pequenos mostradores numéricos e lógicos que podem ser fixados diretamente sobre qualquer pino.

### C. Módulo de Microcontrolador / CPU Programável (Estilo "Arduino / Raspberry Pi")
- Sem quebrar a pureza do motor:
  - Criar o componente **MCU / Arduino CMOS**: um chip com pinos digitais de entrada e saída (D0 a D7) acoplado a uma janelinha de "Código / Programa".
  - O usuário escreve instruções simples (estilo Arduino `digitalWrite(D0, HIGH); delay(100);` ou Assembly da CPU) e o microcontrolador executa em tempo real, injetando pulsos no circuito CMOS e nas portas lógicas externas!

### D. Ergonomia do Mouse, Canvas e Fiação
- **Scroll e Navegação Padrão da Indústria:**
  - **Roda do mouse (Scroll Wheel):** Zoom in e zoom out suave centrado na posição do cursor do mouse.
  - **Botão do Meio (Scroll Click) ou Barra de Espaço + Arrastar:** Pan suave do canvas em qualquer direção.
  - **Botão Direito no Vazio:** Menu de contexto ágil ou pan secundário.
  - **Shift + Arrastar com Botão Esquerdo:** Caixa de seleção múltipla (Marquee selection).
- **Opções de Fiação:**
  - Fiação Ortogonal Inteligente (linhas retas a 90° e 0° com cantos chanfrados).
  - Cores de fios por categoria: Alimentação (Vermelho/Preto), Clock (Amarelo neon), Dados (Azul elétrico), Barramentos (Púrpura com `/4` e `/8`).
  - Realce de Rede (`Net Highlighting`): ao passar o mouse sobre qualquer pino ou fio, todos os condutores da mesma rede elétrica se iluminam.

---

## 3. Estado das Implementações Entregues

- [x] **Ergonomia do Mouse:**
  - Botão do meio (clique da rodinha) para arrastar o canvas com prevenção do auto-scroll nativo do navegador.
  - Barra de espaço + arrastar ou arrasto no fundo do canvas para pan suave.
  - Zoom centrado na coordenada exata do cursor do mouse.
- [x] **Realce de Rede Elétrica (`Net Highlighting`):**
  - Ao posicionar o cursor sobre qualquer pino ou fio, o algoritmo rastreia toda a malha elétrica conectada (BFS transiente) e destaca todos os fios da mesma rede em ciano elétrico com brilho.
- [x] **Compartilhamento e Persistência Sem Servidor:**
  - Salvamento automático contínuo em `localStorage`.
  - Codificação de circuitos em URL hash Base64 (`#circuit=...`) com botão de cópia na barra de ferramentas e decodificação automática na inicialização.
  - Exportação e importação rápida de arquivos `.circuit.json`.
- [x] **Analisador Lógico e Osciloscópio Digital:**
  - Painel retrátil no rodapé monitorando em tempo real todos os sinais, clocks, chaves, botões, sondas e pinos rotulados.
  - Alternador de exibição com 1 clique:
    - **Modo Lógico:** visualização pura de níveis booleanos (`0` e `1`).
    - **Modo Voltagem:** visualização de engenharia elétrica (`0.0V (GND)`, `+5.0V (VCC)`, `Hi-Z` e `Curto-circuito`).
- [x] **Modo Zen / Foco Total:**
  - Tecla de atalho `F` ou botão na barra de ferramentas para alternar modo tela cheia, ocultando paletas para maximizar a área de trabalho do circuito.
- [x] **Acessibilidade e Desempenho:**
  - Todos os textos integrados ao i18n (`pt-BR` e `en`).
  - 91 testes automatizados cobrindo motor, renderizador, memória, arquitetura e persistência.
  - Bundle de produção comprimido em apenas 67.57 KB gzip (meta: < 100 KB).
