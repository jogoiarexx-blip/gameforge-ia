# FM2-02 — Dataset especializado, versão 2

1.000 exemplos sintéticos gerados por 100 famílias de sintomas (10 classes, 10 famílias por classe, 10 moldes por família). Treino: 700; validação: 100; teste: 200. Famílias não atravessam os conjuntos; os moldes linguísticos são compartilhados. São 100 cenários-base, não mil incidentes independentes. Mais 8 cenários autorais inspirados em fontes de quatro repositórios, com revisão e caminho, em auditoria separada. Não são bugs confirmados nem dados reais coletados de jogadores.

Baseline sem retreinar: modelo FM2-01 no teste v2: 29/200 top-1; 11/22 sugestões aceitas corretas; 11 erradas aceitas. Auditoria: 4/8 top-1. Resultados dependem dos rótulos escolhidos e das similaridades com o piloto anterior; não são benchmark independente. Não ajustar hiperparâmetros usando o conjunto de teste; usar validação, manter auditoria separada. A distribuição sintética não mede generalização real. Preservar pesos atuais até FM2-03; dataset-v2.json não é carregado no navegador. Testes automatizados adicionados.

Correção paralela: central avançada inicia recolhida, conforme testes de layout da versão integrada. A correção foi publicada também na branch de integração 1.0.
