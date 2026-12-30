// Contador de acessos. Guarda só totais por dia: nada de IP, cookie, aparelho ou o que a pessoa marcou.
import { PAGINAS } from '../_paginas.js'
const CLIQUES = ['pesquisa', 'whatsapp', 'ligar', 'mapa']
const hoje = () => new Date(Date.now() - 3 * 3600e3).toISOString().slice(0, 10)
const TABELA = 'CREATE TABLE IF NOT EXISTS contagem (dia TEXT, tipo TEXT, nome TEXT, n INTEGER NOT NULL DEFAULT 0, PRIMARY KEY (dia, tipo, nome))'
async function comTabela(db, faz) {
  try { return await faz() } catch (e) {
    if (!/no such table/i.test(String(e))) throw e
    await db.prepare(TABELA).run(); return faz()
  }
}
const json = (x, h = {}) => new Response(JSON.stringify(x), { headers: { 'content-type': 'application/json; charset=utf-8', ...h } })

export async function onRequestPost({ request, env }) {
  const nada = new Response(null, { status: 204 })
  const o = request.headers.get('origin')
  if (!env.DB || (o && new URL(o).host !== new URL(request.url).host)) return nada
  let b; try { const t = await request.text(); if (t.length > 200) return nada; b = JSON.parse(t) } catch { return nada }
  const L = []
  if (PAGINAS.includes(b.p)) { L.push(['pagina', b.p]); if (b.v === 1) L.push(['visita', 'site']) }
  if (CLIQUES.includes(b.c)) L.push(['clique', b.c])
  if (!L.length) return nada
  const q = 'INSERT INTO contagem (dia, tipo, nome, n) VALUES (?, ?, ?, 1) ON CONFLICT (dia, tipo, nome) DO UPDATE SET n = n + 1'
  try { await comTabela(env.DB, () => env.DB.batch(L.map(([t, n]) => env.DB.prepare(q).bind(hoje(), t, n)))) } catch { /* o site segue mesmo sem contar */ }
  return nada
}

export async function onRequestGet({ env }) {
  if (!env.DB) return json({ ligado: false })
  try {
    const mes = new Date(Date.now() - 3 * 3600e3 - 29 * 864e5).toISOString().slice(0, 10)
    const [t, d, i] = await comTabela(env.DB, () => env.DB.batch([
      env.DB.prepare('SELECT tipo, nome, SUM(n) total, SUM(CASE WHEN dia >= ? THEN n ELSE 0 END) mes, SUM(CASE WHEN dia = ? THEN n ELSE 0 END) hoje FROM contagem GROUP BY tipo, nome ORDER BY total DESC').bind(mes, hoje()),
      env.DB.prepare("SELECT dia, n FROM contagem WHERE tipo = 'visita' AND dia >= ? ORDER BY dia").bind(mes),
      env.DB.prepare('SELECT MIN(dia) desde FROM contagem')
    ]))
    const g = k => t.results.filter(r => r.tipo === k).map(({ nome, total, mes, hoje }) => ({ nome, total, mes, hoje }))
    return json({ ligado: true, desde: i.results[0]?.desde || null, visitas: g('visita')[0] || { total: 0, mes: 0, hoje: 0 }, cliques: g('clique'), paginas: g('pagina'), dias: d.results }, { 'cache-control': 'public, max-age=60' })
  } catch { return json({ ligado: false }) }
}
