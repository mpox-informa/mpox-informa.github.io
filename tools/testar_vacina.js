// Testa todas as combinações possíveis do classificador da vacina contra uma tabela escrita à parte.
const e=require('../vacina.js'),B=[false,true];let n=0,erros=0;const c={};
function esperado(r){
  const recente=r.cont&&r.dias!=='mais';
  if(r.sint)return'antes';
  if([r.idade==='m18',r.aldose,r.ja,r.dose==='2'].some(Boolean))return'nao';
  if(r.cont==='dir'&&recente&&r.idade==='a18')return'ja';
  if(r.dose==='1'||r.hiv||r.prep||r.lab)return'sim';
  if(r.cont==='dir')return'nao';
  if((r.cont==='amb'&&recente&&r.idade==='a18')||r.imun)return'avaliar';
  return'nao';
}
const contatos=[['','']];for(const t of['dir','amb','leve'])for(const d of['4','14','mais'])contatos.push([t,d]);
for(const idade of['m18','a18','a50'])for(const sint of B)for(const hiv of['','b','a','x'])for(const prep of B)for(const lab of B)for(const imun of B)for(const[cont,dias]of contatos)for(const ja of B)for(const dose of['0','1','2'])for(const aldose of B)for(const alcomp of B)for(const gest of B){
  const r={idade,sint,hiv,prep,lab,imun,cont,dias,ja,dose,aldose,alcomp,gest},o=e(r);n++;c[o.s]=(c[o.s]||0)+1;
  if(o.s!==esperado(r)||!o.t||!o.p||!o.f||/undefined/.test(JSON.stringify(o))){if(erros++<5)console.log('ERRO',r,o.s,esperado(r))}
}
console.log(n+' combinações, '+erros+' erros',c);process.exit(erros?1:0);
