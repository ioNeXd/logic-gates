# Arquitetura

## Ideia central

O projeto tem **duas metades que não se conhecem**:

```
[ Motor ]  só números: transistores, redes, valores. Não sabe desenhar.
[ Tela  ]  só desenho e interação. Não sabe calcular.
```

Entre as duas existe o **modelo**, que descreve o circuito como dados.

## Vocabulário

| Termo | Significado |
|---|---|
| **Primitiva** | Peça embutida no motor (energia, terra, transistor...). Lista em `COMPONENTS.md` |
| **Componente** | Circuito salvo com nome, pinos de entrada e saída. Pode conter primitivas e outros componentes |
| **Instância** | Uma cópia de um componente colocada dentro de um circuito |
| **Porta lógica** | *Gate*: NOT, AND, OR... É um componente, não uma primitiva |
| **Pino** | Entrada ou saída de um componente |
| **Fio** | Ligação visual entre pinos |
| **Rede** (*net*) | Conjunto de pinos eletricamente conectados, que compartilham o mesmo valor |

## Camadas e direção das dependências

```
ui  ──►  engine  ──►  model
 │                      ▲
 └──►  storage  ────────┘
```

- `model` não depende de nada.
- `engine` só depende de `model`.
- `storage` só depende de `model`.
- `ui` depende de todos. **Nenhum** deles depende de `ui`.

Essa regra deve ser verificada automaticamente (regra de lint ou teste de dependências).

## Estrutura de pastas

```
src/
  model/       tipos de dados: circuito, componente, instância, fio, biblioteca
  engine/      compilação (achatar a hierarquia), simulação, resolução de redes
  storage/     salvar e carregar JSON, validação, migração de versões
  ui/          canvas, paleta, painéis, controles de simulação, atalhos
  i18n/        textos por idioma
  templates/   exemplos prontos (em JSON, o mesmo formato do usuário)
tests/         testes do motor e do armazenamento
docs/          esta documentação
```

## Fluxo de dados

1. O usuário edita na **tela**. Cada edição é um **comando** (adicionar peça, ligar fio, mover, apagar) aplicado sobre o **documento** (o circuito em dados). Isso dá desfazer e refazer de graça.
2. Ao simular, o **compilador** achata a hierarquia: as instâncias de componentes são expandidas até sobrarem só primitivas e redes. Para o motor, a CPU inteira é uma lista de transistores e redes.
3. O **motor** roda em um **Web Worker** (uma linha de execução separada), para a tela nunca travar.
4. A cada passo, o motor envia à tela um retrato do estado (arrays de números, sem objetos), e a tela só desenha cores.

## Tecnologias propostas

| Peça | Proposta | Observação |
|---|---|---|
| Linguagem | TypeScript | Tipos ajudam em projeto aberto com muitos colaboradores |
| Empacotador | Vite | Divide o código e minimiza |
| Desenho | Canvas 2D | Milhares de formas sem pesar o HTML. WebGL só se medir problema |
| Interface ao redor | A decidir (Svelte ou Preact) | Pouco código enviado ao navegador. Ver `OPEN-QUESTIONS.md` |
| Testes | Vitest | Combina com Vite |
| Hospedagem | Site estático (GitHub Pages ou similar) | Sem servidor |
| Motor mais rápido (futuro) | Rust em WebAssembly | **Só se** a medição mostrar necessidade |

## Desempenho

- **Achatar na compilação:** a hierarquia existe para o humano, não para o motor.
- **Simulação por eventos:** só recalcular o que mudou.
- **Web Worker:** o motor fica fora da linha de execução da tela.
- **Desenho sob demanda:** redesenhar só quando algo mudou ou está visível.
- **Divisão de código:** o editor de componentes e os templates carregam sob demanda.
- **Medir antes de otimizar:** nenhuma troca de tecnologia sem medição.

## Persistência

- Circuitos e componentes são salvos como **JSON** versionado (`COMPONENTS.md`).
- Salvamento automático no armazenamento local do navegador, mais exportar e importar arquivo.
- Compartilhar = enviar o arquivo. Link compartilhável é uma ideia futura.

## Testes

- **Motor:** cada componente embutido tem teste de tabela de verdade.
- **Circuitos de referência:** inversor, NAND, latch e somador rodam como teste de ponta a ponta.
- **Armazenamento:** abrir arquivos de versões antigas deve continuar funcionando.
- **Dependências entre camadas:** teste ou lint que falha se `engine` importar `ui`.

## Internacionalização

Português e inglês desde o início. Todo texto visível vem de arquivos de idioma.
