(function(){
// menu: grupos abrem no clique, no teclado e, no computador, ao passar o mouse
var m=document.querySelector('.abre'),n=document.querySelector('.menu'),gs=[].slice.call(document.querySelectorAll('.menu .grupo')),largo=window.matchMedia('(min-width:1240px)');
function abre(g,o){g.classList.toggle('on',o);g.querySelector('button').setAttribute('aria-expanded',o)}
function so(g){gs.forEach(function(x){if(x!==g)abre(x,false)})}
gs.forEach(function(g){var b=g.querySelector('button'),t;
b.addEventListener('click',function(){var o=!g.classList.contains('on')||g.dataset.passou==='1';g.dataset.passou='';so(g);abre(g,o)});
g.addEventListener('pointerenter',function(e){if(e.pointerType==='mouse'&&largo.matches){clearTimeout(t);so(g);if(!g.classList.contains('on')){g.dataset.passou='1';abre(g,true)}}});
g.addEventListener('pointerleave',function(e){if(e.pointerType==='mouse'&&largo.matches)t=setTimeout(function(){g.dataset.passou='';abre(g,false)},180)});
g.addEventListener('focusout',function(e){if(largo.matches&&e.relatedTarget&&!g.contains(e.relatedTarget))abre(g,false)})});
document.addEventListener('keydown',function(e){if(e.key!=='Escape')return;var g=document.querySelector('.menu .grupo.on');if(g&&largo.matches){abre(g,false);if(g.contains(document.activeElement))g.querySelector('button').focus()}else if(n.classList.contains('on')){m.click();m.focus()}});
document.addEventListener('click',function(e){if(largo.matches&&!e.target.closest('.grupo'))so()});
if(m)m.addEventListener('click',function(){var o=n.classList.toggle('on');m.setAttribute('aria-expanded',o);m.textContent=o?'Fechar':'Menu';if(o){var q=n.querySelector('.aqui');if(q)abre(q.parentNode,true)}});
document.querySelectorAll('.sel').forEach(function(s){s.querySelector('button').addEventListener('click',function(){var v=s.querySelector('select');if(v.value)location.href=v.value;else v.focus()});s.querySelector('select').addEventListener('change',function(e){s.querySelector('button').textContent=e.target.value?'Abrir':'Ver'})});
// dica dos gráficos e do mapa
document.querySelectorAll('[data-dicas]').forEach(function(g){var d=document.createElement('div');d.className='dica';g.appendChild(d);
function on(e){var a=e.target.closest('[data-d]');if(!a){d.classList.remove('on');return}var r=(a.querySelector('.alvo')||a).getBoundingClientRect(),b=g.getBoundingClientRect();d.textContent=a.getAttribute('data-d');
var x=r.left+r.width/2-b.left,h=d.offsetWidth/2;d.style.left=Math.max(h,Math.min(b.width-h,x))+'px';d.style.top=(r.top-b.top+(a.querySelector('.alvo')?0:r.height*.35))+'px';d.classList.add('on')}
g.addEventListener('mousemove',on);g.addEventListener('focusin',on);g.addEventListener('mouseleave',function(){d.classList.remove('on')});g.addEventListener('focusout',function(){d.classList.remove('on')})});
// notícia velha sai da página inicial; cidade digitada filtra a lista do estado
document.querySelectorAll('[data-some]').forEach(function(e){if(new Date()>new Date(e.getAttribute('data-some')+'T23:59:59'))e.remove()});
var fc=document.getElementById('fc');if(fc){var cs=[].slice.call(document.querySelectorAll('.cid')),nd=document.querySelector('.nada'),lim=function(x){return x.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()};fc.addEventListener('input',function(){var q=lim(fc.value.trim()),n=0;cs.forEach(function(c){var v=lim(c.querySelector('summary').firstChild.textContent).indexOf(q)>=0;c.hidden=!v;if(v)n++;c.open=!!q&&v&&n<3});nd.hidden=n>0})}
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
else if(v('contato'))h='<h3>Observe por 21 dias</h3><p>Evite relações sexuais nesse período e procure atendimento se surgir qualquer sintoma. Fale logo com a unidade de saúde: a vacina pode ser indicada depois de avaliação. <a href="vacina.html">Veja se a regra inclui você</a>.</p><p>Use a calculadora de datas nesta página.</p>';
else if(v('febre'))h='<h3>Fique de olho</h3><p>Febre e ínguas têm muitas causas. Procure uma unidade de saúde se não melhorar ou se aparecerem lesões na pele.</p>';
else if(v('risco'))h='<h3>Capriche na prevenção</h3><p>Se surgirem lesões ou se tiver contato com alguém doente, procure atendimento cedo. <a href="vacina.html">Veja se a vacina é para você</a>.</p>';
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
// profissional exposto: Anvisa NT 08/2026, NT Conjunta 493/2026 e protocolo de PEP
var ex=document.querySelector('form.exp');if(ex){var rx=ex.querySelector('.resp'),ix=rx.innerHTML,dx=ex.elements.d,hx=new Date();dx.max=hx.getFullYear()+'-'+('0'+(hx.getMonth()+1)).slice(-2)+'-'+('0'+hx.getDate()).slice(-2);
ex.addEventListener('submit',function(e){e.preventDefault()});ex.addEventListener('change',function(){var c=ex.querySelector('input[name=como]:checked'),h='',u=false;c=c&&c.value;
if(ex.elements.s.checked){u=true;h='<h3>Afaste-se da assistência e procure avaliação agora</h3><p>Vale para qualquer sintoma compatível, mesmo sem lesão na pele. Avise a chefia e o controle de infecção. Com sintomas, a vacina não é aplicada.</p>'+(c==='perf'||c==='resp'?'<p>Siga também, hoje, o fluxo de acidente com material biológico.</p>':'')}
else if(!c||!dx.value)h=ix;else{var p=dx.value.split('-'),q=function(n){return new Date(+p[0],p[1]-1,+p[2]+n)},z=new Date(hx.getFullYear(),hx.getMonth(),hx.getDate()),w=function(n){return q(n).toLocaleDateString('pt-BR',{day:'2-digit',month:'2-digit'})};
if(q(0)>z)h='<p>Escolha uma data que já passou.</p>';
else if(c==='epi')h='<h3>Risco baixo</h3><p>Com a proteção completa e sem falhas, a vacina não é indicada por esse contato. Siga a rotina e avise o serviço se surgir algum sintoma até '+w(21)+'.</p>';
else{h='<h3>Comunique hoje e observe até '+w(21)+'</h3><ul>';
if(c==='perf')h+='<li>Lave o local com água e sabão, sem espremer.</li>';if(c==='resp')h+='<li>Lave o local com bastante água ou soro fisiológico.</li>';
if(c==='perf'||c==='resp')h+='<li>Abra também o fluxo de acidente com material biológico. A PEP contra o HIV, se indicada, começa o quanto antes, em até 72 horas.</li>';
h+='<li>Registre a exposição na chefia, no controle de infecção ou na saúde do trabalhador.</li>';
h+=z>q(14)?'<li>O prazo da vacina, de 14 dias, terminou em '+w(14)+'.</li>':'<li>Peça avaliação para a vacina se você tem de 18 a 49 anos. '+(z>q(4)?'O melhor prazo já passou, mas ainda dá até '+w(14)+'.':'O melhor prazo é até '+w(4)+', com limite em '+w(14)+'.')+'</li>';
h+='<li>Sem sintomas, você pode continuar trabalhando, com verificação diária e antes de cada turno.</li></ul>'}}
rx.innerHTML=h;rx.classList.toggle('urg',u)})}
// festas: posso ir hoje, até quando observar e agenda que esconde o que já passou
var fs=document.querySelector('form.fst');if(fs){var rf=fs.querySelector('.resp'),f0=rf.innerHTML;fs.addEventListener('change',function(ev){var e=fs.elements,h=f0,u=false;if(ev.target===e.nada&&e.nada.checked)['pele','febre','espera','contato'].forEach(function(n){e[n].checked=false});else if(ev.target.checked)e.nada.checked=false;
if(e.pele.checked||e.febre.checked){u=true;h='<h3>Hoje, não</h3><p>Pode não ser mpox, mas precisa ser avaliado antes. Evite contato próximo e procure uma unidade de saúde. <a href="suspeita.html">Veja o que fazer</a>.</p>'}
else if(e.espera.checked){u=true;h='<h3>Ainda não</h3><p>Quem espera o resultado ou está isolado fica em casa até a liberação. Se der positivo, é até as crostas caírem e nascer pele nova.</p>'}
else if(e.contato.checked)h='<h3>Melhor segurar</h3><p>Sem sintomas, você não precisa se isolar. Mas por 21 dias depois do contato, evite relações sexuais e fuja de festa com beijo e pele com pele. Se surgir qualquer sintoma, procure atendimento.</p><p>A vacina pode ser avaliada em até 14 dias. <a href="vacina.html">Veja se a regra inclui você</a>.</p>';
else if(e.nada.checked)h='<h3>Pode ir</h3><p>Nada do que você marcou impede. Leve as suas coisas, olhe antes do beijo e observe o corpo depois.</p>';rf.innerHTML=h;rf.classList.toggle('urg',u)});fs.addEventListener('submit',function(e){e.preventDefault()})}
var f2=document.querySelector('form.fim21');if(f2){var r2=f2.querySelector('.resp');f2.addEventListener('submit',function(e){e.preventDefault()});f2.elements.d.addEventListener('change',function(){var v=this.value.split('-');if(v.length<3)return;var w=function(n){return new Date(+v[0],v[1]-1,+v[2]+n).toLocaleDateString('pt-BR',{day:'2-digit',month:'2-digit'})};r2.innerHTML='<dl><dt>'+w(3)+' a '+w(16)+'</dt><dd>Período em que os sintomas mais costumam aparecer.</dd><dt>'+w(21)+'</dt><dd>Continue observando até este dia.</dd></dl><p>Se apareceu algo, não espere a data: procure atendimento.</p>'})}
document.querySelectorAll('.agenda [data-fim]').forEach(function(x){if(new Date()>new Date(x.getAttribute('data-fim')+'T23:59:59'))x.hidden=true});
var im=document.getElementById('imp');if(im)im.addEventListener('click',function(){document.body.classList.add('so-folha');print();setTimeout(function(){document.body.classList.remove('so-folha')},500)});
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

/* contador de acessos: só totais, sem cookie nem identificação (functions/api/conta.js) */
(function(){
if(!/^https?:$/.test(location.protocol)||navigator.webdriver||!window.fetch)return;
var U='/api/conta',P=(location.pathname.replace(/^\/|\.html$|\/$/g,'')||'index'),F=function(n){return Number(n).toLocaleString('pt-BR')},D=function(s){return s.split('-').reverse().join('/')};
function manda(o){var s=JSON.stringify(o);try{if(navigator.sendBeacon&&navigator.sendBeacon(U,s))return}catch(e){}fetch(U,{method:'POST',body:s,keepalive:true}).catch(function(){})}
if(P!=='painel'){var v=0;try{if(!sessionStorage.getItem('visita')){sessionStorage.setItem('visita','1');v=1}}catch(e){}manda({p:P,v:v})}
document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a[href]');if(!a)return;var h=a.href,c=/forms\.gle|docs\.google\.com\/forms/.test(h)?'pesquisa':/wa\.me/.test(h)?'whatsapp':/^tel:/.test(h)?'ligar':/google\.com\/maps/.test(h)?'mapa':'';if(c)manda({c:c})});
var R=document.getElementById('visitas'),A=document.getElementById('ac');
fetch(U).then(function(r){if(!r.ok)throw 0;return r.json()}).then(function(x){
if(!x.ligado)throw 0;
if(R&&x.visitas.total){var q=(x.cliques.filter(function(r){return r.nome==='pesquisa'})[0]||{total:0}).total,pl=function(n,a,b){return F(n)+' '+(n===1?a:b)};R.innerHTML='<b>'+pl(x.visitas.total,'visita','visitas')+'</b> e <b>'+pl(q,'clique','cliques')+'</b> na pesquisa desde '+D(x.desde);R.hidden=false}
if(!A)return;
var N=JSON.parse(A.dataset.n),C={pesquisa:'Abrir o formulário da pesquisa',whatsapp:'Compartilhar no WhatsApp',ligar:'Ligar para um serviço',mapa:'Ver um local no mapa'};
function tab(t,l,n){return '<div><h3>'+t+'</h3>'+(l.length?'<table><thead><tr><th></th><th class="n">Hoje</th><th class="n">30 dias</th><th class="n">Total</th></tr></thead><tbody>'+l.map(function(r){return '<tr><td>'+(n[r.nome]||r.nome).replace(/</g,'&lt;')+'</td><td class="n">'+F(r.hoje)+'</td><td class="n">'+F(r.mes)+'</td><td class="n">'+F(r.total)+'</td></tr>'}).join('')+'</tbody></table>':'<p>Ainda sem registro.</p>')+'</div>'}
document.getElementById('ac-st').textContent=x.desde?'Contando desde '+D(x.desde)+'.':'O contador está ligado e ainda não registrou visitas.';
A.innerHTML='<ul class="nums"><li><b>'+F(x.visitas.hoje)+'</b>visitas hoje</li><li><b>'+F(x.visitas.mes)+'</b>nos últimos 30 dias</li><li><b>'+F(x.visitas.total)+'</b>no total</li></ul><div class="duas" style="margin-top:2rem">'+tab('Cliques',x.cliques,C)+tab('Páginas mais vistas',x.paginas.slice(0,15),N)+'</div>'
}).catch(function(){var s=document.getElementById('ac-st');if(s)s.textContent='Os números não carregaram agora. Tente de novo mais tarde.'})
})();

/* relatos na Área da equipe */
(function(){var A=document.getElementById('rl-eq'),S=document.getElementById('rl-st');if(!A||!window.fetch)return;
var T={tinha:'Tem',nao:'Não tem',agenda:'Só agendado',telefone:'Não atende',endereco:'Endereço errado'},K=Object.keys(T);function h(x){return String(x).replace(/[&<>"]/g,function(c){return'&#'+c.charCodeAt(0)+';'})}
Promise.all([fetch('/api/relato?equipe=1').then(function(r){return r.json()}),fetch('dados/locais.json').then(function(r){return r.json()})]).then(function(a){if(!a[0].ligado)throw 0;var D={},L=[];a[1].forEach(function(o){D[o.id]=o});
Object.keys(a[0].locais).forEach(function(i){var r=a[0].locais[i],n=0,m=0;K.forEach(function(k){if(r[k]){n+=r[k].n;if(k==='nao'||k==='telefone'||k==='endereco')m+=r[k].n}});if(D[i])L.push([D[i],r,n,m])});
L.sort(function(x,y){return y[3]-x[3]||y[2]-x[2]});S.textContent=L.length?L.length+(L.length===1?' local com relato.':' locais com relatos.')+' Os que têm mais problemas vêm primeiro.':'Nenhum relato nos últimos 30 dias.';
if(L.length)A.innerHTML='<div class="rola"><table><thead><tr><th>Local</th><th>Telefone</th>'+K.map(function(k){return'<th class="n">'+T[k]+'</th>'}).join('')+'<th class="n">Último</th></tr></thead><tbody>'+L.slice(0,60).map(function(l){var o=l[0];return'<tr><td><b>'+h(o.nome)+'</b><br>'+h(o.cidade)+', '+h(o.uf)+'</td><td>'+(o.telefone?h(o.telefone):'Sem telefone')+'</td>'+K.map(function(k){return'<td class="n">'+(l[1][k]?l[1][k].n:'')+'</td>'}).join('')+'<td class="n">'+K.reduce(function(m,k){return l[1][k]&&l[1][k].ult>m?l[1][k].ult:m},'').slice(5).split('-').reverse().join('/')+'</td></tr>'}).join('')+'</tbody></table></div>'
}).catch(function(){S.textContent='Os relatos não carregaram agora. Tente de novo mais tarde.'})})();
