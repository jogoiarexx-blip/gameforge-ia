# GF-NN-01 — rede neural local

MLP supervisionada: 384 atributos hash de palavras e trigramas, 20 neurônios tanh, 8 saídas softmax, 7868 parâmetros. SGD com retropropagação, seed 19371, 120 épocas. Dataset sintético PT-BR criado manualmente: 96 treino, 32 teste separado (mesmo domínio, sem amostras reais independentes). Acurácia top-1 treino 96/96; teste 23/32. Scores não calibrados; limiar 0,55 e margem 0,15 encaminham casos incertos para revisão. Não usa rede para inferência além de carregar pesos estáticos. Não é LLM, não corrige código, não executa agentes. Não enviar dados privados ao dataset público. Não substitui as regras do Studio: laboratório separado, acessível pelo menu.

Reproduzir: `node ai/neural/train.js` e `node --test tests/neural-network.test.js`. Para avaliar generalização, coletar comandos inéditos rotulados por pessoas e congelar novo conjunto antes de retreinar.

## GF-NN-02

Treino ampliado para 176 exemplos, incluindo 28 paráfrases de títulos reais de commits de seis repositórios (catálogo em provenance.json) e exemplos manuais. Não foram lidos diffs nem executados os projetos. Mesma arquitetura, pesos novos, filtragem de termos genéricos e maior peso em trigramas. Teste antigo 29/32, novo conjunto sintético 14/24 (modelo anterior 12/24). A avaliação antiga já era conhecida e não é cega; o novo conjunto foi escrito antes do treino, não é independente por autor. Router consulta o catálogo curado e sugere áreas; não altera código. 

Atenção: no teste novo, 9/15 encaminhamentos foram corretos, contra 6/8 no baseline. Não usar classificação como autorização automática; é somente uma proposta. Não houve validação independente por usuários reais.

## GF-NN-03

Feedback explícito local (150 exemplos, mínimo 8 em 3 categorias), deduplicação normalizada e bloqueio de exemplos dos conjuntos fixos. Fine-tuning de 24 épocas sobre modelo oficial com replay dos 176 exemplos originais, CPU em Web Worker, cancelamento, comparação por categoria e erros de encaminhamento, ativação local manual somente sem regressão, rollback e exportação explícita dos exemplos. O teste conhecido é proteção contra regressão, não validação independente. A demonstração usa 8 exemplos sintéticos, não feedback real. Não há autoaprendizado a partir de código executado, upload ou sincronização GitHub. Modelo oficial não é sobrescrito.

## GF-AGENT-01

Executor de agentes em `../agents/`, integrado à rede, memória e laboratório. Consulte o README da pasta; não é um LLM nem execução irrestrita.
