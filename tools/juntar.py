#!/usr/bin/env python3
"""Junta as fichas de conteudo/ (editadas no painel) nos arquivos dados/*.json que o site usa.
Ficha com problema fica fora do site e aparece na lista da página painel.html. Nunca derruba o site inteiro."""
import json,os,re,sys,unicodedata,hashlib
from datetime import date
R=os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..')); C=f'{R}/conteudo'
PROB,REV=[],[]  # [(seção, título, motivo)], [(seção, título)]
norm=lambda s:re.sub(r'[^a-z0-9]+',' ',''.join(c for c in unicodedata.normalize('NFKD',str(s)) if not unicodedata.combining(c)).lower()).strip()
t=lambda o,k:' '.join(str(o.get(k) if o.get(k) is not None else '').split())
par=lambda o,k:str(o.get(k) or '').replace('\r','').strip()
class Erro(Exception): pass
def precisa(o,**campos):
    for k,nome in campos.items():
        if not t(o,k): raise Erro(f'falta preencher "{nome}"')
def link(o,k,nome,obrig=False):
    u=t(o,k)
    if not u:
        if obrig: raise Erro(f'falta preencher "{nome}"')
        return ''
    if not re.fullmatch(r'https?://[^\s<>"\']+\.[^\s<>"\']+',u): raise Erro(f'"{nome}" precisa ser um endereço que comece com https://')
    return u
def dia(o,k,nome,obrig=True):
    d=t(o,k)[:10]
    if not d:
        if obrig: raise Erro(f'falta preencher "{nome}"')
        return ''
    try: return date.fromisoformat(d).isoformat()
    except ValueError: raise Erro(f'"{nome}" não é uma data válida')
def arquivo(o,k,nome,pasta,ext):
    a=t(o,k).lstrip('/')
    if not a: return ''
    if '..' in a or not re.fullmatch(rf'{pasta}/[^<>"\']+\.({ext})',a,re.I): raise Erro(f'"{nome}" precisa ser um arquivo {ext.replace("|"," ou ")} enviado pelo painel')
    if not os.path.isfile(f'{R}/{a}'): raise Erro(f'"{nome}" não foi encontrado; envie o arquivo de novo')
    return a
def opcao(o,k,nome,L):
    v=t(o,k)
    if v not in L: raise Erro(f'escolha uma opção em "{nome}"')
    return v
def num(o,k):
    try: return float(str(o.get(k)).replace(',','.'))
    except ValueError: return None
def imagem(a,lado=None,altura=None):
    """Foto grande vira uma versão leve em img/g/. Sem a biblioteca de imagens, usa a original."""
    if not a or a.lower().endswith('.svg') or (a.lower().endswith('.webp') and os.path.getsize(f'{R}/{a}')<120000): return a
    try:
        from PIL import Image,ImageOps
        n='img/g/'+re.sub(r'\W+','-',os.path.splitext(os.path.basename(a))[0].lower())+'-'+hashlib.md5(open(f'{R}/{a}','rb').read()).hexdigest()[:8]+'.webp'
        if not os.path.exists(f'{R}/{n}'):
            m=ImageOps.exif_transpose(Image.open(f'{R}/{a}')); m=m.convert('RGBA' if m.mode in('P','LA','RGBA') else 'RGB')
            if lado: m=ImageOps.fit(m,(lado,lado),centering=(.5,.35))
            elif altura and m.height>altura: m=m.resize((round(m.width*altura/m.height),altura))
            os.makedirs(f'{R}/img/g',exist_ok=True); m.save(f'{R}/{n}','WEBP',quality=84)
        return n
    except ImportError: return a
    except Exception: raise Erro('a imagem não abriu; envie de novo em JPG ou PNG')
def fichas(pasta,secao,titulo,faz):
    """Lê as fichas, separa as que esperam revisão e as que têm erro."""
    L=[]
    for d,_,fs in sorted(os.walk(f'{C}/{pasta}')):
        for f in sorted(fs):
            if not f.endswith('.json'): continue
            nome=nome_arq=f[:-5]
            try:
                try: o=json.load(open(f'{d}/{f}',encoding='utf-8'))
                except ValueError: raise Erro('o arquivo está corrompido')
                if not isinstance(o,dict): raise Erro('o arquivo está corrompido')
                nome=t(o,titulo) or nome
                if pasta!='estados' and o.get('situacao')!='publicado': REV.append((secao,nome)); continue
                o['_id']=os.path.relpath(f'{d}/{nome_arq}',f'{C}/{pasta}').replace(os.sep,'/'); L.append((o,faz(o)))
            except Erro as e: PROB.append((secao,nome,str(e)))
    return L
def ordena(L): return [x for o,x in sorted(L,key=lambda p:(num(p[0],'ordem') if num(p[0],'ordem') is not None else 999,norm(json.dumps(p[1],ensure_ascii=False))[:60]))]
def grava(n,x): json.dump(x,open(f'{R}/dados/{n}.json','w',encoding='utf-8'),ensure_ascii=False,indent=1)

GRUPOS=['Coordenação','Desenvolvimento','Colaboradores','Apoio']
def pessoa(o):
    precisa(o,nome='Nome',papel='Função')
    return dict(nome=t(o,'nome'),papel=t(o,'papel'),resumo=t(o,'resumo'),lattes=link(o,'lattes','Currículo Lattes'),orcid=link(o,'orcid','ORCID'),registro=t(o,'registro'),revisou_em=dia(o,'revisou_em','Revisou o conteúdo em',False),grupo=opcao(o,'grupo','Grupo',GRUPOS),foto=imagem(arquivo(o,'foto','Foto','img/equipe','webp|jpg|jpeg|png'),lado=400))
def artigo(o):
    precisa(o,titulo='Título',tema='Tema',revista='Revista',de='Quem da equipe participou'); return dict(titulo=t(o,'titulo'),tema=t(o,'tema'),revista=t(o,'revista'),de=t(o,'de'),url=link(o,'url','Link do artigo',True))
def inst(o):
    precisa(o,nome='Nome'); return dict(nome=t(o,'nome'),logo=imagem(arquivo(o,'logo','Logo','img/marcas','webp|jpg|jpeg|png|svg'),altura=180),url=link(o,'url','Site oficial'),quem_somos=bool(o.get('quem_somos')),pesquisa=bool(o.get('pesquisa')),papel=opcao(o,'papel','Papel',['Realização','Parceria','Apoio']))
GDOC=['Manifesto','Vacina','Atendimento','Proteção e isolamento','Comunicação e dados']
def doc(o):
    precisa(o,titulo='Título',de='Quem publicou'); u=arquivo(o,'arquivo','Arquivo PDF','documentos','pdf') or link(o,'link','Link')
    if not u: raise Erro('envie o arquivo PDF ou preencha o link')
    return dict(titulo=t(o,'titulo'),de=t(o,'de'),data=t(o,'data'),grupo=opcao(o,'grupo','Grupo',GDOC),url=u,nota=t(o,'nota'),profissionais=bool(o.get('profissionais')))
def noticia(o):
    precisa(o,titulo='Título',fonte='Veículo ou órgão'); d=dia(o,'data','Data')
    if d>date.today().isoformat() and (date.fromisoformat(d)-date.today()).days>1: raise Erro('a data está no futuro')
    return dict(data=d,titulo=t(o,'titulo'),fonte=t(o,'fonte'),url=link(o,'url','Link da notícia',True))
UFS='AC AL AP AM BA CE DF ES GO MA MT MS MG PA PB PR PE PI RJ RN RS RO RR SC SP SE TO'.split()
def evento(o):
    precisa(o,nome='Nome',onde='Onde'); a,b=dia(o,'ini','Começa em'),dia(o,'fim','Termina em')
    if b<a: raise Erro('a data de término é antes do começo')
    x=dict(nome=t(o,'nome'),onde=t(o,'onde'),ini=a,fim=b,ufs=[u for u in (o.get('ufs') or []) if u in UFS]); u=link(o,'url','Link da fonte',not o.get('base'))
    if u: precisa(o,fonte='Fonte'); x|=dict(url=u,f=t(o,'fonte'))
    if t(o,'nota'): x['nota']=t(o,'nota').rstrip('.')
    return x
GDUV=['A doença','Como se pega','Sintomas e exame','Tratamento e rotina','HIV, PrEP, gravidez e crianças','Vacina']
def duvida(o):
    precisa(o,pergunta='Pergunta',resposta='Resposta'); ob=not o.get('base')
    if ob: precisa(o,fonte='Fonte')
    return dict(pergunta=t(o,'pergunta'),resposta=par(o,'resposta'),grupo=opcao(o,'grupo','Grupo',GDUV),fonte=t(o,'fonte'),url=link(o,'url','Link da fonte',ob))
CID={(norm(c),u):(c,a,b) for c,u,a,b in json.load(open(f'{R}/dados/cidades.json',encoding='utf-8'))}
def local(o):
    precisa(o,cidade='Cidade',nome='Nome do serviço',fonte='Fonte'); uf=opcao(o,'uf','Estado',UFS); c=CID.get((norm(o['cidade']),uf))
    if not c and not o.get('base'): raise Erro(f'não achamos a cidade "{t(o,"cidade")}" em {uf}; confira a escrita')
    tel=t(o,'telefone'); dig=re.sub(r'\D','',tel)
    if tel and not o.get('base') and len(dig) not in (3,10,11): raise Erro('o telefone precisa ter DDD e número, como (71) 3333-4444')
    if not re.fullmatch(r'(0[1-9]|1[0-2])/20\d\d',t(o,'conferido')): raise Erro('"Conferido em" precisa ser mês e ano, como 01/2027')
    a,b=num(o,'lat'),num(o,'lon'); ex=bool(o.get('exato'))
    if a is None or b is None or not(-34<a<6 and -74<b<-32):
        if not c: raise Erro('falta a posição no mapa')
        a,b,ex=c[1],c[2],False
    return dict(uf=uf,cidade=c[0] if c else t(o,'cidade'),nome=t(o,'nome'),endereco=t(o,'endereco'),bairro=t(o,'bairro'),telefone=tel,lat=a,lon=b,exato=ex,fonte=t(o,'fonte'),url=link(o,'url','Link da fonte',not o.get('base')),conferido=t(o,'conferido'),cnes=t(o,'cnes'),selo=opcao(o,'selo','O que o local oferece',['vacina','doses','referencia','exame']),nota=t(o,'nota'),id=o['_id'],visto=dia(o,'visto','Relatos conferidos em',False))
def estado(o):
    nome=t(o,'nome'); x={k:o[k] for k in ('uf','nome','em','populacao','ministerio')}
    def bloco(k,titulo,chave,faz):
        b=o.get(k)
        if not isinstance(b,dict) or not t(b,chave): return None
        try: return faz(b)
        except Erro as e: PROB.append(('Estados',f'{nome}, {titulo}',str(e))); return None
    f=lambda b:dict(data=dia(b,'data','Data da informação'),fonte=t(b,'fonte'),url=link(b,'url','Link da fonte',True))
    def sec(b):
        precisa(b,fonte='Fonte'); n=num(b,'casos')
        if n is None or n<0 or n!=int(n): raise Erro('"Casos" precisa ser um número inteiro')
        return dict(casos=int(n),**f(b),oficial=bool(b.get('oficial')))
    def vac(b): precisa(b,fonte='Fonte'); return dict(texto=par(b,'texto'),locais=[' '.join(str(l).split()) for l in (b.get('locais') or []) if str(l or '').strip()],**f(b),nivel=opcao(b,'nivel','De onde veio',['oficial','imprensa','geral']))
    def tes(b): precisa(b,fonte='Fonte'); return dict(texto=par(b,'texto'),**f(b))
    x['secretaria']=bloco('secretaria','casos','casos',sec); x['vacina']=bloco('vacina','vacina','texto',vac); x['teste']=bloco('teste','exame','texto',tes)
    x['link']=bloco('link','link','url',lambda b:dict(texto=t(b,'texto') or 'Página oficial',url=link(b,'url','Link',True)))
    x['site']=link(o,'site','Site da secretaria',True); return x
RK={'vacina':0,'doses':1,'referencia':2,'exame':3}
def juntar():
    grava('equipe',dict(pessoas=ordena(fichas('equipe','Equipe','nome',pessoa)),artigos=ordena(fichas('artigos','Artigos da equipe','titulo',artigo))))
    grava('instituicoes',sorted(ordena(fichas('instituicoes','Instituições','nome',inst)),key=lambda i:['Realização','Parceria','Apoio'].index(i['papel'])))
    grava('documentos',sorted(ordena(fichas('documentos','Documentos','titulo',doc)),key=lambda d:GDOC.index(d['grupo'])))
    grava('noticias',sorted((x for _,x in fichas('noticias','Notícias','titulo',noticia)),key=lambda n:n['data'],reverse=True))
    grava('festas',sorted((x for _,x in fichas('eventos','Festas e eventos','nome',evento)),key=lambda f:(f['ini'],f['fim'])))
    grava('duvidas',sorted(ordena(fichas('duvidas','Dúvidas','pergunta',duvida)),key=lambda d:GDUV.index(d['grupo'])))
    L=[x for _,x in fichas('locais','Locais de atendimento','nome',local)]; L.sort(key=lambda o:(o['uf'],norm(o['cidade']),RK[o['selo']],norm(o['nome']))); grava('locais',L)
    E={x['uf']:x for _,x in fichas('estados','Estados','nome',estado)}
    for x in json.load(open(f'{R}/dados/estados.json',encoding='utf-8')): E.setdefault(x['uf'],x)  # ficha perdida: mantém a última versão boa
    grava('estados',[E[u] for u in sorted(E,key=lambda u:norm(E[u]['nome']))])
    p=json.load(open(f'{C}/pesquisa.json',encoding='utf-8')); a,b=num(p,'respostas'),num(p,'meta')
    try: d=dia(p,'atualizado_em','Atualizado em',bool(a and b))
    except Erro as e: PROB.append(('Pesquisa','Participação',str(e))); a=b=None; d=''
    grava('participacao',dict(respostas=int(a) if a else None,meta=int(b) if b else None,atualizado_em=d or None))
    return PROB,REV
if __name__=='__main__':
    p,r=juntar(); print(len(p),'com problema',p[:20],'|',len(r),'esperando revisão',r[:20])
