/* Advisory only: does not affect specialist selection or approval. */
(function(root){'use strict';
function mount(panel,getInput){if(!panel)return;const $=id=>panel.querySelector('#'+id);
 $('fm201-run').addEventListener('click',()=>{try{const q=$('fm201-query').value.trim()||getInput().instruction;if(!q.trim())throw Error('Informe um problema.');const selected=$('fm201-model').value,b=selected==='v2'?root.GameForgeForgeNeuralV2:null,r=root.GameForgeForgeNeural.classify(b?b.model:root.GameForgeForgeNeuralWeights,q);if(b){const p=b.policy;r.accepted=!!p&&r.label!=='other'&&r.known>=p.known&&r.score>=p.score&&r.margin>=p.margin;}$('fm201-status').textContent=r.accepted?'Sugestão: '+r.label:'Modelo se absteve; consulte as regras ou selecione especialista manualmente.';$('fm201-result').textContent=r.scores.map(s=>s.label+': '+(s.score*100).toFixed(1)+'%').join('\n')+'\n\n'+(b&&!b.policy?'Sugestões desativadas: precisão insuficiente na validação. ':'')+r.warning;}catch(e){$('fm201-status').textContent=e.message;$('fm201-result').textContent='';}});
}
root.GameForgeForgeNeuralUI={mount};})(globalThis);
