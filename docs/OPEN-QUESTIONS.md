# Questões em aberto e decisões

Agentes de IA e colaboradores: **não decidam sozinhos** nada da lista "Em aberto". Perguntem. Ao decidir, mover o item para "Decididas" com a data e o motivo.

## Em aberto

| # | Questão | Proposta atual | Impacto |
|---|---|---|---|
| 4 | **Controle do transistor com valor `Z` ou `X`**: não conduzir, ou propagar `X` | Não conduzir e avisar | Comportamento de circuitos mal montados |
| 5 | **Editar um componente que já tem instâncias**: propagar para todas, ou criar nova versão | Propagar. Se um pino for removido, marcar fios soltos | Segurança de não quebrar circuitos existentes |
| 6 | **Peças de interação no modo livre**: confirmar que chave e LED entram na paleta inicial | Sim, entram | Primeira experiência |
| 7 | **Memória de carga em redes flutuantes** | Não simular na v1 | Realismo vs. simplicidade |
| 9 | **Portas lógicas como "modo rápido" opcional** (versão otimizada que não simula transistores) | Não na v1 | Desempenho de circuitos grandes |
| 10 | **Link compartilhável** (circuito codificado na URL) | Depois do M3 | Compartilhamento |
| 11 | **Hospedagem e domínio** | Site estático gratuito | Publicação |
| 12 | **Qual idioma a documentação do repositório terá**: só português, ou português e inglês | Português agora, inglês quando abrir a colaboradores | Alcance da comunidade |

## Pontos de atenção (para não esquecer)

- **Dois tipos de transistor, não um.** Sem o P, não se faz um inversor limpo.
- **Curto-circuito e fio solto são parte do ensino.** O motor precisa de `X` e `Z`, não só 0 e 1.
- **Circuitos de memória são laços.** O motor tem que iterar até estabilizar, e lidar com oscilação.
- **Peças de interação** (chave, LED, clock) são necessárias para o usuário enxergar algo.
- **Barramentos** são o que separa um registrador legível de uma maçaroca.
- **Desfazer e refazer** desde o início: sem isso, montar circuitos grandes frustra.
- **Formato de arquivo versionado** desde o primeiro dia, com migração.
- **Auto-referência** de componentes precisa ser bloqueada.
- **Acessibilidade** não pode depender só de cor.
- **Testes de tabela de verdade** dão segurança para qualquer contribuição de fora.

## Decididas

| Data | Decisão | Motivo |
|---|---|---|
| 2026-11-13 | O motor separa-se da tela em camadas independentes | Permite Web Worker, testes sem navegador e troca de tecnologia |
| 2026-11-13 | Componentes são guardados como JSON versionado | Legível, versionável no Git, fácil de compartilhar |
| 2026-11-13 | Hierarquia é achatada antes de simular | Mantém o motor rápido |
| 2026-11-13 | Portas lógicas são componentes, nunca primitivas | É o propósito pedagógico do projeto |
| 2026-11-14 | Nome do projeto definido como `logic-lab` (Portas Lógicas) | Alinhado com a proposta de evolução das portas lógicas |
| 2026-11-14 | Licença MIT adotada | Padrão aberto e permissivo definido no M0 |
| 2026-11-14 | Interface ao redor do canvas em Svelte 5 | Alta performance, reatividade limpa e pacote < 100 KB gzip |
| 2026-11-14 | Inspeção de componentes: Entrar na caixa por padrão | Desempenho e clareza com circuitos grandes; raio-x/zoom semântico opcional no futuro |
| 2026-11-14 | Símbolos de componentes: detecção automática de portas clássicas | Portas padrão (AND, OR, etc.) ganham símbolos ANSI; circuitos personalizados usam chips retangulares |
| 2026-11-14 | Tecnologia CMOS (NMOS + PMOS) confirmada | Permite lógica estática limpa, sem curto e consumo zero em repouso |
| 2026-11-14 | Fios em ângulos retos de 90° (ortogonais) | Esquema profissional, limpo e legível |
| 2026-11-14 | Esquema de cores customizável no painel de configurações | Acessibilidade completa, com suporte a temas e daltonismo |
| 2026-11-14 | Simulação em tempo real, velocidade ajustável e passo a passo | Didática para enxergar o sinal propagando nos transistores |
| 2026-11-14 | Tratamento pedagógico de curto-circuito (X) | Aviso explicativo amigável sem quebrar ou destruir o circuito |
| 2026-11-14 | Peças de interação completas | Chave toggle, botão push, LED e sonda de valor |
| 2026-11-14 | Salvamento automático local + Exportação/Importação JSON | Portabilidade e segurança sem necessidade de servidor |
| 2026-11-14 | Tabela de verdade automática para componentes combinacionais | Validação imediata do aprendizado do usuário |
| 2026-11-14 | i18n extensível (inglês padrão, português incluído, seletor com bandeiras) | Facilidade para a comunidade adicionar novas línguas |
| 2026-11-14 | Customização da grade do canvas e tema Blueprint | Opção de pontos, linhas quadriculadas, cor da grade e tema blueprint |
| 2026-11-14 | Barramentos (Buses): fio espesso com `/N` e peças `bus_splitter`/`bus_joiner` | Organização limpa e legível sem maçaroca de fios; cada bit mapeia para rede independente no motor |
| 2026-11-14 | Desempenho e limite de escala: meta de 5.000 transistores a 60fps | Otimizações com DSU eficiente e achatamento de hierarquia antes da simulação |
