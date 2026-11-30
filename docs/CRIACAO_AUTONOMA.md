# Criação autônoma — primeiro ciclo integrado

O painel Criar e testar automaticamente interpreta pedido/GDD, gera um projeto com os motores locais e executa os cenários GF15 em iframe isolado. O projeto aberto permanece intacto até Usar candidato. Antes da substituição, o Studio solicita o download automático de um backup JSON ou ZIP com os GLBs.

Falhas e erros bloqueiam o uso; observações inconclusivas exigem revisão e são exibidas no relatório. Alterar pedido, opções ou projeto invalida o candidato. O relatório acompanha a exportação e o backup.

## Evidência desta entrega

- 844 testes Node passaram.
- Navegador: arena 2D com três fases; canvas, erros, avanço de frames e movimento passaram; candidato abriu no Studio com exportação habilitada.
- Teste isolado fica visível durante a execução para reduzir throttling. As amostras esperam ao menos 1,2 s; isso não mede FPS.
- A pasta ai agora acompanha o artefato Pages, permitindo carregar os módulos integrados.

## Limites

A criação usa os geradores locais existentes, sem inferência de LLM, treinamento ou programação de sistemas inéditos neste ciclo. Não há reparação automática neste fluxo. Os testes básicos não concluem campanhas, não validam cada fase, vitória/derrota, chefes, salvamento, qualidade artística ou desempenho em GTX 1050. Nenhum resultado afirma que o jogo completo foi verificado. O próximo passo é adicionar roteiros por gênero para progressão e final de campanha antes de ampliar a autonomia de correção.
