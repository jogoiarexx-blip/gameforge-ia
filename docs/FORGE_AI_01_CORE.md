# FORGE-AI-01 — ForgeMind Core

Crie ou restaure um jogo, escreva uma melhoria e abra ForgeMind · Inteligência própria offline. A consulta usa o motor incremental, o roteador e o catálogo existentes. Quatro resultados possíveis: candidato local, revisão obrigatória, revisão parcial, ou encaminhamento externo/manual. Restrições prevalecem sobre a recomendação local.

Não é um modelo neural, não chama serviços, não gera patches, não grava arquivos, não aprende automaticamente e não executa QA. A indicação local é heurística: prepare a proposta no fluxo de evolução existente, confira o diff, aprove e teste. Não há roteamento automático. Referências são sugestões de catálogo, não evidência de implementação.

Teste: node --test tests/forgemind-core.test.js (decisões com dependências simuladas); integração real e navegador exigem validação adicional.

Próximo: memória persistente de soluções aprovadas, com origem, teste e revisão explícita. Depois conectar um modelo local quantizado via backend.
