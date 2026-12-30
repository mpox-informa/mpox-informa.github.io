#!/usr/bin/env python3
"""Lista o que precisa ser revisto: prazos vencidos ou perto de vencer e links quebrados.
Uso: python3 tools/verificar.py [--links]   (escreve o relatório na tela; código 1 = há pendências)"""
import json,os,sys,urllib.request,urllib.error
from datetime import date,timedelta
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','dados'); J=lambda n:json.load(open(f'{R}/{n}.json',encoding='utf-8'))
H=date.fromisoformat(os.environ['HOJE']) if os.environ.get('HOJE') else date.today(); D=date.fromisoformat; f=lambda d:d.strftime('%d/%m/%Y')
venc,perto,urls=[],[],{}
def olha(nome,data,dias,links):
    v=D(data)+timedelta(days=dias)
    for u in links: urls.setdefault(u,nome)
    t=f'- [ ] **{nome}**: conferido em {f(D(data))}, rever até {f(v)}. '+' '.join(f'<{u}>' for u in links)
    if v<H: venc.append(t)
    elif (v-H).days<=7: perto.append(t)
for i in J('informacoes'): olha(i['tema'],i['revisado_em'],i['validade_dias'],[x['url'] for x in i['fontes'] if x['url'].startswith('http')])
for e in J('estados'):
    if e['vacina']: olha(f'Vacina {e["em"]} {e["nome"]}',e['vacina']['data'],30,[e['vacina']['url']])
    if e['teste']: olha(f'Teste {e["em"]} {e["nome"]}',e['teste']['data'],30,[e['teste']['url']])
    if e['secretaria']: urls.setdefault(e['secretaria']['url'],f'Casos em {e["nome"]}')
    if e['link']: urls.setdefault(e['link']['url'],f'Fonte de {e["nome"]}')
sem=[e['nome'] for e in J('estados') if not e['vacina']]
quebr=[]
if '--links' in sys.argv:
    for u,n in urls.items():
        try: urllib.request.urlopen(urllib.request.Request(u.split('#')[0],headers={'User-Agent':'Mozilla/5.0 (verificador de links do Mpox Informa)'}),timeout=25).close()
        except urllib.error.HTTPError as x:
            if x.code in (404,410): quebr.append(f'- [ ] **{n}**: página não existe mais ({x.code}). <{u}>')
        except Exception: pass  # site lento ou que recusa robôs não conta como link quebrado
for t,l in (('Prazo vencido',venc),('Vence em até 7 dias',perto),('Links quebrados',quebr)):
    if l: print(f'## {t}\n\n'+'\n'.join(l)+'\n')
print(f'## Vacina ainda sem fonte confirmada\n\n{", ".join(sem)}.\n\nDepois de conferir na fonte, atualize a ficha em `conteudo/` ou o arquivo em `dados/` (valor e data) e rode `python3 tools/construir.py`.')
sys.exit(1 if venc or perto or quebr else 0)
