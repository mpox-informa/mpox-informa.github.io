/* "Fui neste local": relatos anônimos sobre os serviços (functions/api/relato.js) */
(function(){
if(!/^https?:$/.test(location.protocol)||!window.fetch)return;
var U='/api/relato',X=null,HOJE='',N=0;
function op(s){var e=s==='exame';return[['tinha',e?'Fazia o exame':'Tinha vacina'],['nao',e?'Não fazia o exame':'Não tinha vacina'],['agenda','Só com agendamento'],['telefone','Telefone não atende'],['endereco','Endereço errado']]}
function frase(t,n,s){var e=s==='exame',p=n+' relatos ';return{tinha:p+(e?'de que o local fazia o exame':'de que havia vacina'),nao:p+(e?'de que o local não fazia o exame':'de que não havia vacina'),agenda:p+'de que só atende com agendamento',telefone:p+'de telefone que não atende',endereco:p+'de endereço errado'}[t]}
function quando(d){var k=Math.round((Date.parse(HOJE)-Date.parse(d))/864e5);return k<=0?'hoje':k===1?'ontem':'há '+k+' dias'}
function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x)e.textContent=x;return e}
function ja(id){try{return localStorage.getItem('relato:'+id)===HOJE}catch(e){return false}}
function resumo(b,id,s,tel){b.textContent='';var r=X[id],ult='';if(!r)return;
var ul=el('ul','rl-l'),ruim=false;op(s).forEach(function(o){var t=r[o[0]];if(!t)return;if(t.ult>ult)ult=t.ult;if(o[0]!=='tinha'&&o[0]!=='agenda')ruim=true;ul.appendChild(el('li','',frase(o[0],t.n,s)+'. Último: '+quando(t.ult)+'.'))});
var d=el('div','rl-r'+(ruim?' ruim':''));d.appendChild(el('b','','O que visitantes contaram nos últimos 7 dias'));d.appendChild(ul);var p=el('p','rl-c');p.appendChild(el('b','','Isto ainda não foi confirmado pela equipe. '));if(tel){p.appendChild(document.createTextNode('Antes de sair de casa, ligue e confirme: '));var a=el('a','',tel.t);a.href=tel.h;p.appendChild(a);p.appendChild(document.createTextNode('.'))}else p.appendChild(document.createTextNode('Este local não tem telefone no cadastro. Confirme com a secretaria de saúde da sua cidade ou no 136 antes de sair de casa.'));d.appendChild(p);
var v=new Date(Date.parse(ult)+7*864e5).toISOString().slice(0,10).split('-');d.appendChild(el('p','fonte','Este aviso sai do site em '+v[2]+'/'+v[1]+', se não houver novo relato.'));b.appendChild(d)}
function monta(li){if(li.dataset.ok)return;li.dataset.ok='1';var id=li.dataset.l,s=li.dataset.s,at=li.querySelector('.ac a[href^="tel:"]'),tel=at?{h:at.getAttribute('href'),t:at.textContent.replace(/^Ligar /,'')}:null,k=++N,cx=el('div','rl'),re=el('div'),bt=el('button','rl-b','Fui neste local'),f=el('div','rl-f'),ms=el('p','rl-m');
bt.type='button';bt.setAttribute('aria-expanded','false');bt.setAttribute('aria-controls','rl'+k);f.id='rl'+k;f.hidden=true;ms.setAttribute('role','status');
if(ja(id)){bt.hidden=true;ms.textContent='Você já contou como estava este local hoje. Obrigado!'}
bt.setAttribute('aria-label','Fui neste local: '+li.querySelector('h4').textContent);
bt.addEventListener('click',function(){f.hidden=!f.hidden;bt.setAttribute('aria-expanded',String(!f.hidden));if(!f.firstChild)abre()});
function abre(){var fs=el('fieldset');fs.appendChild(el('legend','','O que você encontrou?'));var g=el('div','ops');
op(s).forEach(function(o){var l=el('label'),i=el('input');i.type='radio';i.name='rl'+k;i.value=o[0];l.appendChild(i);l.appendChild(el('span','',o[1]));g.appendChild(l)});fs.appendChild(g);f.appendChild(fs);
f.appendChild(el('p','fonte','Não pedimos nome nem guardamos quem enviou. Conte só o que você viu nos últimos dias.'));
var e=el('button','b','Enviar relato');e.type='button';f.appendChild(e);
f.addEventListener('change',function(){ms.textContent=''});
e.addEventListener('click',function(){var c=f.querySelector('input:checked');if(!c){ms.textContent='Escolha uma opção antes de enviar.';return}
e.disabled=true;fetch(U,{method:'POST',body:JSON.stringify({local:id,tipo:c.value})}).then(function(r){if(!r.ok)throw 0;try{localStorage.setItem('relato:'+id,HOJE)}catch(x){}
f.hidden=true;bt.hidden=true;ms.textContent='Obrigado! A equipe recebeu o seu relato. Ele aparece aqui a partir de dois iguais.';return fetch(U).then(function(r){return r.json()}).then(function(x){if(x.ligado){X=x.locais;resumo(re,id,s,tel)}})}).catch(function(){if(!bt.hidden){e.disabled=false;ms.textContent='Não deu para enviar agora. Tente de novo em instantes.'}})})}
[re,bt,f,ms].forEach(function(z){cx.appendChild(z)});li.appendChild(cx);resumo(re,id,s,tel)}
function todos(){document.querySelectorAll('.loc[data-l]').forEach(monta)}
fetch(U).then(function(r){if(!r.ok)throw 0;return r.json()}).then(function(x){if(!x.ligado)return;X=x.locais;HOJE=x.hoje;todos();var R=document.getElementById('res');if(R&&window.MutationObserver)new MutationObserver(todos).observe(R,{childList:true})}).catch(function(){});
})();
