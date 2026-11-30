/* GF-AI-12 — exact replay and conflict detection, no automatic application. */
(function(root){
'use strict';
const paths=['game.js','style.css'];
function assertCurrent(guard,current){
 if(!guard||typeof guard.projectId!=='string'||!guard.projectId||guard.projectId!==current.projectId||guard.gdd!==current.gdd)throw Error('Projeto ou GDD mudou; gere outra proposta.');
 if(!guard.baseline||!Object.keys(guard.baseline).length)throw Error('Base ausente.');
 for(const p of Object.keys(guard.baseline))if(!paths.includes(p)||typeof guard.baseline[p]!=='string'||current.files[p]!==guard.baseline[p])throw Error('Conflito no arquivo '+p+'; gere outra proposta.');
}
function stage(report,current,L,O){
 if(report?.version!=='GF-AI-10'||report.mode!=='improve'||report.status!=='REVIEW_REQUIRED'||report.applied!==false||report.executed!==false||typeof report.goal!=='string'||!current.files?.['game.js']||!current.files?.['style.css'])throw Error('Somente propostas de melhoria para projetos ativos são suportadas.');
 const guard={projectId:report.projectId,gdd:report.gdd,baseline:{...report.baseline}};
 assertCurrent(guard,current);
 const c=L.context({mode:'improve',model:report.model,command:report.goal,files:guard.baseline,scope:Object.hasOwn(guard.baseline,'game.js')?'both':'style'});
 const rebuilt=L.proposal(c,{summary:report.summary,tests:report.proposedTests,edits:report.changes});
 if(!report.files||Object.keys(report.files).length!==Object.keys(rebuilt.files).length||Object.keys(rebuilt.files).some(p=>rebuilt.files[p]!==report.files[p]))throw Error('Proposta diverge das substituições exatas.');
 const files={...current.files,...rebuilt.files};
 // The Studio stores the design spec separately. This bridge may edit runtime
 // behavior but not the generated spec declaration until a synchronized adapter exists.
 const spec=s=>s.match(/const GAME_SPEC = (\{[^\n]*\});/)?.[0]||null;
 if(spec(current.files['game.js'])!==spec(files['game.js']))throw Error('Alteração do GAME_SPEC exige o editor de mecânicas do Studio.');
 const route=O.plan({instruction:c.command,spec:current.spec,files:current.files});
 const candidate=O.stage({currentFiles:current.files,proposedFiles:files,route});
 return {candidate,files,guard,applied:false,testsExecuted:0};
}
const api={assertCurrent,stage};if(typeof module!=='undefined')module.exports=api;else root.GameForgeProposalBridge=api;
})(typeof globalThis!=='undefined'?globalThis:this);
