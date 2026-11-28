# Templates e trilha de aprendizado

Os templates formam uma **escada**: cada degrau usa o anterior. Todos são circuitos reais, feitos de transistores e de componentes dos degraus abaixo, no mesmo formato dos arquivos do usuário.

Cada template deve ter: **nome**, **o que ensina**, **peças usadas**, **o que observar**, **o que tentar mudar**.

## Nível 0: só as primitivas

| Template | O que ensina | O que observar |
|---|---|---|
| Energia acende LED | A energia vale 1 | LED em `1` |
| Terra apaga LED | O terra vale 0 | LED em `0` |
| Chave controla LED | O usuário gera 0 e 1 | Alternar a chave |
| Transistor N como interruptor | O controle abre e fecha a passagem | LED só acende com o controle em `1` |
| Transistor P como interruptor | O oposto do N | LED só acende com o controle em `0` |
| Curto-circuito | O que o valor `X` significa | Aviso explicativo |
| Fio solto | O que o valor `Z` significa | LED em `Z` |

## Nível 1: portas lógicas básicas

| Template | O que ensina |
|---|---|
| Inversor (NOT) | 1 transistor P + 1 N: a saída é o oposto da entrada |
| NAND | Duas entradas, saída 0 só se ambas forem 1 |
| NOR | Duas entradas, saída 1 só se ambas forem 0 |
| AND | NAND + inversor |
| OR | NOR + inversor |
| XOR | Ligação de várias portas |
| Buffer | Dois inversores em fila |

**Observação importante:** NAND e NOR são suficientes para construir qualquer porta. É um dos resultados mais bonitos da área, e vale um template explicativo.

## Nível 2: aritmética

| Template | O que ensina |
|---|---|
| Meio somador | Soma de 2 bits, com "vai um" |
| Somador completo | Soma de 3 bits (dois mais o "vai um" anterior) |
| Somador de 4 bits | Somadores em cadeia |
| Subtrator (somador + inversão) | Subtrair é somar o negativo |

## Nível 3: memória

| Template | O que ensina |
|---|---|
| Latch SR | Duas portas se segurando: guardar 1 bit |
| Latch D | Guardar só quando "permitir" estiver ligado |
| Flip-flop D | Guardar só na **borda** do clock |
| Registrador de 1 bit | Flip-flop com entrada de carga |
| Registrador de 4 bits | Vários bits juntos |
| Contador | Registrador + somador +1 |

## Nível 4: unidade de cálculo

| Template | O que ensina |
|---|---|
| Multiplexador (escolhe uma de duas entradas) | A "cancela" que seleciona um caminho |
| Decodificador | Um número vira uma linha ativa |
| ALU de 4 bits | Somar, subtrair, E, OU, escolhidos por bits de controle |

Aqui o usuário vê, com as próprias mãos, **como um bit de controle escolhe somar ou subtrair**.

## Nível 5: computador mínimo

| Template | O que ensina |
|---|---|
| Memória pequena (RAM) | Endereço escolhe uma célula |
| Contador de programa | Aponta a próxima instrução |
| Decodificador de instruções | Padrão de bits liga os circuitos certos |
| CPU mínima | Buscar, decodificar, executar |
| Programa de exemplo | Uma soma simples carregada na memória |

## Ideias para o futuro

- Um **montador simples** para a CPU do próprio projeto, conectando com a ideia de linguagem de máquina.
- Desafios com meta ("construa um XOR só com NAND") e verificação automática pela tabela de verdade.
- Templates enviados pela comunidade, com revisão.

## Regras para criar templates

1. Usar **apenas** primitivas e componentes de níveis anteriores.
2. Ter teste automático de comportamento (tabela de verdade ou sequência de entradas e saídas).
3. Ter texto explicativo curto, em português e em inglês.
4. Ter layout organizado: entradas à esquerda, saídas à direita, fios sem cruzamentos desnecessários.
