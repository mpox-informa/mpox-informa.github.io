(function(){
var f=document.querySelector('form.onde');if(!f)return;
var VF=JSON.parse(document.getElementById('vf').textContent),U=f.elements.uf,C=f.elements.cid,E=document.getElementById('est'),X=document.getElementById('vaest'),R=document.getElementById('res'),M=document.getElementById('mais'),G=document.getElementById('gps');
var L=null,K=null,ponto=null,max=8,SL={vacina:'Vacina confirmada',doses:'Cidade ou rede com doses',referencia:'Serviço de referência',exame:'Faz o exame'};
function pega(u){return fetch(u).then(function(r){if(!r.ok)throw 0;return r.json()})}
function tudo(){return L?Promise.resolve():Promise.all([pega('dados/locais.json'),pega('dados/cidades.json')]).then(function(a){L=a[0];K=a[1]})}
function km(a,b,c,d){var p=Math.PI/180,h=Math.pow(Math.sin((c-a)*p/2),2)+Math.cos(a*p)*Math.cos(c*p)*Math.pow(Math.sin((d-b)*p/2),2);return 12742*Math.asin(Math.sqrt(h))}
function s(x){return String(x).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function serve(o,q){return q==='tudo'||(q==='exame'?o.selo==='exame':o.selo!=='exame')}
function cartao(o){var t=o.telefone.replace(/\D/g,''),e=[o.endereco,o.bairro].filter(Boolean).join(', ')||'Endereço não informado no cadastro',q=encodeURIComponent([o.nome,o.endereco,o.bairro,o.cidade,o.uf].filter(Boolean).join(', '));
return '<li class="loc" data-l="'+s(o.id)+'" data-s="'+o.selo+'"><div><p class="tag '+o.selo+'">'+SL[o.selo]+'</p><h4>'+s(o.nome)+'</h4><p><b>'+s(o.cidade)+', '+o.uf+'</b>'+(o.km!=null?', '+(o.mesma?'na sua cidade':'a cerca de '+(o.km<1?'1':Math.round(o.km))+' km'):'')+'</p><p>'+s(e)+'</p>'+(o.nota?'<p class="nt">'+s(o.nota)+'</p>':'')+'<p class="fonte">'+(o.url?'Fonte: <a href="'+s(o.url)+'" target="_blank" rel="noopener">'+s(o.fonte)+'</a>':'Cadastro: '+s(o.fonte))+', '+s(o.conferido)+'.</p></div><div class="ac">'+(t?'<a class="b" href="tel:+55'+t+'">Ligar '+s(o.telefone)+'</a>':'<p class="fonte">Sem telefone no cadastro. O 136 também orienta.</p>')+'<a class="b cla" href="https://www.google.com/maps/search/?api=1&query='+q+'" target="_blank" rel="noopener">Ver no mapa</a></div></li>'}
var P={vacina:0,doses:1,referencia:2,exame:3};
function mostra(){var uf=U.value,q=f.elements.q.value,v=VF[uf];
X.hidden=!v||q==='exame';if(v)X.innerHTML='<p><b>Vacina '+v.em+' '+v.n+'.</b> '+v.t+(v.f?' <span class="fonte">Fonte: <a href="'+s(v.u)+'" target="_blank" rel="noopener">'+s(v.f)+'</a>, '+v.d+'.</span>':'')+'</p><p><a href="'+v.p+'">Ver a página do estado</a></p>';
if(!ponto&&!uf){E.textContent='Escolha o estado ou use a sua localização.';R.innerHTML='';M.hidden=true;return}
var A=L.filter(function(o){return serve(o,q)});
if(ponto){A.forEach(function(o){o.mesma=!!ponto.c&&o.cidade===ponto.c&&o.uf===ponto.u;o.km=km(ponto.a,ponto.o,o.lat,o.lon)});
A.sort(function(x,y){if(x.mesma!==y.mesma)return x.mesma?-1:1;if(x.mesma)return P[x.selo]-P[y.selo]||x.km-y.km;return x.km-y.km});
var n=A.filter(function(o){return o.mesma}).length;E.textContent=q==='exame'&&A[0]&&A[0].km>80&&!A[0].mesma?'Ainda não temos lista de locais de exame perto de você. Qualquer unidade de saúde pode avaliar e pedir o exame.':ponto.c?(n?n+(n===1?' local em ':' locais em ')+ponto.c+'. Depois, os mais próximos.':'Não temos serviço cadastrado em '+ponto.c+'. Estes são os mais próximos.'):'Os mais próximos da sua localização.'}
else{A=A.filter(function(o){return o.uf===uf});A.forEach(function(o){o.km=null;o.mesma=false});A.sort(function(x,y){return P[x.selo]-P[y.selo]||x.cidade.localeCompare(y.cidade)});E.textContent=A.length?A.length+(A.length===1?' local ':' locais ')+v.em+' '+v.n+'. Escolha a cidade para ver os mais próximos.':'Ainda não temos lista de locais de exame '+v.em+' '+v.n+'. Qualquer unidade de saúde pode avaliar e pedir o exame.'}
if(q==='exame'&&A[0]&&A[0].km>80&&!A[0].mesma)A=[];
R.innerHTML=A.slice(0,max).map(cartao).join('');M.hidden=A.length<=max}
function vai(fn){E.textContent='Carregando os locais...';tudo().then(function(){fn();mostra()}).catch(function(){E.innerHTML='Não deu para carregar a lista agora. Tente de novo ou abra a <a href="estados.html">página do seu estado</a>.'})}
function cidades(){C.disabled=!U.value;C.innerHTML='<option value="">Escolha a cidade</option>'+K.map(function(c,i){return c[1]===U.value?'<option value="'+i+'">'+s(c[0])+'</option>':''}).join('')}
U.addEventListener('change',function(){ponto=null;max=8;vai(cidades)});
C.addEventListener('change',function(){max=8;vai(function(){var c=K[C.value];ponto=c?{c:c[0],u:c[1],a:c[2],o:c[3]}:null})});
f.addEventListener('change',function(e){if(e.target.name==='q'){max=8;vai(function(){})}});f.addEventListener('submit',function(e){e.preventDefault()});
M.addEventListener('click',function(){max+=12;mostra()});
G.addEventListener('click',function(){if(!navigator.geolocation){E.textContent='Seu navegador não informa a localização. Escolha estado e cidade.';return}E.textContent='Buscando sua localização...';
navigator.geolocation.getCurrentPosition(function(p){vai(function(){var a=p.coords.latitude,o=p.coords.longitude,m=null,d=1e9;K.forEach(function(c){var x=km(a,o,c[2],c[3]);if(x<d){d=x;m=c}});ponto={a:a,o:o};max=8;if(m){U.value=m[1];cidades()}})},function(){E.textContent='Não conseguimos a sua localização. Escolha o estado e a cidade.'},{timeout:10000,maximumAge:600000})});
var i=new URLSearchParams(location.search).get('uf');if(i&&VF[i])U.value=i;
if(U.value)vai(cidades);else mostra()
})();
