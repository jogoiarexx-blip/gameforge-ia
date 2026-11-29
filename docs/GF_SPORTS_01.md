# GF-SPORTS-01 — Física esportiva compartilhada (Futebol Raiz V0.32)
js/sports-core.js é idêntico a src/game/sports-core.js do jogo. Ambos usam o mesmo cálculo de trajetória. Sem dependência de DOM ou Three.js.
- profiles: gramados seco, chuva e pesado.
- stepFreeBall(b,dt,profile): modifica estado {x,y,z,vx,vy,vz,curve}, SI, y vertical. Use passos de 1/60 s.
- predict(b,t,profile): cópia prevista em até 1,8 s.
- loftedDelivery(distance,throwing): velocidade e elevação de cruzamento ou lateral.
- segmentRisk(a,b,defenders): risco de interceptação de 0 a 1.
- sample(options): trajetória para laboratório.
Abra Laboratório multiplayer e futebol no Studio. Escolha gramado, velocidade, elevação e curva; simule e baixe o módulo. Não inclui motor de partidas, arbitragem, animações, CPU coletiva ou geração automática de futebol.
Validação: arquivos idênticos, distâncias após 2 s a 15 m/s: 14,964/17,755/11,736 m. Cruzamentos de 12/24/36 m atingem 1,35 m sem interferência; erro máximo entre previsão e 72 passos de 4,89e-14 m. Testes Node adicionados, suíte completa e navegador não verificados.
