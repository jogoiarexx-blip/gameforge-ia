# GF-FOOTBALL-01 — Futebol Raiz 2002

Referência: GDD Futebol Raiz 2002 v1.0 fornecido pelo autor, CP01–04 em escopo parcial. Novo criador separado, seguindo o padrão do voxel; não registra gênero no parser principal nem altera os motores existentes.

## Implementação
- `football-rules.js`: estado de 22 atletas, passo 60 Hz, bola independente, quatro subpassos, chute/passe/enfiada/cruzamento, contatos aproximados, placar, dois tempos, reinícios simples, CPU com formação 4-4-2 e goleiros de posicionamento básico.
- `football-runtime.js`: câmera de transmissão, campo 105×68, atletas procedurais, animação simples, teclado, gamepad padrão, toque multitouch, pausa e reinício.
- `football-builder.js`: exportação offline com Three.js local e licença. Prévia isolada via iframe.

## Evidência
Cinco verificações diretas do núcleo em JavaScript passaram durante a implementação (22 atletas, chute, gol, saída, simulação finita). Testes Node adicionados em `tests/football.test.js` mas suíte completa, prévia WebGL, exportação ZIP e dispositivos reais ainda não foram executados. Não afirmar metas de FPS nem conformidade completa das regras.

## Próximos checkpoints
1. Testar navegador e exportação, melhorar recepção e seleção de jogador, calibrar movimentação/IA e colisões de postes, conceder reinícios exclusivos à equipe correta.
2. Domínio orientado, força de chute, desarme, carrinho, fintas, goleiros animados; impedimento, faltas, vantagem e pênaltis.
3. Formações editáveis, atributos, GLB animado, arbitragem, radar e estatísticas; 8 clubes e dois estádios.
4. Treino e multiplayer local; depois campeonatos, carreira e P2P. Medir GTX 1050 e Android antes de declarar desempenho.
