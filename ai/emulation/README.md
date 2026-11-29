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
