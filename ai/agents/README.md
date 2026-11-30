# GF-AGENT-01 — execução autônoma limitada

Agentes reais de software (funções especializadas, sem LLM independente): interpretação multiárea com rede neural e regras; proteção conservadora de restrições; grafo textual de dependências; análise C/C++/Python/Assembly; diagnóstico de logs, comparação de traces quando fornecidos; recuperação de referências e memória; reparo sintático JSON em cópia; QA. Cada etapa registra executado, ignorado ou erro; falhas isoladas não bloqueiam as demais. Não executa código de usuário, não aplica arquivos e não faz push. Não é sandbox de execução geral. O CLI usa Node --check para JS/CJS/MJS, sem executar os scripts; .js tratado como CommonJS, use .mjs para ESM. O navegador não tem essa verificação. Não há teste de gameplay, não há nova rede treinada neste checkpoint. Feedback existente continua disponível; a memória local guarda resumos explicitamente e busca histórico por palavras, sem alteração de pesos. O agente de emulação lê casos anteriormente registrados no laboratório. 

## Rodar

Abra ai/agents/ via Pages ou execute `node ai/agents/cli.cjs ai/agents/example.json`. O CLI recebe um manifesto JSON com command, files (mapa caminho → conteúdo), log, architecture e opcional trace {expected,actual,through} e memory (registros compatíveis). Saída JSON em stdout. Verifique `node --test tests/autonomous-agents.test.js`. Correção limitada a BOM e vírgula final fora de strings, somente se JSON original falha e candidato passa. Não garante semântica. Restrições explícitas bloqueiam qualquer reparo. Não usar dados secretos. 

Experimento local de núcleo: 8/8 verificações isoladas; o adaptador simulado de emulação tinha interface incorreta, portanto esse experimento não validou o módulo integrado. CI real separado. Reparo exige JSON explícito e respeita arquivos nomeados, negation e instruções somente análise.
## Reparo de imports ESM

Em solicitações explícitas de correção de imports, o executor também pode acrescentar extensão .mjs a um import relativo de uma linha em arquivo .mjs, quando o destino único existe no workspace e o grafo confirma a redução de dependências não resolvidas. Não altera arquivos originais; ambiguidades, comentários de bloco e templates são recusados. No CLI, exige que a sintaxe antes e depois passe. No navegador, valida somente o grafo textual. Não garante resolução em runtime nem comportamento.

Verificação integrada posterior com módulos reais (rede, grafo, código nativo, emulação, trace e memória) passou em entrada sintética, com catálogo e CLI de sintaxe não exercitados nessa execução. A rotina de import foi exercitada com grafo real: 1 dependência ausente → 0; ambiguidade e restrição bloqueadas.

## GF-AGENT-02

Ciclo em cópia de memória: executar agentes, revisar separadamente o diff/parse/grafo, aceitar apenas alterações estreitas, repetir análise até não haver reparos suportados ou limite (5 rodadas, máximo 8). Falhas interrompem o ciclo; nenhuma escrita ou execução do projeto. Se o limite for atingido, a última análise pode anteceder a última edição. 8 verificações sintéticas executadas com núcleo e grafo reais. Sem promessa de correção de bugs de gameplay.

## GF-AGENT-03 — investigação local de repositório

`node ai/agents/repo-cli.cjs /caminho/do/repo "corrigir sintaxe JSON settings.json" checks.json`

Indexa arquivos rastreados no Git (conteúdo da working tree, não necessariamente HEAD), até 1500 arquivos/8 MiB, escolhe até 30/200 mil caracteres por relevância, adiciona dependências próximas quando possível. Exclui links simbólicos, binários, diretórios de assets/ROMs/vendor e nomes sensíveis; não é DLP. Reporta hashes, revisão, truncamento e escopo. Em seleção parcial, candidatos de import são retidos conservadoramente. Checks JSON declarativos (json-valid ou json-equals com key array e expected) rodam antes/depois sem executar código do projeto; experiência verificada é exportada no relatório apenas se houver melhora e todos os checks passarem. Nenhuma gravação automática ou publicação. Relatórios podem conter código: revisar antes de compartilhar. Não inclui LLM local nem sandbox de execução arbitrária. Teste controlado do seletor, ciclo e checks executado; teste Git real incluído para CI.

Se algum check declarado falhar, não for executado ou um agente reportar erro, a exportação de candidatos é bloqueada. As evidências retêm a comparação do candidato rejeitado. O leitor ignora variáveis GIT_* herdadas para não redirecionar o repositório.

## GF-AGENT-04 — LLM local opcional

Instale Ollama, baixe um modelo permitido (ex.: `ollama pull qwen2.5-coder:1.5b`) e execute `node ai/agents/local-model-cli.cjs ai/agents/local-model-example.json qwen2.5-coder:1.5b --allow-local-model`. O CLI usa HTTP exclusivamente para 127.0.0.1:11434/api/chat, sem redirecionamento ou download automático. O servidor Ollama deve estar sob seu controle e configurado para inferência local; não envie segredos. Modelos permitidos: qwen2.5-coder:0.5b, qwen2.5-coder:1.5b, qwen2.5-coder:3b, qwen2.5-coder:7b. O contexto de 24 mil caracteres é teto de entrada, não garantia de caber em 4096 tokens; selecione poucos trechos relevantes. Respostas estruturadas, até 4 substituições exatas, apenas arquivos explicitamente autorizados, até 2 tentativas com feedback de reprovação. Valida sintaxe, checks JSON e novas dependências textuais; não executa código do projeto, não escreve, não publica. Mesmo que os checks passem, revisão humana obrigatória. No teste controlado com transporte simulado: 8 verificações passaram; inferência real Ollama ainda não testada. A IA neural própria permanece funcional sem este adaptador. Referência: https://github.com/ollama/ollama/blob/main/docs/api.md.

### Modo híbrido

`node ai/agents/hybrid-cli.cjs ai/agents/hybrid-example.json` usa somente os agentes próprios. Adicione `qwen2.5-coder:1.5b --allow-local-model` para autorizar fallback Ollama quando nenhuma proposta determinística existir e não houver erro do agente. O manifesto define `contextPaths` (somente estes textos são enviados ao modelo) e `allowedPaths` (caminhos editáveis). Não ativa modelo quando o agente determinístico já encontrou proposta ou está em falha. Quatro cenários de despacho exercitados com adaptadores simulados; CI e inferência real pendentes. Não executa nem aplica código.

## GF-AGENT-05 — evidências e memória local

`node ai/agents/verify-cli.cjs ai/agents/verify-example.json` executa verificações JSON e textuais declaradas em uma cópia, antes/depois. `--record-verified memory.json` grava explicitamente apenas evidências com melhora e todos os checks aprovados, deduplica por SHA-256 de fonte/candidatos/testes, retém 200 registros. Não grava código nem logs, não executa JS/C++ do projeto. Hashes identificam dados, não são assinaturas nem comprovam autoria. Memória é local, não altera pesos e não constitui sandbox geral. Teste controlado positivo e negativo executado. CI Node testa também persistência em pasta temporária.

Correção de teste Chromium: congelar cronômetro com pausa antes de salvar a missão de aquário, comparar estado gravado com estado em memória e capturar a restauração no mesmo evento de continuar. Igualdade exata preservada; confirmação Chromium pendente.

### Testes de comportamento em contêiner (opcional, Linux)

`node ai/agents/sandbox-cli.cjs ai/agents/sandbox-example.json sha256:<ID da imagem Node local> --allow-container-tests`. Use somente uma imagem Node confiável, já instalada, e testes revisados por você. Docker local, sem pull, rede, privilégios adicionais ou montagem do repositório original; copia somente arquivos declarados em pasta temporária, montagem somente leitura, 256 MiB, 1 CPU, 64 processos, 45 s por execução. Compara falha inicial e sucesso candidato; testes e package.json protegidos. O resultado é limitado ao teste fornecido e saída TAP não é prova contra código malicioso. Docker não é uma barreira absoluta de segurança; não execute fontes hostis. Contrato exercitado com fixture; execução Docker real ainda não confirmada. Nenhum auto-apply ou push.

## GF-AGENT-06 — evidências especializadas de recompilação

`node ai/agents/recomp-cli.cjs ai/agents/recomp-example.json` compara campos por checkpoint para PS3, PS2, SNES, PS1 e GBA. Identidade do jogo/roteiro por SHA-256 declarado, arquitetura e cena iguais, horizonte explícito e ausência de campos bloqueiam comparação inválida; identifica primeiro checkpoint divergente, não primeira instrução real. Benchmark exige três pares, separa FPS apresentado/frame-time de flips e VBlanks, exclui instrumentação e falta de equivalência visual/gameplay declarada. As quatro fontes foram inspecionadas nesta revisão e registradas por blob. 11 verificações sintéticas executadas; dados GTX 1050 no exemplo são fictícios, não benchmark do hardware. Nenhum recomp executado ou alterado. Não há tradução automática de opcodes nem LLM novo treinado.

Interface estática `ai/agents/recomp.html` permite carregar manifesto local e executar exemplo sintético. Trace e benchmark em conjunto também exigem mesmas builds declaradas. Teste adicional de incompatibilidade de build passou; interface Chromium ainda não exercitada.

## GF-AGENT-07 — central colaborativa

`node ai/agents/team-cli.cjs ai/agents/hybrid-example.json` executa interpretação, grafo, reparo iterativo e revisão com dependências explícitas. Fila sequencial determinística, evidências serializadas e entregues somente aos dependentes, validação de ciclos, tentativas limitadas, orçamento lógico de custo/saída e bloqueio de propostas conflitantes no scheduler genérico. Não é limitação de tempo/CPU do sistema operacional; handlers são confiáveis e síncronos. O time integrado usa um único produtor de candidatos. Nenhuma escrita, publicação ou execução do projeto. 7 verificações sintéticas do scheduler executadas; testes integrados adicionados ao CI.

Verificação integrada real do núcleo/grafo/ciclo/checks: quatro etapas concluídas, JSON corrigido e teste aprovado; expectativa incorreta bloqueia candidatos, fonte original preservada. Orçamento incompleto também retém candidatos.

## GF-AGENT-08 — memória de experiências entre projetos

`node ai/agents/experience-cli.cjs learn ai/agents/experience-example.json memory.json` reexecuta os checks declarativos em cópias e registra resultado positivo ou negativo, com metadados declarados pelo usuário, hashes SHA-256 e IDs dos checks. `node ai/agents/experience-cli.cjs recall ai/agents/experience-query-example.json memory.json` recupera por área, termos, arquitetura e projeto, separando sugestões de alertas. Até 200 registros, deduplicação, lock de escrita e atualização por rename. Não guarda arquivos-fonte/candidatos, mas sintomas e lições são texto do usuário: não incluir segredos. Nenhum patch reutilizado automaticamente, nenhum treino de pesos, nenhuma prova de transferência ou assinatura. Resultados demonstram apenas checks JSON/texto fornecidos. Oito verificações controladas do núcleo passaram, persistência real pendente no CI.

A equipe consulta memória antes de reparar. `node ai/agents/team-cli.cjs ai/agents/hybrid-example.json --memory memory.json` recupera casos por categoria do intérprete e repassa recomendações/alertas como evidência consultiva ao agente de reparo; não altera algoritmos de reparo nem aplica lições automaticamente. Teste integrado com núcleo/grafo/ciclo/checks reais passou: cinco tarefas, uma lição recuperada, reparo JSON validado.

## GF-AGENT-09 — treino neural baseado em experiências

`node ai/neural/experience-train.cjs ai/neural/experience-training-demo.json` reproduz o experimento. Entradas exigem registros positivos de checks declarados e categoria revisada explicitamente; rejeitados e não revisados são excluídos. Separação por projeto, mínimo 8 exemplos/3 classes por divisão, replay do treino original, avaliação em holdout/fresh existentes e projetos reservados, bloqueio por regressão por classe ou rotas incorretas e exigência de melhora no conjunto reservado. Não modifica pesos oficiais; CLI só entrega pesos candidatos quando gate passa. Registros locais não assinados e categoria humana não provam resolução do sintoma. Demonstração contém 30 registros artificiais com verificações de configuração artificiais e identificadores fictícios, não experiências reais dos jogos. 18 treino/12 avaliação; resultado reproduzível em experience-training-metrics.json. Nenhum modelo promovido automaticamente.

## GF-AGENT-10 — arquitetura alternativa leve

`node ai/neural/adaptive-train.cjs` reproduz comparação da rede oficial, classificador de centroides TF-IDF com termos/trigramas e ensemble conservador. 64 exemplos novos manuais, 24 exemplos reservados manuais, sem duplicatas normalizadas com corpus existente. Treino de centroides sobre 240 exemplos; não é nova rede neural. Ensemble usa scores não calibrados e consenso para encaminhar. Gate impede queda de acertos, rotas corretas ou aumento de rotas erradas por conjunto e por classe, exige melhora no reservado. Nenhuma promoção automática ou alteração de pesos oficiais. Dados sintéticos da mesma autoria não constituem benchmark independente.

Planejador consultivo `ai/agents/command-plan.html` / `node ai/agents/command-plan-cli.cjs "melhorar FPS e corrigir shader e depois testar"` separa tarefas, preserva delimitadores entre aspas, liga dependências explícitas, extrai restrições e sugere critérios de aceite por categoria. Publicação exige aprovação; não executa o plano nem amplia autorização do núcleo. Seis verificações sintéticas com intérprete e rede reais passaram. Gramática limitada, não compreensão geral.
