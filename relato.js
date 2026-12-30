/* "Fui neste local": relatos anônimos sobre os serviços (functions/api/relato.js) */
(function(){
if(!/^https?:$/.test(location.protocol)||!window.fetch)return;
var U='/api/relato',X=null,HOJE='',N=0;
function op(s){var e=s==='exame';return[['tinha',e?'Faz o exame':'Tem vacina'],['nao',e?'Não faz o exame':'Não tem vacina'],['agenda','Só com agendamento'],['telefone','Telefone não atende'],['endereco','Endereço errado']]}
function frase(t,r,s){var e=s==='exame',p=r.n===1?'1 relato ':r.n+' relatos ',f={tinha:e?'de que faz o exame':'de que tem vacina',nao:e?'de que não faz o exame':'de que não tem vacina',agenda:'de que só atende com agendamento',telefone:'de telefone que não atende',endereco:'de endereço errado'}[t];return p+f+(r.tel?r.tel===r.n?', por telefone':' ('+r.tel+' por telefone)':'')+'. '+(r.n===1?'Foi ':'O último, ')+quando(r.ult)+'.'}
function quando(d){var k=Math.round((Date.parse(HOJE)-Date.parse(d))/864e5);return k<=0?'hoje':k===1?'ontem':'há '+k+' dias'}
function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x)e.textContent=x;return e}
function ja(id){try{return localStorage.getItem('relato:'+id)===HOJE}catch(e){return false}}
function dias(d){return Math.round((Date.parse(HOJE)-Date.parse(d))/864e5)}
function resumo(b,id,s,tel){b.textContent='';var r=X[id];if(!r)return;
var L=Object.keys(r).sort(function(x,y){return r[y].ult<r[x].ult?-1:r[y].ult>r[x].ult?1:x==='nao'?-1:y==='nao'?1:0}),k=dias(r[L[0]].ult),velho=k>7,d=el('div','rl-r'+(velho?' velho':L[0]==='tinha'?'':' ruim')),ul=el('ul','rl-l');
d.appendChild(el('b','',velho?'Relatos antigos: o mais recente tem '+k+' dias':'O que visitantes contaram'));
L.forEach(function(t){ul.appendChild(el('li','',frase(t,r[t],s)))});d.appendChild(ul);
var p=el('p','rl-c');p.appendChild(el('b','',velho?'Isto pode ter mudado. ':'A equipe ainda não confirmou. '));if(tel){p.appendChild(document.createTextNode('Antes de sair de casa, ligue e confirme: '));var a=el('a','',tel.t);a.href=tel.h;p.appendChild(a);p.appendChild(document.createTextNode('.'))}else p.appendChild(document.createTextNode('Este local não tem telefone no cadastro. Confirme com a secretaria de saúde da sua cidade ou no 136 antes de sair de casa.'));d.appendChild(p);
if(!ja(id))d.appendChild(el('p','fonte','Ligou ou foi lá e está diferente? Conte abaixo e ajude quem vem depois.'));b.appendChild(d)}
function monta(li){if(li.dataset.ok)return;li.dataset.ok='1';var id=li.dataset.l,s=li.dataset.s,at=li.querySelector('.ac a[href^="tel:"]'),tel=at?{h:at.getAttribute('href'),t:at.textContent.replace(/^Ligar /,'')}:null,k=++N,cx=el('div','rl'),re=el('div'),bt=el('button','rl-b','Fui ou liguei para este local'),f=el('div','rl-f'),ms=el('p','rl-m');
bt.type='button';bt.setAttribute('aria-expanded','false');bt.setAttribute('aria-controls','rl'+k);f.id='rl'+k;f.hidden=true;ms.setAttribute('role','status');
if(ja(id)){bt.hidden=true;ms.textContent='Você já contou como estava este local hoje. Obrigado!'}
bt.setAttribute('aria-label','Fui ou liguei para este local: '+li.querySelector('h4').textContent);
bt.addEventListener('click',function(){f.hidden=!f.hidden;bt.setAttribute('aria-expanded',String(!f.hidden));if(!f.firstChild)abre()});
function abre(){function grupo(tt,nm,L){var fs=el('fieldset'),g=el('div','ops');fs.appendChild(el('legend','',tt));L.forEach(function(o){var l=el('label'),i=el('input');i.type='radio';i.name=nm+k;i.value=o[0];l.appendChild(i);l.appendChild(el('span','',o[1]));g.appendChild(l)});fs.appendChild(g);f.appendChild(fs)}
grupo('Como você soube?','rv',[['fui','Fui até lá'],['tel','Liguei']]);grupo('E o que descobriu?','rl',op(s));
f.appendChild(el('p','fonte','Não pedimos nome nem guardamos quem enviou. Conte só o que você mesmo viu ou ouviu do serviço, hoje ou ontem.'));
var e=el('button','b','Enviar relato');e.type='button';f.appendChild(e);
f.addEventListener('change',function(){ms.textContent=''});
e.addEventListener('click',function(){var c=f.querySelector('input[name=rl'+k+']:checked'),v=f.querySelector('input[name=rv'+k+']:checked');if(!c||!v){ms.textContent=v?'Escolha o que você descobriu.':'Diga se você foi até lá ou ligou.';return}
e.disabled=true;fetch(U,{method:'POST',body:JSON.stringify({local:id,tipo:c.value,tel:v.value==='tel'?1:0})}).then(function(r){if(!r.ok)throw 0;try{localStorage.setItem('relato:'+id,HOJE)}catch(x){}
f.hidden=true;bt.hidden=true;ms.textContent='Obrigado! A equipe recebeu o seu relato.'+(X[id]?'':' Ele aparece aqui a partir de dois iguais.');return fetch(U).then(function(r){return r.json()}).then(function(x){if(x.ligado){X=x.locais;resumo(re,id,s,tel)}})}).catch(function(){if(!bt.hidden){e.disabled=false;ms.textContent='Não deu para enviar agora. Tente de novo em instantes.'}})})}
[re,bt,f,ms].forEach(function(z){cx.appendChild(z)});li.appendChild(cx);resumo(re,id,s,tel)}
function todos(){document.querySelectorAll('.loc[data-l]').forEach(monta)}
fetch(U).then(function(r){if(!r.ok)throw 0;return r.json()}).then(function(x){if(!x.ligado)return;X=x.locais;HOJE=x.hoje;todos();var R=document.getElementById('res');if(R&&window.MutationObserver)new MutationObserver(todos).observe(R,{childList:true})}).catch(function(){});
})();
