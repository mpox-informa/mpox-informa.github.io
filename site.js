(function(){
var m=document.querySelector('.abre'),n=document.querySelector('.menu');
if(m)m.addEventListener('click',function(){var o=n.classList.toggle('on');m.setAttribute('aria-expanded',o);m.textContent=o?'Fechar':'Menu'});
document.querySelectorAll('.sel').forEach(function(s){s.querySelector('button').addEventListener('click',function(){var v=s.querySelector('select');if(v.value)location.href=v.value;else v.focus()})});
// dica dos gráficos e do mapa
document.querySelectorAll('[data-dicas]').forEach(function(g){var d=document.createElement('div');d.className='dica';g.appendChild(d);
function on(e){var a=e.target.closest('[data-d]');if(!a){d.classList.remove('on');return}var r=(a.querySelector('.alvo')||a).getBoundingClientRect(),b=g.getBoundingClientRect();d.textContent=a.getAttribute('data-d');
var x=r.left+r.width/2-b.left,h=d.offsetWidth/2;d.style.left=Math.max(h,Math.min(b.width-h,x))+'px';d.style.top=(r.top-b.top+(a.querySelector('.alvo')?0:r.height*.35))+'px';d.classList.add('on')}
g.addEventListener('mousemove',on);g.addEventListener('focusin',on);g.addEventListener('mouseleave',function(){d.classList.remove('on')});g.addEventListener('focusout',function(){d.classList.remove('on')})});
// informação com prazo de revisão vencido avisa sozinha
document.querySelectorAll('[data-vence]').forEach(function(e){if(new Date()>new Date(e.getAttribute('data-vence')+'T23:59:59')){var s=document.createElement('span');s.className='venc';s.textContent=' Prazo de revisão vencido: confirme na fonte antes de usar.';e.appendChild(s)}});
// cuidômetro: só conta na tela, não guarda nem envia nada
var cu=document.querySelector('form.cu');if(cu){var cx=cu.querySelectorAll('input'),ni=document.querySelector('.nivel'),ct=document.querySelector('.conta');
var fr=['Marque o que você já faz.','Bom começo.','Está subindo.','Metade do caminho.','Muito bem, continue.','Falta só um.','Cuidado lá em cima! Passe adiante.'];
var conta=function(){var n=cu.querySelectorAll('input:checked').length;ni.style.clipPath='inset('+(n?Math.max(0,100-(n*36+2)/222*100):100)+'% 0 0 0)';ct.innerHTML='<b>'+n+' de '+cx.length+'</b><span>'+fr[n]+'</span>'};
cu.addEventListener('change',conta);conta()}
// devo procurar atendimento? regras do Ministério da Saúde e da OMS; nada é salvo
var ck=document.querySelector('form.chk');if(ck){var rs=ck.querySelector('.resp'),vz=rs.innerHTML,uni='<p><a href="estados.html">Veja o seu estado</a>.</p>';
ck.addEventListener('change',function(){var v=function(n){return ck.elements[n].checked},h=vz,u=false;
if(v('grave')){u=true;h='<h3>Procure atendimento agora</h3><p>Esses sinais precisam de avaliação sem esperar. Em emergência, ligue 192.</p>'}
else if(v('pele'))h='<h3>Procure uma unidade de saúde</h3><p>Lesões novas precisam ser avaliadas'+(v('risco')?', ainda mais no seu caso, que tem maior risco de complicação':'')+'. Até lá, evite contato próximo, cubra as lesões e não divida objetos.</p>'+uni;
else if(v('febre')&&(v('contato')||v('risco')))h='<h3>Procure uma unidade de saúde</h3><p>Conte sobre '+(v('contato')?'o contato que teve':'a sua condição de saúde')+' e evite contato próximo com outras pessoas até a avaliação.</p>'+uni;
else if(v('contato'))h='<h3>Observe por 21 dias</h3><p>Evite relações sexuais nesse período e procure atendimento se surgir qualquer sintoma. Fale logo com a unidade de saúde: a vacina pode ser indicada depois de avaliação.</p><p>Use a calculadora de datas nesta página.</p>';
else if(v('febre'))h='<h3>Fique de olho</h3><p>Febre e ínguas têm muitas causas. Procure uma unidade de saúde se não melhorar ou se aparecerem lesões na pele.</p>';
else if(v('risco'))h='<h3>Capriche na prevenção</h3><p>Se surgirem lesões ou se tiver contato com alguém doente, procure atendimento cedo. <a href="sobre.html#vacina">Veja se a vacina é indicada para você</a>.</p>';
rs.innerHTML=h;rs.classList.toggle('urg',u)})}
var dt=document.querySelector('form.dat');if(dt){var rd=dt.querySelector('.resp'),dv=rd.innerHTML,i2=dt.elements.d,hj=new Date();i2.max=hj.getFullYear()+'-'+('0'+(hj.getMonth()+1)).slice(-2)+'-'+('0'+hj.getDate()).slice(-2);
dt.addEventListener('submit',function(e){e.preventDefault()});
i2.addEventListener('change',function(){if(!i2.value){rd.innerHTML=dv;return}var p=i2.value.split('-'),dia=function(n){return new Date(+p[0],p[1]-1,+p[2]+n)},fm=function(n){return dia(n).toLocaleDateString('pt-BR',{day:'2-digit',month:'2-digit'})},h0=new Date(hj.getFullYear(),hj.getMonth(),hj.getDate());
if(dia(0)>h0){rd.innerHTML='<p>Escolha uma data que já passou.</p>';return}
var ps=function(n){return dia(n)<h0?' Esse prazo já passou.':''};
rd.innerHTML='<dl><dt>'+fm(4)+'</dt><dd>Melhor prazo para a vacina, se ela for indicada.'+ps(4)+'</dd><dt>'+fm(14)+'</dt><dd>Limite para a vacina, só para quem não tem sintomas.'+ps(14)+'</dd><dt>'+fm(21)+'</dt><dd>Até aqui, observe sintomas e evite relações sexuais.'+ps(21)+'</dd></dl><p>A vacina depende de avaliação da vigilância em saúde. Procure uma unidade de saúde o quanto antes.</p>'})}
// recado para a consulta: montado só no aparelho da pessoa
var rc=document.querySelector('form.rec');if(rc){var tx=document.getElementById('txt'),junta=function(a){return a.length>1?a.slice(0,-1).join(', ')+' e '+a[a.length-1]:a[0]},
mon=function(){var g=function(k){return Array.from(rc.querySelectorAll('[data-g='+k+']:checked')).map(function(x){return x.value})},s=g('s'),l=g('l'),c=g('c'),d=rc.elements.ini.value,t='Olá. Estou com suspeita de mpox e gostaria de um atendimento discreto.';
if(d)t+=' Os sintomas começaram em '+d.split('-').reverse().slice(0,2).join('/')+'.';if(s.length)t+=' Sinto '+junta(s)+'.';if(l.length)t+=' Tenho lesões em: '+junta(l)+'.';if(c.length)t+=' É importante saber que '+junta(c)+'.';t+=' Preciso de máscara e de orientação sobre o exame.';tx.textContent=t};
rc.addEventListener('change',mon);rc.addEventListener('submit',function(e){e.preventDefault()});mon();
document.getElementById('cop').addEventListener('click',function(){var o=document.getElementById('copok'),sel=function(){var r=document.createRange();r.selectNodeContents(tx);var w=getSelection();w.removeAllRanges();w.addRange(r);o.textContent='Texto selecionado. Agora copie.'};try{navigator.clipboard.writeText(tx.textContent).then(function(){o.textContent='Copiado.'},sel)}catch(e){sel()}})}
// busca nas dúvidas
var qb=document.getElementById('q');if(qb){var lim=function(t){return t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'')};qb.addEventListener('input',function(){var v=lim(qb.value.trim()),n=0;document.querySelectorAll('.gr').forEach(function(g){var k=0;g.querySelectorAll('details').forEach(function(d){var ok=!v||lim(d.textContent).indexOf(v)>-1;d.hidden=!ok;d.open=!!v&&ok;if(ok)k++});g.hidden=!k;n+=k});document.getElementById('nada').hidden=n>0})}
// tabela que ordena
document.querySelectorAll('table.ord').forEach(function(t){var hs=t.querySelectorAll('th');hs.forEach(function(h,c){h.querySelector('button').addEventListener('click',function(){var asc=h.getAttribute('aria-sort')==='descending'||(c===0&&h.getAttribute('aria-sort')==='none');hs.forEach(function(x){x.setAttribute('aria-sort','none')});h.setAttribute('aria-sort',asc?'ascending':'descending');
var b=t.tBodies[0];Array.from(b.rows).sort(function(x,y){var m=x.cells[c],n=y.cells[c],r=m.dataset.v!==undefined?m.dataset.v-n.dataset.v:m.textContent.localeCompare(n.textContent,'pt-BR');return asc?r:-r}).forEach(function(r){b.appendChild(r)})})})});
// aviso de erro
var f=document.querySelector('form.cor');if(f){var q=new URLSearchParams(location.search);if(q.get('p'))f.pagina.value=q.get('p');
f.addEventListener('submit',function(ev){ev.preventDefault();var t='Correção no site: '+f.pagina.value,c='Página: '+f.pagina.value+'\n\nO que está errado ou desatualizado:\n'+f.erro.value+'\n\nInformação correta e fonte:\n'+f.fonte.value+'\n';
location.href='mailto:'+f.dataset.email+'?subject='+encodeURIComponent(t)+'&body='+encodeURIComponent(c);document.getElementById('ok').hidden=false})}
})();
