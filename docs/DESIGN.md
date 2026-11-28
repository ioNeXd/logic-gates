# Design e experiência de uso

## Princípios

- **Confortável:** poucos elementos na tela, espaço para respirar, nada gritando.
- **Moderno e amigável:** cantos arredondados, sombras suaves, animações curtas e discretas.
- **Convidativo:** quem abre pela primeira vez deve saber o que fazer em segundos.
- **Feedback imediato:** todo sinal visível, toda ação com resposta.
- **Acessível:** nunca depender só de cor, tudo alcançável por teclado.

## Primeira tela: o modo livre

Ao abrir, o usuário vê:

- Uma **área livre** vazia, com fundo de pontos discretos (grade).
- Uma **paleta** com poucas peças: **Energia**, **Terra**, **Transistor N**, **Transistor P**.
- Duas peças de apoio na paleta, **Chave** e **LED**, para o usuário conseguir testar o que montou. Sem elas, o circuito seria invisível.
- Uma dica curta: "Arraste uma peça para começar" e um botão **Templates**.

> Nota de decisão: a descrição original dizia "energia, terra e registrador". Este documento assume que a intenção era **transistor**, já que o registrador é algo que o usuário constrói. Se for outra a intenção, ajustar aqui e em `OPEN-QUESTIONS.md`.

## Layout

```
┌────────────────────────────────────────────────────────────┐
│ Topo: nome do circuito · arquivo · desfazer/refazer · tema │
├───────────┬────────────────────────────────────┬───────────┤
│  Paleta   │                                    │ Inspetor  │
│ (busca +  │        Área livre (canvas)         │ (peça     │
│ categorias│        mover, ligar, zoom          │ selecion.)│
│  )        │                                    │           │
├───────────┴────────────────────────────────────┴───────────┤
│ Controles da simulação: ▶ ⏸ passo · velocidade · clock     │
└────────────────────────────────────────────────────────────┘
```

- **Paleta (esquerda):** categorias que abrem e fecham, campo de busca, "Minhas peças" no topo.
- **Área livre (centro):** arrastar, aproximar e afastar, selecionar várias peças, mover em grupo.
- **Inspetor (direita):** propriedades da peça selecionada. Recolhível. No celular vira painel inferior.
- **Controles de simulação (embaixo):** reproduzir, pausar, um passo, velocidade, modo instantâneo ou passo a passo.

## Interações essenciais

| Ação | Como |
|---|---|
| Colocar peça | Arrastar da paleta, ou clicar e depois clicar na área |
| Ligar fios | Arrastar de um pino a outro; fio acompanha a grade |
| Mover | Arrastar a peça; várias selecionadas movem juntas |
| Aproximar e afastar | Roda do mouse, gesto de pinça no celular |
| Navegar | Arrastar o fundo, ou espaço + arrastar |
| Desfazer e refazer | Atalhos padrão e botões |
| Criar componente | Selecionar peças → "Criar componente" → nomear pinos e dar nome |
| Abrir componente | Duplo clique para ver o que tem dentro (navegação por trilha/breadcrumbs); botão para voltar. Modo raio-x/zoom semântico opcional via botão |
| Alternar chave | Clique na chave |

## Mostrando o sinal

Cada fio e pino mostra o valor da rede:

| Valor | Cor sugerida | Reforço (não depender só de cor) |
|---|---|---|
| `1` | cor quente/viva | fio mais grosso ou com marcador |
| `0` | cor fria/apagada | fio mais fino |
| `Z` | cinza | fio tracejado |
| `X` | vermelho | ícone de alerta e mensagem |

- Opção de **paleta para daltonismo**.
- No modo passo a passo, o sinal pode **animar** andando pelo fio (desligado com `prefers-reduced-motion`).
- Passar o mouse sobre um fio ou pino mostra o valor em texto.

## Mensagens amigáveis

Curto-circuito, rede flutuante, circuito instável e controle indefinido aparecem como **avisos explicativos**, não como erros assustadores:

> "Energia e terra estão ligadas pela mesma rede. Isso é um curto-circuito. Veja o fio marcado em vermelho."

## Templates

- Botão **Templates** abre uma galeria com miniatura, nome e uma linha explicando o que o circuito ensina.
- Abrir um template **cria uma cópia editável**, o original nunca é alterado.
- Os templates seguem a trilha de `EXAMPLES.md`, do mais simples ao mais complexo.
- Dentro de cada template, uma nota curta sugere "o que observar" e "o que tentar mudar".

## Visual e Temas

### Paleta Base de Cores (Tema Dark Padrão)

| Token | Valor Hex | Aplicação Principal |
|---|---|---|
| `bg` | `#0b0f19` | Fundo principal da aplicação e do canvas |
| `surface` | `#131826` | Superfície de barras, cards, paleta e modais |
| `hover` | `#1b2236` | Estado de foco/hover de botões, itens e cards |
| `border` | `#263049` | Bordas e divisores de painéis e componentes |
| `text` | `#dbe2f2` | Texto principal com alto contraste |
| `muted` | `#7f8bab` | Textos secundários, atalhos e fios em estado de alta impedância (`Z`) |
| `accent` | `#3b82f6` | Destaque, seleção no canvas, logo e botões de ação primária |
| `success` | `#22e07a` | Nível lógico alto (`1`), botão reproduzir e estado estável |
| `warning` | `#ffc61a` | Estado pausado, oscilação e advertências |
| `danger` | `#ff4d6a` | Curto-circuito, nível indefinido (`X`) e ações destrutivas (excluir) |

- **Tema claro e escuro**, seguindo a preferência do sistema, com troca manual rápida.
- **Tema Blueprint (opcional):** visual clássico de engenharia com fundo azul técnico e linhas brancas/ciano.
- **Estilos de grade do canvas (customizável):**
  - Grade de pontos (*dot grid* - padrão discreto);
  - Grade quadriculada tradicional (*grid lines*);
  - Sem grade (*none*).
- **Personalização completa no painel de configurações:**
  - Ajuste de cor e opacidade da grade;
  - Cores dos fios para cada estado lógico (`0`, `1`, `Z`, `X`), com suporte a temas para daltonismo;
  - Espaçamento do magnetismo (*snap to grid*).
- **Fontes do sistema** (rápido, sem carregar arquivos de fonte).
- Cores com contraste mínimo **WCAG AA**.
- Peças com formas distintas, não só cores distintas.
- Escala de espaçamento e de cores definida em um único lugar (variáveis), para manter consistência.

## Acessibilidade

- Tudo alcançável por **teclado**: selecionar peça, mover com setas, ligar pinos, abrir menus.
- Rótulos e papéis (`aria`) nos botões, painéis e peças da paleta.
- Foco sempre visível.
- Alternativa em texto para o estado do circuito (lista de redes e valores).
- Respeitar `prefers-reduced-motion` e `prefers-color-scheme`.
- Alvos de toque com tamanho adequado no celular.

## Celular e toque

- Pinça para zoom, dois dedos para mover.
- Paleta e inspetor viram painéis que sobem de baixo.
- Edição de fios precisa de alvos grandes e um modo "ligar" bem claro.
- Aceitar que, para circuitos grandes, o desktop é a experiência principal.

## Ajuda e aprendizado

- Dicas curtas ao passar o mouse nas peças.
- Pequeno tour opcional na primeira visita.
- Cada template traz uma explicação curta do conceito.
- Futuro: modo "lição" guiado passo a passo.
