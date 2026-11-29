# FORGE-AI-06 — Biblioteca especializada offline

36 técnicas originais, organizadas em 14 categorias. Cada entrada tem sintoma, orientação, exemplo textual, verificação e limite. A busca lexical normaliza acentos, considera título, palavras-chave e sintoma, permite filtro e não retorna resultados sem correspondência. O Core e o diagnóstico estático consultam o catálogo automaticamente; o painel permite consulta independente, inclusive sem jogo gerado. Funciona no GitHub Pages sem Ollama ou API externa.

Exemplos são ilustrativos, não scripts completos, não são executados, não constituem evidência de teste e não são aplicados automaticamente. APIs Three.js dependem da versão. As seis transformações do checkpoint 05 continuam sendo as únicas regras de correção específicas da ForgeMind. A biblioteca não altera a capacidade de geração do motor nem comprova ganhos de FPS. Próxima etapa: aprendizagem baseada em resultados verificáveis e regressões reais.

Teste: node --test tests/forgemind-knowledge.test.js; validar também o painel no navegador.
