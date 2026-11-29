# GF-NN-01 — rede neural local

MLP supervisionada: 384 atributos hash de palavras e trigramas, 20 neurônios tanh, 8 saídas softmax, 7868 parâmetros. SGD com retropropagação, seed 19371, 120 épocas. Dataset sintético PT-BR criado manualmente: 96 treino, 32 teste separado (mesmo domínio, sem amostras reais independentes). Acurácia top-1 treino 96/96; teste 23/32. Scores não calibrados; limiar 0,55 e margem 0,15 encaminham casos incertos para revisão. Não usa rede para inferência além de carregar pesos estáticos. Não é LLM, não corrige código, não executa agentes. Não enviar dados privados ao dataset público. Não substitui as regras do Studio: laboratório separado, acessível pelo menu.

Reproduzir: `node ai/neural/train.js` e `node --test tests/neural-network.test.js`. Para avaliar generalização, coletar comandos inéditos rotulados por pessoas e congelar novo conjunto antes de retreinar.
