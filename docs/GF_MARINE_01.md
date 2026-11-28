# GF-MARINE-01 — Sobrevivência marítima reutilizável

Fonte: Maré Perdida, commit [0822dfa](https://github.com/jogoiarexx-blip/mare-perdida/tree/0822dfa3863c18da8faea0bab0437d11b2aadab0). Adaptação para JavaScript serializável no Studio, não cópia integral do runtime TypeScript.

## Rastreabilidade
- [Ocean.ts](https://github.com/jogoiarexx-blip/mare-perdida/blob/0822dfa3863c18da8faea0bab0437d11b2aadab0/src/world/Ocean.ts): fórmula analítica de ondas; shader de baixo custo adaptado, sem normais complexas.
- Grid.ts + StructureGraph.ts: grade conectada, núcleo 2x2, BFS, massa e empuxo simplificados. Apenas madeira e módulos de camada única.
- Inventory.ts + data/recipes.ts: mochila 20 slots, 8 atalhos, empilhamento, movimentação, custo e fabricação atômica; catálogo reduzido.
- Survival.ts: taxas de fome, sede, vigor e oxigênio; oxigênio e vigor são regras, natação e corrida ainda não ligadas.
- Navigation.ts: remo manual e bloqueio por âncora fabricada.
- Runtime próprio: câmera superior, detritos determinísticos, coleta a até 5m, purificador simplificado, interface touch, passo fixo de 60Hz. Jogador representativo fixo no convés; não há locomoção pessoal.
- Builder: exporta ZIP com Three.js local; não registra gênero no parser principal.

## Evidências
Oito verificações diretas do núcleo JS passaram: âncora não gratuita, progressão de âncora, bloqueio de movimento, conectividade, proteção do núcleo, fabricação de remo, navegação, oxigênio e determinismo (agrupadas em oito afirmações). Testes Node adicionais presentes, não executados nesta sessão. Prévia WebGL e ZIP real não testados; sem metas de desempenho verificadas.

## Próximos checkpoints
- GF-MARINE-02: locomoção, colisões, natação, gancho, pesca, produção, inventário completo e construção por níveis.
- GF-MARINE-03: ilhas e chunks, LOD, flora/fauna, exploração e recursos.
- GF-MARINE-04: tubarões, combate, mergulho, naufrágios e equipamentos.
- GF-MARINE-05: missões, save IndexedDB com validação e recuperação, opções, HUD.
- GF-MARINE-06: WebRTC, host autoritativo, validação de inventário/construção/combate e save cooperativo.
- GF-MARINE-07: parser de GDD, perfis de jogo, QA do Studio, benchmark em Android e GTX 1050 e integração após testes.

Não declarar paridade com o Maré Perdida. Não alterar os saves do jogo original. Nenhum arquivo do repositório original foi modificado.
