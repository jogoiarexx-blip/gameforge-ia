# FORGE-AI-02 — Memória local da ForgeMind

No Studio, abra ForgeMind · Memória de soluções. Informe projeto, problema, técnica, revisão de origem e evidência de teste; confirme a revisão manual para registrar. Busque por palavras-chave, consulte todas as entradas, exporte JSON ou remova individualmente. A consulta do Core também mostra até quatro referências locais correspondentes, sem alterar a decisão nem aplicar código.

Persistência: localStorage, chave versionada, limite de 100 entradas por navegador/origem. Não há sincronização entre dispositivos, importação de backup, embeddings ou treinamento de pesos. A exportação é uma cópia legível; restauração/importação é uma etapa futura. Dados não são enviados por este módulo. Evite segredos: não há criptografia própria. O status USER_ATTESTED indica apenas revisão declarada pelo usuário, não prova de QA automatizado. Não registrar automaticamente soluções não testadas.

Testes: node --test tests/forgemind-memory.test.js. Verificar também a persistência após recarregar a página e a busca em outro jogo no mesmo navegador. Próxima etapa: modelo de linguagem local por backend.
