# IA de emulação — GF-EMU-02

Pasta exclusiva para os módulos de diagnóstico offline. Abra index.html via GitHub Pages ou servidor estático local. A base curada GF-EMU-01 continua compartilhada com o Studio em js/repository-knowledge.js. Os novos módulos, interface e estilos ficam aqui. Os testes de integração estão em tests/emulation-lab.test.js para o CI existente.

- lab.js: classificação de logs com trechos e linhas, comparação hexadecimal de capturas, simulador textual de um subconjunto aritmético MIPS32/ARM32, roteiro de investigação e esqueleto C++ de teste.
- ui.js / index.html / lab.css: interface estática, sem API, sem upload e sem execução de código colado.
- PS1, N64, PSP e Dreamcast são referências conceituais, não auditorias dos nossos repositórios. Não há decodificação binária, flags, execução de ROM, memória virtual ou temporização no simulador.

Validar: node --test tests/emulation-lab.test.js e npm test. Não confundir hipótese com causa confirmada. Não publicar dumps, ROMs, BIOS, chaves ou fontes proprietárias.

## GF-EMU-03

Análise heurística C/C++, Python e Assembly; grafo textual de chamadas e imports; pendências com prioridade e proposta de teste; lacunas em intervalos executáveis; primeira divergência entre checkpoints com horizonte explícito. Fontes de cinco arquivos realmente lidos em quatro repositórios, com SHA e link em code-lab.js. Não é parser AST, desassemblador, compilador ou gerador automático de diffs. Teste: `node --test tests/emulation-code-lab.test.js`.

## GF-EMU-04

Memória explícita local (localStorage, máximo 150 tentativas) com status hipótese/resultado positivo ou negativo relatado, evidência obrigatória para resultados, busca por sintomas, cautela entre arquiteturas, backup JSON com mesclagem e conflitos rejeitados. Gerador de diff para versões LF de um arquivo existente e sugestão restrita de literal unsigned; nenhuma aplicação, compilação ou verificação automática. Benchmark pareado de FPS apresentado ou frame-time com mínimo de três pares e hardware identificado; os dados são fornecidos pelo usuário. Sem upload ou treino de pesos. Teste: `node --test tests/emulation-memory.test.js`.

## GF-EMU-05

Coordenador determinístico com seis agentes especializados (CPU, GPU, recomp/decomp, performance, correção, auditoria). Roteamento por sinais e evidência; dependências explícitas, recuperação de referências e memória, integração opcional de logs/código/benchmark/checkpoints, relatório Markdown exportável. Agentes são módulos locais de regras, não modelos independentes. A auditoria nunca concede permissão de aplicar/publicar. Teste: `node --test tests/emulation-agents.test.js`.

## GF-EMU-06

MLP supervisionada 256→16→6, 4214 parâmetros, hash de palavras/trigramas, tanh/softmax, treinamento SGD determinístico em 84 frases sintéticas e holdout de 24 frases. Não são logs reais; divisão por frase, não por repositório. Pesos exportados e avaliação em neural-evaluation.json. Rodar `node ai/emulation/train-neural.cjs` para reproduzir. A classificação é auxiliar: só adiciona agente, nunca remove os selecionados por regras e não muda a auditoria. Abstenção por vocabulário, margem e score não calibrado. Sem treino automático a partir de memória. Teste: `node --test tests/emulation-neural.test.js`.

## GF-EMU-07

Corpus de 68 sementes e 612 variantes; 56 paráfrases rastreáveis a arquivos de cinco projetos, holdout de 29 frases (três outros projetos e negativos sintéticos). Não são 500 logs independentes. Candidata treinada e exportada separadamente; Critério conservador não cumprido; manter modelo GF-EMU-06. Comparação de múltiplas cláusulas e exportação de feedback explícito, sem treino automático. Reproduzir com node ai/emulation/train-corpus.cjs. Teste: node --test tests/emulation-corpus.test.js.

## GF-AI-INT-01 — integração nativa

A interface de emulação, Neural geral, agentes e feedback foi integrada ao Studio em #ai-workspace, sem iframe. As URLs antigas redirecionam ao painel correspondente. Os módulos continuam em ai/emulation, ai/neural e ai/agents; carregamento sob demanda. O botão de contexto copia nome, comando e até 30 arquivos de texto (200 mil caracteres) para análise dos agentes gerais, sem modificar projeto. A memória continua local. GF-EMU-08 (arquitetura neural maior) ainda não executado nesta integração.
