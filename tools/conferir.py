#!/usr/bin/env python3
"""Confere os números antes de publicar. Se algo não fecha, a montagem para e o site continua com a última versão boa.
Uso: python3 tools/conferir.py"""
import json,os,glob,sys
from datetime import date,datetime,timedelta,timezone
R=os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..')); J=lambda p:json.load(open(f'{R}/{p}',encoding='utf-8'))
HOJE=(datetime.now(timezone.utc)-timedelta(hours=3)).date()
def conferir():
    E=[]
    def ok(c,m):
        if not c: E.append(m)
    def data(v,onde):
        try: d=date.fromisoformat(v)
        except (TypeError,ValueError): E.append(f'{onde}: data inválida ({v!r}); use AAAA-MM-DD'); return None
        ok(d<=HOJE,f'{onde}: a data {v} está no futuro'); return d
    inteiro=lambda v:type(v) is int and v>=0
    b=J('dados/brasil.json')
    for k in ('confirmados','provaveis','suspeitos','obitos','ano'): ok(inteiro(b.get(k)),f'brasil.json: "{k}" precisa ser número inteiro')
    ate=data(b.get('dados_ate'),'brasil.json, dados_ate'); data(b.get('painel_atualizado'),'brasil.json, painel_atualizado'); lido=data(b.get('lido_em'),'brasil.json, lido_em')
    ini=data(b.get('semana_1'),'brasil.json, semana_1'); S=b.get('semanas') or []
    ok(S and all(map(inteiro,S)),'brasil.json: "semanas" precisa ter só números inteiros')
    if not E:
        ok(sum(S)==b['confirmados']+b['provaveis'],f'brasil.json: a soma das semanas ({sum(S)}) precisa ser igual a confirmados + prováveis ({b["confirmados"]+b["provaveis"]})')
        ok(ini.weekday()==6,'brasil.json: "semana_1" precisa ser um domingo'); ok(ini+timedelta(7*(len(S)-1))<=ate,'brasil.json: há mais semanas do que o período dos dados')
        ok(lido>=ate,'brasil.json: "lido_em" é anterior a "dados_ate"')
        U=[json.load(open(f,encoding='utf-8')) for f in glob.glob(f'{R}/conteudo/estados/*.json')]; ok(len(U)==27,f'conteudo/estados: há {len(U)} fichas, precisa haver 27')
        ok(all(inteiro(u.get('ministerio')) for u in U),'conteudo/estados: "ministerio" precisa ser número inteiro em todas as fichas')
        if not E:
            t=sum(u['ministerio'] for u in U); T=b['confirmados']+b['provaveis']
            ok(T*.95<=t<=T,f'conteudo/estados: a soma dos casos dos estados ({t}) não combina com o total do país ({T}). Atualize os dois no mesmo dia')
    for a,v in b['perfil']['itens']: ok(0<=v<=100,f'brasil.json, perfil: "{a}" com porcentagem impossível')
    v=J('dados/vacinometro.json'); A,N=v['aplicadas'],v['enviadas']; data(v.get('ate'),'vacinometro.json, ate')
    ok(sum(A['por_mes'])==A['ano'],f'vacinometro.json: a soma dos meses ({sum(A["por_mes"])}) precisa ser igual às doses do ano ({A["ano"]})')
    ok(1<=len(A['por_mes'])<=12,'vacinometro.json: "por_mes" precisa ter de 1 a 12 números')
    for n,x in (('aplicadas',A),('enviadas',N)):
        ok(len(x['uf'])==27,f'vacinometro.json, {n}: precisa haver 27 estados'); ok(sum(x['uf'].values())==x['ano'],f'vacinometro.json, {n}: a soma dos estados ({sum(x["uf"].values())}) precisa ser igual ao total ({x["ano"]})'); ok(x['desde_2023']>=x['ano'],f'vacinometro.json, {n}: "desde_2023" é menor que o ano')
    ok(A['primeira']+A['segunda']<=A['ano'],'vacinometro.json: primeira + segunda dose passa do total')
    for i in J('dados/informacoes.json'): data(i.get('revisado_em'),f'informacoes.json, {i.get("id")}'); ok(i.get('fontes'),f'informacoes.json, {i.get("id")}: sem fonte')
    return E
if __name__=='__main__':
    e=conferir(); print('\n'.join('ERRO: '+x for x in e) if e else 'Tudo certo com os números.'); sys.exit(1 if e else 0)
