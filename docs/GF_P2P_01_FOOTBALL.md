# GF-P2P-01 / GF-FOOTBALL-01
Integração com Futebol Raiz 2002 V0.31. O módulo js/p2p-core.js é idêntico ao src/network/p2p-core.js do jogo e não depende do DOM, WebRTC ou Three.js. Pode ser reutilizado em outros projetos.
- metrics/observe: sequência monotônica, lacunas, intervalo de simulação e jitter.
- bracket: interpolação entre snapshots e extrapolação máxima de 120 ms.
- inputGate/acceptInput: rejeita direção obsoleta.
- interval: cadência 66/100/150 ms conforme congestionamento/RTT/jitter.
- quality/simulate: diagnóstico e laboratório determinístico.
No Studio, abra “Laboratório multiplayer e futebol” na área de prévia. Simule condições de rede, baixe o JS ou exporte o modelo GLB original. O GLB tem 26 clipes e variantes de cabelo e luvas a selecionar no runtime. Não inclui o motor de futebol inteiro.
No Futebol Raiz, protocolo 31 utiliza dois canais WebRTC: snapshots e movimentos contínuos descartáveis; comandos, início e resultados confiáveis. TURN opcional com credenciais fornecidas pelo jogador. Não existe servidor de salas, TURN hospedado, migração de host ou reconexão de uma sessão destruída. A integração no GameForge é biblioteca e laboratório funcionais no código; o gerador de jogos ainda não injeta automaticamente o multiplayer em todos os gêneros.
Validação em JS: 180/180 estados aceitos na simulação sem perda, 174/180 em 80 ms/20 ms/5%, 110/180 em 180 ms/90 ms/20% (latência unidirecional; perdas observadas incluem descarte por ordem, não apenas perdas do transporte). Testes focados do núcleo e transporte simulado passaram. Suite Node completa, navegador, WebRTC e deploy Pages não verificados.
