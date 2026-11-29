# GF-AGENT-01 — AI Studio

No Studio, crie ou restaure um jogo, escreva a melhoria e abra **AI Studio · Central de agentes**. Clique Planejar equipe. Escolha preferências de modelo e exporte o manifesto JSON. O plano é reconstruído antes da exportação com os arquivos atuais.

Reaproveita o GF-ARCH-14: arquitetura, gameplay, gráficos e QA. Inclui arquivos permitidos, revisões, critérios de aceite e restrições. Não contém credenciais, não inicia agentes, não executa comandos, não envia código para serviços e não altera os arquivos do jogo. A seleção de modelo vale apenas para esta sessão da página.

Próximo checkpoint: backend autenticado para provedores reais, limites de custo e aprovação explícita. Sem publicação automática.

Teste: node --test tests/agent-studio.test.js; também testar a interface em navegador desktop e mobile.
