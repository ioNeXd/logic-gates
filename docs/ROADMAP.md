# Roadmap

Cada marco entrega algo **usável e testável**. Não começar o seguinte antes de fechar o anterior. Ao concluir um marco, atualizar a linha "Estado atual" do `AGENTS.md`.

## M0: Fundação do repositório

- Estrutura de pastas e configuração (TypeScript, empacotador, testes, lint)
- Regra automática de dependências entre camadas
- Integração contínua rodando lint, tipos e testes
- Licença e arquivos de comunidade
- Página inicial vazia publicada (valida a hospedagem)

**Pronto quando:** um clone novo instala, roda, testa e publica com um comando cada.

## M1: Motor mínimo

- Modelo de dados: peças, redes, fios
- Primitivas: energia, terra, transistor N e P
- Valores `0`, `1`, `Z`, `X` e resolução de redes
- Iteração até estabilizar e detecção de instabilidade
- Testes: todos os casos obrigatórios de `SIMULATION.md`

**Pronto quando:** inversor, NAND e latch SR passam nos testes, sem nenhuma interface.

## M2: Área livre

- Canvas com mover, aproximar, grade
- Paleta com as primitivas, mais chave e LED
- Ligar fios, mover, apagar, desfazer e refazer
- Cores por valor, com reforço além da cor
- Controles de simulação (reproduzir, pausar, passo)
- Salvar e carregar JSON (circuito inteiro)
- Tema claro e escuro, i18n português e inglês

**Pronto quando:** dá para montar e testar um inversor com o mouse e salvar o arquivo.

## M3: Componentes do usuário

- Selecionar peças e criar componente (pinos, nome, categoria, aparência)
- Biblioteca com categorias, busca, mover entre categorias
- Instâncias, abrir a caixa para ver dentro, voltar
- Compilador que achata a hierarquia, bloqueio de auto-referência
- Tabela de verdade automática para componentes combinacionais
- Exportar e importar bibliotecas

**Pronto quando:** o usuário cria um NAND e usa 4 deles para fazer um XOR.

## M4: Biblioteca de templates, parte 1

- Galeria de templates (níveis 0 a 2 de `EXAMPLES.md`)
- Portas lógicas e somadores como componentes embutidos feitos de transistores
- Texto explicativo e testes automáticos de cada template

**Pronto quando:** um iniciante abre o template do inversor e entende o porquê em poucos minutos.

## M5: Circuitos com memória

- Clock como peça
- Modo passo a passo com atraso de propagação visível
- Templates de nível 3 (latches, flip-flop, registrador, contador)

**Pronto quando:** o flip-flop só captura valor na borda do clock, e dá para ver isso passo a passo.

## M6: Barramentos e escala

- Pinos de vários bits, peças de dividir e juntar
- Simulação por eventos (se as medições pedirem)
- Orçamentos de desempenho verificados
- Templates de nível 4 (multiplexador, decodificador, ALU)

**Pronto quando:** uma ALU de 8 bits fica legível, sem maçaroca de fios, e roda fluida.

## M7: Computador mínimo (Concluído)

- Memória (matriz 4x4 bits com decodificador 2 para 4 e multiplexação de barramento)
- Contador de programa e decodificador de instruções (LDA, ADD, OUT, HLT)
- CPU mínima completa e programa de exemplo executando a soma binária 3 + 5 = 8 até a parada (HLT)
- Templates de Nível 5 integrados na galeria com suporte i18n
- Revisão geral de acessibilidade, contraste WCAG AA, navegação por teclado e testes automatizados

**Pronto quando:** a CPU mínima executa um programa curto de soma (concluído com 44 testes automatizados e bundle de 46.64 KB gzip).

## Contínuo (em todos os marcos)

- Acessibilidade, desempenho e i18n **não ficam para o fim**
- Atualizar a documentação junto com cada mudança
- Medir antes de otimizar

## Ideias fora do roteiro (sem compromisso)

- Link compartilhável, modo lição guiado, desafios com verificação automática
- Montador para a CPU do projeto
- Motor em Rust/WebAssembly (só se medir necessidade)
- Aplicativo instalável (PWA) para usar sem internet
