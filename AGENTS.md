# AGENTS.md

Instruções para agentes de IA que trabalham neste repositório. Leia o arquivo inteiro antes de qualquer ação.

## O que é o projeto

Simulador de circuitos digitais no navegador, construído a partir de energia, terra e transistores. O usuário monta circuitos, salva como componentes reutilizáveis e sobe de nível até uma CPU básica. Detalhes em `README.md`.

## Estado atual

**Marco M7 concluído (Todos os marcos do ROADMAP M0–M7 entregues com sucesso).** Implementação da CPU mínima com contador de programa (PC), decodificador de instruções (LDA, ADD, OUT, HLT), matriz de memória RAM 4x4 bits com decodificador 2 para 4 e multiplexação, somador de ripple-carry completo em CMOS e execução comprovada de programa de soma binária ($3 + 5 = 8$) com parada segura. Galeria de Templates Nível 5 ativa com i18n completo. 44 testes automatizados cobrindo arquitetura, motor de simulação pura por transistores, latches, flip-flops, barramentos e CPU. Orçamento de desempenho validado: avaliação fluida em < 50ms, bundle inicial de produção de 46.64 KB gzip (meta: < 100 KB). Pronto para novas funcionalidades e polimentos conforme orientação do usuário.

## Leia antes de agir

1. `docs/ARCHITECTURE.md`: camadas e fronteiras
2. `docs/SIMULATION.md`: modelo de simulação
3. `docs/COMPONENTS.md`: primitivas e formato dos arquivos
4. `docs/ROADMAP.md`: em que marco estamos
5. `docs/OPEN-QUESTIONS.md`: o que **não** está decidido

## Regras de ouro

1. **Faça só o que foi pedido.** Trabalhe no marco atual do roadmap e não antecipe os próximos. Se a tarefa depende de uma questão em aberto, **pergunte** em vez de decidir.
2. **Motor puro.** `src/engine` e `src/model` nunca importam o DOM nem `src/ui`. A direção das dependências está em `docs/ARCHITECTURE.md`.
3. **Só as primitivas listadas existem.** Portas lógicas (NOT, NAND, AND...) são **componentes feitos de transistores**, nunca primitivas do motor. Criar uma primitiva nova exige registrar a decisão em `docs/OPEN-QUESTIONS.md`.
4. **Todo comportamento do motor tem teste.** Cada componente embutido precisa de um teste que confira a tabela de verdade.
5. **Formato de arquivo versionado.** Qualquer mudança no JSON exige aumentar `schemaVersion`, escrever migração e atualizar `docs/COMPONENTS.md`.
6. **Idiomas.** Documentação em português. Identificadores de código, nomes de arquivos e mensagens de commit em inglês. Todo texto visível na interface passa pelo sistema de i18n, nunca fica escrito direto no código.
7. **Vocabulário.** Use **porta lógica** para *gate* (AND, OR...) e **pino** para a entrada ou saída de um componente. Nunca "porta" para os dois.
8. **Acessibilidade e desempenho são requisitos**, não extras (metas abaixo).
9. **Dependência nova só com justificativa**, informando o custo em tamanho de pacote.
10. **Sem servidor e sem conta de usuário.** Tudo roda no navegador. Salvar e carregar usam arquivos e armazenamento local.
11. **Isolamento de transformação no Canvas.** Toda função de desenho (`drawInstance`, `drawWires`, `drawMarquee`, etc.) que utilizar `ctx.save()` deve obrigatoriamente invocar `ctx.restore()` antes de terminar. A pilha de transformações deve voltar a zero ao final de cada peça individual, garantindo que matrizes de translação/rotação nunca vazem entre componentes consecutivos. Há teste de regressão em `tests/renderer.test.ts`.

## Metas de qualidade

| Item | Meta |
|---|---|
| JavaScript inicial | abaixo de 100 KB comprimido (gzip) |
| Lighthouse | 95 ou mais em Desempenho, Acessibilidade, Boas práticas e SEO |
| Interação | arrastar e ligar peças sem travar com 5.000 portas na tela (a validar) |
| Contraste | WCAG AA |

## Comandos

- Instalar dependências: `pnpm install`
- Rodar em desenvolvimento: `pnpm run dev`
- Testes unitários e de arquitetura: `pnpm run test`
- Checagem de tipos (TS + Svelte): `pnpm run check`
- Lint: `pnpm run lint`
- Checagem de formatação: `pnpm run format`
- Formatar código: `pnpm run format:write`
- Build de produção: `pnpm run build`
- Pré-visualizar build: `pnpm run preview`

## Fluxo de trabalho

1. Confirme o marco atual e a tarefa pedida.
2. Mudanças pequenas, um assunto por vez, commits curtos.
3. Rode lint e testes antes de entregar.
4. Atualize a documentação afetada **na mesma mudança**.
5. Ao entregar, liste só os arquivos novos ou modificados e o que mudou em cada um.

## Definição de pronto

- [ ] Testes passando, incluindo os novos
- [ ] Lint e checagem de tipos limpos
- [ ] Nenhum texto de interface fixo no código
- [ ] Teclado e leitor de tela considerados em qualquer mudança de interface
- [ ] Documentação atualizada
- [ ] Nenhuma regra de ouro violada

## O que nunca fazer

- Colocar lógica de simulação dentro de componentes visuais
- Criar portas lógicas como primitivas "para facilitar"
- Mudar o formato do arquivo sem migração
- Adicionar rastreamento, anúncios ou chamadas de rede em segundo plano
- Esquecer `ctx.restore()` em rotinas de desenho do canvas, acumulando transformações entre peças
- Decidir sozinho algo listado em `docs/OPEN-QUESTIONS.md`
