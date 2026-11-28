# logic-lab (Portas Lógicas)

Simulador de circuitos digitais que roda no navegador, construído **do zero**: você começa só com **energia, terra e transistores** e sobe, camada por camada, até uma CPU básica.

> **Estado atual:** Marco M0 concluído (fundação do repositório). Pronto para o Marco M1 (Motor mínimo).

## Por que este projeto existe

Quase todo simulador de circuitos já entrega portas lógicas prontas (AND, OR, NOT). Este não entrega. O objetivo é **enxergar de onde as portas vêm**: um transistor é um interruptor, interruptores formam portas, portas formam somadores e registradores, e isso forma uma CPU.

Cada camada só é construída a partir da anterior, e nada fica escondido.

## Como funciona, em resumo

1. **Área livre.** Um canvas infinito onde você move, liga e organiza peças.
2. **Peças básicas.** No início existem só: fonte de energia (1), terra (0) e transistores. Mais duas peças de interação, chave e LED, para você poder ver algo acontecendo (ver `docs/DESIGN.md`).
3. **Crie seus componentes.** Monte um circuito, escolha os pontos de entrada e saída, dê um nome e salve. Ele vira um **"quadradinho"** com nome, entradas e saídas, que você reutiliza em outros circuitos.
4. **Suba de nível.** Inversor, NAND, AND, OR, XOR, somador, latch, registrador, ALU e, por fim, uma CPU simples.
5. **Exemplos prontos.** Uma biblioteca de templates para abrir, mexer e aprender.

## Princípios

- **Nada de mágica:** toda porta lógica é feita de transistores, nunca é uma peça pronta.
- **Aprender mexendo:** tudo é visual, com cor para sinal ligado e desligado e passo a passo opcional.
- **Rápido e leve:** site estático, sem servidor, carregamento rápido, bom no Lighthouse.
- **Aberto:** código aberto, formato de arquivo documentado, qualquer um pode contribuir.
- **Acessível:** não depende só de cor, funciona com teclado, respeita preferências do sistema.

## Mapa da documentação

| Arquivo | Para quê |
|---|---|
| [`AGENTS.md`](AGENTS.md) | Regras para agentes de IA que trabalham no repositório |
| [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) | Camadas, pastas, tecnologias e fluxo de dados |
| [`docs/SIMULATION.md`](docs/SIMULATION.md) | Como o motor simula transistores e fios |
| [`docs/COMPONENTS.md`](docs/COMPONENTS.md) | Peças primitivas, componentes do usuário e formato do arquivo |
| [`docs/DESIGN.md`](docs/DESIGN.md) | Experiência de uso, visual e acessibilidade |
| [`docs/EXAMPLES.md`](docs/EXAMPLES.md) | Catálogo de templates e trilha de aprendizado |
| [`docs/ROADMAP.md`](docs/ROADMAP.md) | Marcos de desenvolvimento em ordem |
| [`docs/OPEN-QUESTIONS.md`](docs/OPEN-QUESTIONS.md) | Decisões pendentes e decisões já tomadas |
| [`CONTRIBUTING.md`](CONTRIBUTING.md) | Como contribuir |

## Licença

**MIT** (consulte [LICENSE](LICENSE)).
