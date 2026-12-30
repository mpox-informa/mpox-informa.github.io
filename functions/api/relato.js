// Relatos sobre os locais: só a opção escolhida, o local e o dia. Nada sobre quem enviou.
import { LOCAIS, REVISTOS } from '../_locais.js'
const TIPOS = ['tinha', 'nao', 'agenda', 'telefone', 'endereco']
const DIAS = 30       // depois disso o relato é apagado (com mais de 7 dias, o site avisa que é antigo)
const MINIMO = 2      // só aparece no site quando há dois relatos iguais; daí em diante, mostra também os que dizem o contrário
const TETO = 15       // por local, opção e dia
const TETO_DIA = 1500 // no site todo, por dia
const dia = (menos = 0) => new Date(Date.now() - 3 * 3600e3 - menos * 864e5).toISOString().slice(0, 10)
const TABELA = 'CREATE TABLE IF NOT EXISTS relato (dia TEXT, local TEXT, tipo TEXT, n INTEGER NOT NULL DEFAULT 0, PRIMARY KEY (dia, local, tipo))'
async function comTabela(db, faz) {
  try { return await faz() } catch (e) {
    if (!/no such table/i.test(String(e))) throw e
    await db.prepare(TABELA).run(); return faz()
  }
}
const json = (x, status = 200, h = {}) => new Response(JSON.stringify(x), { status, headers: { 'content-type': 'application/json; charset=utf-8', ...h } })

export async function onRequestPost({ request, env }) {
  if (!env.DB) return json({ ok: false }, 503)
  const o = request.headers.get('origin')
  if (!o || new URL(o).host !== new URL(request.url).host) return json({ ok: false }, 403)
  let b; try { const t = await request.text(); if (t.length > 300) return json({ ok: false }, 400); b = JSON.parse(t) } catch { return json({ ok: false }, 400) }
  if (!LOCAIS.includes(b?.local) || !TIPOS.includes(b?.tipo)) return json({ ok: false }, 400)
  const tipo = b.tipo + (b.tel === 1 && b.tipo !== 'telefone' && b.tipo !== 'endereco' ? ':tel' : '') // soube por telefone
  try {
    await comTabela(env.DB, async () => {
      const s = await env.DB.prepare('SELECT COALESCE(SUM(n), 0) t FROM relato WHERE dia = ?').bind(dia()).first()
      await env.DB.prepare('DELETE FROM relato WHERE dia <= ?').bind(dia(DIAS)).run() // passou do prazo, apaga
      if (s.t >= TETO_DIA) return
      await env.DB.prepare('INSERT INTO relato (dia, local, tipo, n) VALUES (?, ?, ?, 1) ON CONFLICT (dia, local, tipo) DO UPDATE SET n = MIN(n + 1, ?)').bind(dia(), b.local, tipo, TETO).run()
    })
    return json({ ok: true })
  } catch { return json({ ok: false }, 503) }
}

export async function onRequestGet({ request, env }) {
  if (!env.DB) return json({ ligado: false })
  const min = new URL(request.url).searchParams.has('equipe') ? 1 : MINIMO
  try {
    const r = await comTabela(env.DB, () => env.DB.prepare('SELECT dia, local, tipo, n FROM relato WHERE dia > ? ORDER BY dia').bind(dia(DIAS)).all())
    const x = {}
    for (const { dia: d, local, tipo, n } of r.results) {
      if (REVISTOS[local] && d <= REVISTOS[local]) continue  // a equipe já conferiu depois deste relato
      const [k, tel] = tipo.split(':'); const t = ((x[local] ??= {})[k] ??= { n: 0, tel: 0, ult: d }); t.n += n; if (tel) t.tel += n; t.ult = d
    }
    for (const l in x) if (!Object.values(x[l]).some(t => t.n >= min)) delete x[l]
    return json({ ligado: true, hoje: dia(), locais: x }, 200, { 'cache-control': 'no-store' })
  } catch { return json({ ligado: false }) }
}
