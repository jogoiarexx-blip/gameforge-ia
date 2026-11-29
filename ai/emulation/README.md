# IA de emulação — GF-EMU-02

Pasta exclusiva para os módulos de diagnóstico offline. Abra index.html via GitHub Pages ou servidor estático local. A base curada GF-EMU-01 continua compartilhada com o Studio em js/repository-knowledge.js. Os novos módulos, interface e estilos ficam aqui. Os testes de integração estão em tests/emulation-lab.test.js para o CI existente.

- lab.js: classificação de logs com trechos e linhas, comparação hexadecimal de capturas, simulador textual de um subconjunto aritmético MIPS32/ARM32, roteiro de investigação e esqueleto C++ de teste.
- ui.js / index.html / lab.css: interface estática, sem API, sem upload e sem execução de código colado.
- PS1, N64, PSP e Dreamcast são referências conceituais, não auditorias dos nossos repositórios. Não há decodificação binária, flags, execução de ROM, memória virtual ou temporização no simulador.

Validar: node --test tests/emulation-lab.test.js e npm test. Não confundir hipótese com causa confirmada. Não publicar dumps, ROMs, BIOS, chaves ou fontes proprietárias.
