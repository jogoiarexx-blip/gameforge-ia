/* GF-EMU-02: deterministic offline diagnostic helpers, not a full emulator. */
(function(root){
'use strict';
const norm=s=>String(s??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const rules=[
 ['opcode',/\b(?:unimplemented|unsupported|unknown|illegal|invalid)\s+(?:opcode|instruction)|(?:opcode|instrucao)\s+(?:nao implementad[oa]|desconhecid[oa])\b/,'Instrução não implementada','Confirmar arquitetura, modo, opcode bruto e PC; criar vetor de registradores/flags antes de traduzir.'],
 ['sync',/\b(?:deadlock|timeout|mailbox|semaphore|sem[aá]foro|spurs|jobqueue|fence|wait loop|ppu wait)\b/,'Sincronização','Registrar produtor/consumidor, estado, contador e último progresso; comparar ordem dos eventos com referência. Não forçar conclusão.'],
 ['graphics',/\b(?:rsx|shader|swizzle|clut|render target|mrt|vif|gif|gs|textura verde|tela amarela)\b/,'Gráficos','Capturar mesma passagem e buffers intermediários; conferir formato, stride, endian, bindings e primeira divergência.'],
 ['memory',/\b(?:segfault|access violation|bad pointer|out of bounds|dma|unaligned|heap corruption|falha de acesso)\b/,'Memória','Validar endereço, largura, alinhamento, mapeamento e limites; comparar estado anterior à falha.'],
 ['boot',/\b(?:boot|black screen|tela preta|loading|stuck|travou|menu travado)\b/,'Inicialização','Identificar último checkpoint e thread ativa; reproduzir sem flags que forçam menu/fase.'],
 ['perf',/\b(?:fps|frametime|frame time|flip|stutter|profiling|benchmark|gpu|gtx 1050)\b/,'Desempenho','Separar apresentação, simulação e flip; medir CPU/GPU, três execuções pareadas sem sonda, p95 e 1% low; testar hardware alvo.']
];
function diagnose(log){
 const input=String(log??'').slice(0,200000).split(/\r?\n/).slice(0,5000);
 return rules.flatMap(([id,re,title,next])=>{
  const matches=[];let count=0;
  input.forEach((line,i)=>{if(re.test(norm(line))){count++;if(matches.length<8)matches.push({line:i+1,text:line.slice(0,500)});}});
  return count?[{id,title,count,matches,next,status:'hipótese baseada em texto; não causa confirmada'}]:[];
 });
}
function bytes(input){
 const s=String(input??'').trim();
 if(s.length>400000)throw Error('Entrada hexadecimal muito longa');
 if(!s)return [];
 const parts=s.split(/[\s,]+/);
 if(parts.length===1){if(!/^(?:[0-9a-f]{2})+$/i.test(s))throw Error('Hex inválido; use pares de dígitos');return s.match(/../g).map(x=>parseInt(x,16));}
 if(parts.some(p=>! /^(?:0x)?[0-9a-f]{2}$/i.test(p)))throw Error('Hex inválido; use bytes separados por espaços');
 return parts.map(p=>parseInt(p.replace(/^0x/i,''),16));
}
function compare(a,b,base=0){
 if(!Number.isSafeInteger(base)||base<0||base>0xffffffff)throw Error('Endereço base inválido');
 const x=bytes(a),y=bytes(b),n=Math.max(x.length,y.length);
 if(n>65536||base+Math.max(0,n-1)>0xffffffff)throw Error('Máximo de 64 KiB por captura e endereço de 32 bits');
 let count=0;const diffs=[];
 for(let i=0;i<n;i++)if(x[i]!==y[i]){count++;if(diffs.length<128)diffs.push({address:'0x'+(base+i).toString(16).padStart(8,'0'),expected:x[i]??null,actual:y[i]??null});}
 return {equal:count===0,expectedLength:x.length,actualLength:y.length,count,diffs,truncated:count>diffs.length};
}
const u32=n=>n>>>0;
function number(s){if(!/^-?(?:0x[0-9a-f]+|\d+)$/i.test(s))throw Error('Imediato inválido');const n=Number(s);if(!Number.isSafeInteger(n))throw Error('Imediato inválido');return n;}
function simulate(arch,code,initial={}){
 if(!['mips32','arm32'].includes(arch))throw Error('Arquitetura não suportada');
 const lines=String(code??'').slice(0,20000).split(/\r?\n/);if(lines.length>200)throw Error('Máximo de 200 linhas');
 const regs=Object.create(null),steps=[];
 function reg(s){let m=arch==='arm32'?/^r(1[0-4]|[0-9])$/.exec(s):/^\$(?:r)?([0-9]|[12][0-9]|3[01])$/.exec(s);if(!m)throw Error('Registrador não suportado: '+s);return Number(m[1]);}
 for(const [k,v] of Object.entries(initial)){const i=reg(k);if(!Number.isInteger(v)||v<0||v>0xffffffff)throw Error('Valor de registrador inválido');if(arch!=='mips32'||i!==0)regs[i]=u32(v);}
 const read=i=>regs[i]??0;
 const val=s=>s.startsWith('#')?number(s.slice(1)):read(reg(s));
 for(let i=0;i<lines.length;i++){
  const line=lines[i].split(arch==='arm32'?/;|\/\//:/#|;|\/\//)[0].trim().toLowerCase();if(!line)continue;
  const tokens=line.split(/[\s,]+/),op=tokens.shift();
  try{
   let out,d;
   if(arch==='mips32'){
    if(tokens.length!==3||!['addu','subu','and','or','xor','sll','srl','addiu'].includes(op))throw Error('Instrução fora do subconjunto MIPS32');
    d=reg(tokens[0]);const a=read(reg(tokens[1]));
    if(op==='sll'||op==='srl'){const n=number(tokens[2]);if(n<0||n>31)throw Error('Shift fora de 0–31');out=op==='sll'?a<<n:a>>>n;}
    else if(op==='addiu'){const n=number(tokens[2]);if(n< -32768||n>65535)throw Error('Imediato fora de 16 bits');out=a+((n<<16)>>16);}
    else {const b=read(reg(tokens[2]));out=op==='addu'?a+b:op==='subu'?a-b:op==='and'?a&b:op==='or'?a|b:a^b;}
   }else{
    if(op==='mov'&&tokens.length===2){d=reg(tokens[0]);out=val(tokens[1]);}
    else {if(tokens.length!==3||!['add','sub','and','orr','eor'].includes(op))throw Error('Instrução fora do subconjunto ARM32');d=reg(tokens[0]);const a=read(reg(tokens[1])),b=val(tokens[2]);out=op==='add'?a+b:op==='sub'?a-b:op==='and'?a&b:op==='orr'?a|b:a^b;}
   }
   if(arch==='arm32'||d!==0)regs[d]=u32(out);
   steps.push({line:i+1,instruction:line,register:(arch==='arm32'?'r':'$')+d,value:read(d)});
  }catch(e){return {arch,complete:false,steps,registers:{...regs},error:{line:i+1,message:e.message},warning:'Simulação parcial de operações inteiras; sem memória, PC, flags, exceções ou temporização.'};}
 }
 return {arch,complete:true,steps,registers:{...regs},warning:'Subconjunto didático; não é emulador, decodificador de binário ou prova de equivalência.'};
}
const consoles=[
 ['NES','6502/2A03','PPU/APU, mappers e IRQ','NEO NES','https://github.com/jogoiarexx-blip/Neo-nes'],
 ['SNES','65C816','PPU, APU/SPC700, DMA/HDMA','Forja65 / SNES Nova','https://github.com/jogoiarexx-blip/Forja65-Portar-jogo-snes'],
 ['GBA','ARM7TDMI','ARM/THUMB, DMA, IRQ e PPU','NEO Multi / Crash','https://github.com/jogoiarexx-blip/Neo-multi-emulador'],
 ['PS1','MIPS R3000A','GTE, GPU, SPU, DMA, delay slots','Referência conceitual; fonte própria ainda não auditada',null],
 ['N64','MIPS VR4300','RSP/RDP, memória e microcódigo','Referência conceitual; fonte própria ainda não auditada',null],
 ['PSP','MIPS Allegrex','GE, VFPU, HLE e módulos','Referência conceitual; fonte própria ainda não auditada',null],
 ['Dreamcast','SH-4','PowerVR, AICA, MMU e DMA','Referência conceitual; fonte própria ainda não auditada',null],
 ['PS2','Emotion Engine','IOP, VU, GS, VIF/GIF','Recomp VCS','https://github.com/jogoiarexx-blip/Recomp-vcs'],
 ['PS3','Cell PPU/SPU','RSX, SPURS, HLE e mailbox','Twisted Metal / inFAMOUS','https://github.com/jogoiarexx-blip/Twisted-Metal-ps3-recomp']
];
function plan(log){
 const findings=diagnose(log);
 return {findings,steps:['Identificar console, edição, hash e build; fixar roteiro e checkpoint.',...findings.map(f=>f.next),'Escrever teste mínimo de regressão e comparar com execução de referência.','Aplicar uma alteração reversível; registrar logs, estado, imagem e desempenho antes/depois.'],cppTemplate:'// Esqueleto de teste C++: substituir valores somente com evidência real.\n#include <cassert>\n// Arrange: estado inicial + opcode/entrada conhecidos.\n// Act: executar implementação candidata e referência.\n// Assert: comparar registradores, memória, flags e efeitos observáveis.\n// Não inserir stubs de sucesso ou endereços presumidos.'};
}
const api={diagnose,compare,simulate,plan,consoles};root.GameForgeEmulationLab=api;if(typeof module!=='undefined')module.exports=api;
})(typeof globalThis!=='undefined'?globalThis:this);
