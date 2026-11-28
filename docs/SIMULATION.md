# Modelo de simulação

Este documento define **o que o motor calcula**. A forma de implementar fica livre, desde que o comportamento descrito aqui seja respeitado.

## Nível de simulação: chave (*switch-level*)

O motor não simula física de semicondutores. Ele trata o transistor como o que ele é para quem projeta circuitos digitais: **uma chave controlada por um fio**.

Isso mostra de onde as portas lógicas vêm, sem exigir equações elétricas.

## Valores possíveis de um fio

| Valor | Nome | Significado |
|---|---|---|
| `0` | baixo | ligado ao terra |
| `1` | alto | ligado à energia |
| `Z` | flutuante | não ligado a nada (ninguém empurra o valor) |
| `X` | conflito | ligado à energia **e** ao terra ao mesmo tempo (curto-circuito), ou valor desconhecido |

`Z` e `X` são importantes para ensinar: mostram o que acontece quando o circuito está mal montado.

## Primitivas

| Primitiva | Comportamento |
|---|---|
| **Energia** (VCC) | Força `1` na rede onde está ligada |
| **Terra** (GND) | Força `0` na rede onde está ligada |
| **Transistor N** (NMOS) | Três terminais: porta de controle (*gate*), e dois lados de passagem (fonte e dreno). Conduz entre os dois lados **quando o controle vale 1** |
| **Transistor P** (PMOS) | Igual, mas conduz **quando o controle vale 0** |

> Para evitar confusão com "porta lógica", o terminal de controle do transistor se chama **controle** na interface em português.

Peças de interação (não fazem parte do circuito real, servem para o usuário ver e testar):

| Peça | Comportamento |
|---|---|
| **Chave / botão** | O usuário escolhe se emite `1` ou `0` |
| **LED / sonda** | Mostra o valor da rede (`0`, `1`, `Z`, `X`) |
| **Clock** | Alterna `0` e `1` em ritmo ajustável (marco M5) |

**Por que dois tipos de transistor?** Com só o tipo N, não dá para fazer um inversor limpo (o 1 não sairia com força total). A combinação N + P é o que torna as portas lógicas simples e sem curto-circuito.

## Como o valor de cada rede é decidido

A cada passo:

1. Para cada transistor, olhar o valor do controle e decidir se está **conduzindo**.
2. Transistores conduzindo **fundem** as duas redes dos seus lados em um só grupo.
3. Para cada grupo, olhar quem empurra o valor:
   - só energia → `1`
   - só terra → `0`
   - energia e terra → `X` (curto-circuito, avisar o usuário)
   - ninguém → `Z`
4. Os valores mudaram? Alguns controles de transistor mudaram, então voltar ao passo 1.
5. Parar quando nada mais muda (**estabilizou**).

## Controle com valor `Z` ou `X`

Padrão proposto: transistor com controle `Z` ou `X` **não conduz**, e a interface marca o controle como "indefinido". É a escolha mais simples de entender. Ver `OPEN-QUESTIONS.md`.

## Tempo e propagação

Dois modos, escolhidos pelo usuário:

- **Instantâneo:** repete os passos até estabilizar e mostra só o resultado.
- **Passo a passo:** um passo por vez, com atraso de uma unidade por transistor. O usuário **vê o sinal andando**, o que é ótimo para entender latches e flip-flops.

## Laços de realimentação

Um circuito que guarda um bit (duas portas NOT ligadas em ciclo) é um laço. Por isso o motor **não pode** calcular "de uma vez" de entrada para saída: precisa iterar até estabilizar.

Se após um limite de iterações o circuito **não** estabilizar (oscilação, como um anel de inversores em número ímpar), o motor:

1. Para de iterar.
2. Marca as redes que continuam mudando como **instáveis**.
3. Avisa o usuário. Oscilar **não é erro do motor**, é comportamento real do circuito.

## Memória do valor em redes flutuantes

Num chip real, um fio flutuante mantém a carga por um instante. Na v1 isso **não** é simulado: rede sem driver vale `Z`. Pode virar opção no futuro.

## Compilação (achatar)

Antes de simular, a hierarquia vira uma lista plana:

- **Entrada:** circuito com instâncias de componentes dentro de componentes.
- **Saída:** lista de transistores, energias, terras e redes.
- Pinos de componentes viram apenas pontos de conexão e **somem** na lista plana (redes que se tocam pelos pinos são fundidas).

O compilador também detecta e rejeita **componente que contém a si mesmo**, direta ou indiretamente.

## Desempenho

- Começar com a versão simples e correta (iterar tudo).
- Evoluir para **simulação por eventos** (só reavaliar vizinhos do que mudou) quando medições mostrarem necessidade.
- Estado enviado à tela em arrays compactos, nunca em objetos.

## Casos de teste obrigatórios do motor

| Circuito | Esperado |
|---|---|
| Energia ligada a LED | `1` |
| Terra ligada a LED | `0` |
| Energia e terra na mesma rede | `X` |
| Rede sem nada | `Z` |
| Inversor (1 P + 1 N) | entrada `0` dá `1`, entrada `1` dá `0` |
| NAND e NOR | tabela de verdade completa |
| Latch SR | mantém o valor após o pulso |
| Anel de 3 inversores | marcado como instável |
