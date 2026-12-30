/* Regra do classificador "A vacina é para mim?".
   Fontes: Nota Técnica Conjunta 493/2026 (grupos, idade, prazo), Informe Técnico de vacinação contra a mpox (exclusões e exposição) e página Mpox do Ministério da Saúde.
   Mudou a norma? Altere aqui e rode: node tools/testar_vacina.js
   Nada é salvo nem enviado. */
(function(g){
function elegivel(r){
var adulto=r.idade!=='m18',ate49=r.idade==='a18',direto=r.cont==='dir'&&r.dias!=='mais',pep=direto&&ate49,grupo=[],n=[],o={};
if(r.hiv==='b')grupo.push('você vive com HIV e tem CD4 abaixo de 200');else if(r.hiv)grupo.push('você vive com HIV');else if(r.prep)grupo.push('você usa PrEP');
if(r.lab)grupo.push('você manipula amostras de mpox em laboratório');
var fim=function(s,t,p,f){o.s=s;o.t=t;o.p=p;o.f=f;o.n=n;return o};
var obs='Observe sintomas por 21 dias desde o último contato e evite relações sexuais nesse período.';
if(r.cont)n.push(obs);
if(r.sint)return fim('antes','Agora não. Primeiro, a avaliação','Com sintomas ou lesões suspeitas, a vacina não é aplicada. O passo certo é investigar.','Procure uma unidade de saúde e evite contato próximo até lá. <a href="suspeita.html">Veja o que fazer</a>.');
if(!adulto)return fim('nao','Pela regra atual, não','A vacina contra a mpox no SUS é a partir de 18 anos.',r.cont?'Como houve contato, avise uma unidade de saúde, de preferência com um responsável. O acompanhamento é importante mesmo sem vacina.':'Se aparecer alguma ferida ou bolha sem explicação, procure uma unidade de saúde.');
if(r.aldose)return fim('nao','Não. Há uma contraindicação','Quem teve reação alérgica grave a uma dose anterior desta vacina não deve tomar outra.','Conte essa reação à equipe que acompanha você, para ficar registrada.'+(r.cont?' Fale também do contato, o quanto antes.':''));
if(r.ja)return fim('nao','Pela regra do Ministério, não','Quem já teve o diagnóstico de mpox fica fora da vacinação, segundo o informe técnico do Ministério da Saúde.','Pegar de novo é possível, então mantenha os cuidados.'+(grupo.length||r.imun?' No seu caso, vale confirmar com o serviço que acompanha você, porque a nota mais recente não trata desse ponto.':'')+(r.cont?' Avise a unidade de saúde sobre o contato.':''));
if(r.dose==='2')return fim('nao','Você já completou o esquema','São duas doses. As normas que consultamos não preveem dose de reforço.','Guarde o comprovante e mantenha os cuidados, porque nenhuma vacina protege totalmente.'+(r.cont?' Avise a unidade de saúde sobre o contato.':''));
if(r.alcomp)n.push('Avise sobre a alergia a ovo, gentamicina ou ciprofloxacino. A equipe avalia o risco e, se aplicar, observa você por 30 minutos.');
if(r.gest)n.push('Na gravidez e na amamentação faltam dados de segurança. A decisão é tomada com a equipe, pesando o risco da exposição.');
n.push('Não tome junto com a vacina da covid-19.');
if(pep)return fim('ja',r.dias==='4'?'Pode ser que sim, e o prazo está correndo':'Pode ser que sim, mas vá logo','Você tem de 18 a 49 anos e teve um contato de alto risco. '+(r.dias==='4'?'O melhor prazo é até 4 dias depois.':'O melhor prazo, de 4 dias, já passou, mas ainda dá até 14 dias.')+(r.dose==='1'?' Você já tem uma dose, então conte isso à equipe.':''),'Procure hoje uma unidade de saúde ou a vigilância da sua cidade e diga: “tive contato de alto risco com mpox e quero avaliação para a vacina”. Quem confirma a indicação é a equipe.');
if(r.dose==='1')return fim('sim','Falta a segunda dose','O esquema tem duas doses, com 28 dias de intervalo. Se atrasou, não precisa recomeçar.','Procure o serviço que aplicou a primeira e leve o comprovante.');
if(r.hiv==='b')return fim('sim','Sim, e você está no primeiro grupo','Pessoas de 18 anos ou mais vivendo com HIV e CD4 abaixo de 200 são prioridade desde a chegada das doses.','Fale com o serviço onde você faz acompanhamento. É preciso cadastro e agendamento. Continue o antirretroviral.');
if(grupo.length)return fim('sim','Sim, você está em um dos grupos','Porque '+grupo.join(' e ')+'.'+(r.hiv==='x'?' Se o seu CD4 estiver abaixo de 200, você passa para o primeiro grupo.':'')+' Seu grupo entra quando a cidade amplia a vacinação, cerca de 15 dias depois de descongelar as doses.',(r.hiv==='x'?'Pergunte ao serviço que acompanha você qual foi o seu último CD4 e se a ampliação já começou.':'Pergunte ao serviço que acompanha você se a ampliação já começou.')+' Em algumas cidades, só o primeiro grupo está sendo chamado.');
if(direto)return fim('nao','Pela regra, não, mas avise sobre o contato','A vacina depois de um contato é indicada de 18 a 49 anos.','Procure uma unidade de saúde e conte o que aconteceu, para receber orientação e acompanhamento.');
if(r.cont==='dir')return fim('nao','O prazo da vacina já passou','Depois de um contato, a vacina só pode ser aplicada em até 14 dias.','Se algum sintoma aparecer, procure uma unidade de saúde e conte sobre o contato.');
if(r.cont==='amb'&&ate49&&r.dias!=='mais')return fim('avaliar','Depende da avaliação','Ficar no mesmo ambiente sem tocar é risco médio. A nota mais recente do Ministério indica a vacina só no risco alto, mas outras páginas dele ainda citam o médio.','Procure logo uma unidade de saúde ou a vigilância da sua cidade. O limite é de 14 dias.');
if(r.imun)return fim('avaliar','Depende da avaliação','O Ministério cita algumas condições de imunidade baixa além do HIV, mas não publica a lista para o público.','Leve essa dúvida ao médico ou ao serviço que acompanha a sua condição.');
return fim('nao','Hoje, não',r.cont?'O contato que você descreveu não entra na regra da vacina, e nenhum outro grupo foi marcado.':'Pelo que você marcou, você não está nos grupos que a regra atual vacina: pessoas vivendo com HIV, usuários de PrEP, técnicos de laboratório que manipulam amostras de mpox e quem teve contato de alto risco.','Se algo mudar, como um contato com alguém doente, refaça o teste no mesmo dia.');
}
if(typeof module!=='undefined'){module.exports=elegivel;return}
var f=document.querySelector('form.vac');if(!f)return;
var R=document.querySelector('.vres'),ini=R.innerHTML,UF=JSON.parse(document.getElementById('ufv').textContent),nada=f.elements.nada;
var chips=function(n){var e=f.querySelector('input[name='+n+']:checked');return e?e.value:''};
function ver(ev){
var t=ev&&ev.target;
if(t===nada&&nada.checked)f.querySelectorAll('.it input').forEach(function(x){if(x!==nada)x.checked=false});
else if(t&&t.type==='checkbox'&&t.checked)nada.checked=false;
f.querySelectorAll('[data-se]').forEach(function(d){var on=f.elements[d.getAttribute('data-se')].checked;d.hidden=!on;if(!on)d.querySelectorAll('input').forEach(function(x){x.checked=false})});
var m=function(n){return f.elements[n].checked},falta=[];
if(!chips('idade'))falta.push('a sua idade');
if(m('hiv')&&!chips('cd4'))falta.push('o CD4');
if(m('cont')&&!chips('tipo'))falta.push('como foi o contato');
if(m('cont')&&!chips('dias'))falta.push('quando foi o contato');
if(m('vac')&&!chips('dose'))falta.push('quantas doses tomou');
if(!f.querySelector('.it input:checked'))falta.push('pelo menos uma opção da lista');
var vb=f.querySelector('.vbar');vb.hidden=falta.length>0;
if(falta.length){R.className='resp vres';R.innerHTML=falta.length>1&&!chips('idade')&&!f.querySelector('.it input:checked')?ini:'<p>Falta marcar '+falta.join(' e ')+'.</p>';return}
var o=elegivel({idade:chips('idade'),sint:m('sint'),hiv:m('hiv')?chips('cd4'):'',prep:m('prep'),lab:m('lab'),imun:m('imun'),cont:m('cont')?chips('tipo'):'',dias:chips('dias'),ja:m('ja'),dose:m('vac')?chips('dose'):'0',aldose:m('aldose'),alcomp:m('alcomp'),gest:m('gest')});
var h='<h3>'+o.t+'</h3><p>'+o.p+'</p><h4>O que fazer</h4><p>'+o.f+'</p>';
if(o.n.length&&o.s!=='nao'||o.n.length&&m('cont'))h+='<ul>'+o.n.filter(function(x){return o.s!=='nao'||x.indexOf('covid')<0}).map(function(x){return'<li>'+x+'</li>'}).join('')+'</ul>';
R.className='resp vres '+o.s;R.innerHTML=h;vb.innerHTML='<b>'+o.t+'</b><span>Ver o que fazer</span>';}
// o estado aparece assim que é escolhido, sem depender do resto do formulário
var su=f.elements.uf,cx=document.querySelector('.noest');
function est(){var u=UF[su.value];cx.innerHTML=u?'<h3>'+u.em.charAt(0).toUpperCase()+u.em.slice(1)+' '+u.nome+'</h3><p>'+(u.t||'Ainda não achamos informação publicada sobre a vacina. Fale com o serviço de referência.')+'</p>'+(u.t?'<p class="fonte">'+u.f+', '+u.d+'.</p>':'')+'<p><a class="b" href="onde-ir.html?uf='+u.uf+'">Achar o mais perto de mim</a></p><p><a href="'+su.value+'#locais">Ver '+(u.n>1?'os '+u.n+' locais':'o local')+' '+u.em+' '+u.nome+'</a></p>':''}
su.addEventListener('change',est);est();
f.addEventListener('change',ver);f.addEventListener('submit',function(e){e.preventDefault()});
f.addEventListener('reset',function(){setTimeout(function(){ver()},0)});ver();
})();
