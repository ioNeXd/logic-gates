# Componentes e formato de arquivo

## Dois tipos de peça

| Tipo | Quem cria | Onde vive | Exemplos |
|---|---|---|---|
| **Primitiva** | O projeto (fixa, embutida no motor) | Código | Energia, terra, transistor N, transistor P |
| **Componente** | O usuário (ou os templates) | Arquivo JSON | Inversor, NAND, somador, registrador |

**Regra:** uma porta lógica **nunca** é primitiva. Ela é um componente feito de transistores. Isso é o que torna o projeto diferente dos outros simuladores.

## Primitivas (lista fechada)

| Id | Nome na interface | Pinos |
|---|---|---|
| `prim:vcc` | Energia | 1 saída |
| `prim:gnd` | Terra | 1 saída |
| `prim:nmos` | Transistor NMOS (Tipo N) | controle (esquerda), dreno (topo), fonte (base) — encapsulado em bloco retangular com símbolo esquemático interno e identificação `N` / `Tipo N` |
| `prim:pmos` | Transistor PMOS (Tipo P) | controle invertido (esquerda), fonte (topo), dreno (base) — encapsulado em bloco retangular com símbolo esquemático interno (bolha de inversão) e identificação `P` / `Tipo P` |
| `prim:switch` | Chave | 1 saída (o usuário escolhe 0 ou 1) |
| `prim:led` | LED / sonda | 1 entrada |
| `prim:seven_segment` | Display de 7 Segmentos | 8 entradas (a, b, c, d, e, f, g, dp) |
| `prim:clock` | Clock (marco M5) | 1 saída |
| `prim:bus_splitter` | Divisor de Barramento | 1 entrada (/4 ou /8), N saídas |
| `prim:bus_joiner` | Agrupador de Barramento | N entradas, 1 saída (/4 ou /8) |

Chave, LED e clock são **peças de interação**: existem para o usuário testar e ver, e não entram na lógica do circuito.

Criar uma primitiva nova exige registrar a decisão em `OPEN-QUESTIONS.md`.

## Criando um componente (o "quadradinho")

1. O usuário monta um circuito na área livre.
2. Seleciona as peças que quer empacotar.
3. Marca quais pontos serão **pinos** de entrada e de saída e dá um nome a cada pino.
4. Dá um **nome**, escolhe uma **categoria** e um **ícone ou cor**.
5. O componente vai para a **biblioteca** e pode ser arrastado para qualquer circuito.

Por fora, ele é uma caixa com nome, pinos à esquerda (entradas) e à direita (saídas). Se o nome corresponder a uma porta clássica (AND, OR, NOT, NAND, NOR, XOR, XNOR) ou o usuário escolher, ele assume o formato padrão internacional (ANSI/IEEE - como o "D" para AND). Para circuitos novos e personalizados, o padrão é um chip retangular com pinos rotulados.

Por dentro, é o circuito original. O usuário pode **abrir a caixa** (com navegação por breadcrumbs) para inspecionar e editar o que tem dentro, com opção futura de modo raio-x.

### Regras

- Todo componente tem um **id único e estável** (não muda ao renomear).
- Um componente **não pode conter a si mesmo**, direta ou indiretamente. O editor impede.
- Uma instância **referencia** o componente pelo id. Se o componente for editado, **todas as instâncias refletem a mudança** (ver pendência em `OPEN-QUESTIONS.md` sobre pinos removidos).
- Apagar um componente que está em uso exige confirmação e mostra onde é usado.
- Nome visível e id são separados: renomear é livre.

## Tabela de verdade automática

Para componentes **sem memória** (combinacionais), a interface pode **gerar a tabela de verdade** simulando todas as combinações de entrada. É uma ferramenta de aprendizado: o usuário vê que o circuito que montou realmente se comporta como um NAND. Componentes com memória (latches, registradores) não têm tabela simples.

## Formato do arquivo (resumo)

Arquivo JSON, versionado. Campos principais de um componente:

| Campo | Descrição |
|---|---|
| `schemaVersion` | Versão do formato (inteiro) |
| `id` | Identificador único e estável |
| `name` | Nome visível (pode mudar) |
| `category` | Categoria na biblioteca |
| `description` | Texto curto opcional |
| `pins` | Lista de pinos: `name`, `direction` (`in` ou `out`), posição na caixa |
| `body.instances` | Peças dentro: `id` local, referência (primitiva ou componente), posição |
| `body.wires` | Ligações: pino de origem e pino de destino |
| `appearance` | Cor, ícone, tamanho da caixa |
| `author`, `license` | Opcionais, úteis para compartilhar |

Os detalhes campo a campo (tipos, obrigatoriedade, exemplos) serão escritos no marco M2, junto com a primeira implementação, e este documento será atualizado.

### Regras do formato

- Sempre ter `schemaVersion`. Arquivo de versão antiga deve abrir via **migração**.
- Ser legível por humanos e bom para comparar no Git (formato estável, ordem previsível).
- Os **templates do projeto usam o mesmo formato** dos componentes do usuário. Não existe "formato interno" separado.
- Validar ao abrir: arquivo inválido ou malicioso nunca deve travar o app.

## Bibliotecas e categorias

- A biblioteca é uma lista de componentes agrupados por **categoria** (ex.: Básico, Portas lógicas, Aritmética, Memória, Minhas peças).
- O usuário pode criar categorias e mover componentes entre elas.
- Componentes dos templates ficam em categorias de leitura, que o usuário pode **duplicar** para editar a própria cópia.
- Exportar e importar uma biblioteca inteira (um arquivo com vários componentes) é a forma de compartilhar.

## Pinos de vários bits (barramentos)

Na v1, cada pino carrega **1 bit**. Barramentos (um pino de 8 bits, por exemplo) entram no marco M6, com peças de **dividir** e **juntar** bits. Sem eles, um registrador de 8 bits vira uma maçaroca de fios, então o formato precisa prever `width` nos pinos desde já (padrão 1).

## Agrupamento numérico e chaves decimais (`bitGroup`)

Instâncias de entrada (`prim:switch`, `prim:push_button`) e saída (`prim:led`, `prim:probe`) podem conter um campo opcional `bitGroup: string`. Quando múltiplas instâncias pertencem ao mesmo `bitGroup`:
- O renderizador agrupa os pinos visualmente com uma chave decorativa (`{` para entradas à esquerda, `}` para saídas à direita).
- O valor inteiro decimal combinado é calculado e renderizado em tempo real.
- Para saídas com bit mais significativo ativo (ex.: 4 bits onde MSB = 1), o cálculo aplica complemento de dois exibindo o valor sinalizado negativo (como `-1`), essencial para depuração de somadores e ULA.
- Ao abrir qualquer componente embutido (ex.: NOT, NAND, Somador) para inspeção interna, chaves de teste interativas e LEDs acompanham as conexões de entrada/saída, permitindo testar o circuito diretamente por transistores. Ao aninhar o componente num circuito externo, o motor (`flatten.ts`) isola essas chaves para priorizar os fios externos sem conflito.

## Hierarquia de Composição das Portas e Circuitos Padrão

O projeto adota uma progressão de empacotamento didática e rigorosamente conectada até a base de transistores:

```
[Transistores CMOS] ──> NOT (Inversor)
                     ──> AND (6 transistores CMOS)
                          │
  ┌───────────────────────┴───────────────────────┐
  ▼                                               │
NAND (AND + NOT)                                  │
  │                                               │
  ▼                                               │
OR (NOT + NOT + NAND)                             │
  │                                               │
  ├───> NOR (OR + NOT)                            │
  ▼                                               │
XOR (OR + NAND + AND) <───────────────────────────┘
  │
  ├───> HALF ADDER (XOR + AND)
  ▼
ADDER / Full Adder (2 XOR + 2 AND + 1 OR)
  │
  ▼
4BIT ADDER (4 Full Adders em cadeia ripple-carry)
```

No canvas externo, as portas lógicas exibem seus respectivos símbolos ANSI distintos (`ansi-not`, `ansi-and`, `ansi-nand`, `ansi-or`, `ansi-nor`, `ansi-xor`), e os blocos aritméticos exibem encapsulamentos de circuito integrado (`chip`). Ao abrir qualquer componente que possua circuito interno com clique duplo bem rápido (`<= 220 ms`) ou pelo menu de contexto, o usuário visualiza exatamente os blocos constituintes e pode descer até os transistores CMOS individuais (a edição de rótulos fica restrita ao menu de contexto, evitando aberturas acidentais ao clicar repetidamente).
