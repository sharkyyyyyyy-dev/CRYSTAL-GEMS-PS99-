import { FormEvent, useCallback, useEffect, useState } from 'react'
import { Navigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useAuth } from '../lib/auth'

const CATS = ['PS99 aktualizace', 'Herní předměty', 'Eventy', 'Oznámení', 'Komunita']

export default function Admin() {
  const { profile, loading } = useAuth()
  const [q, setQ] = useState('')
  const [d, setD] = useState<any>({ users: [], reports: [], audit: [], news: [], total: 0, banned: 0 })
  const [msg, setMsg] = useState('')
  const admin = profile?.role === 'admin'
  const staff = admin || profile?.role === 'moderator'

  const load = useCallback(async () => {
    if (!supabase || !staff) return
    const count = () => supabase!.from('profiles').select('*', { count: 'exact', head: true })
    const [users, total, banned, reports, audit, news] = await Promise.all([
      supabase.from('profiles').select('*').ilike('username', `%${q}%`).limit(20),
      count(), count().eq('banned', true),
      supabase.from('reports').select('*, reporter:profiles!reports_reporter_fkey(username), target:profiles!reports_target_fkey(username)').eq('closed', false),
      supabase.from('audit_log').select('*, profiles(username)').order('id', { ascending: false }).limit(30),
      supabase.from('news').select('id,title').order('id', { ascending: false }).limit(10),
    ])
    setD({ users: users.data ?? [], total: total.count, banned: banned.count, reports: reports.data ?? [], audit: audit.data ?? [], news: news.data ?? [] })
  }, [q, staff])
  useEffect(() => { load() }, [load])

  if (loading) return <p className="p-16 text-center">Načítám…</p>
  if (!staff || !supabase) return <Navigate to="/" replace />

  async function done(req: PromiseLike<{ error: { message: string } | null }>) {
    const { error } = await req
    setMsg(error ? error.message : 'Uloženo.')
    load()
  }
  const act = (a: string, target: string | null, val: string | null = null) => done(supabase!.rpc('admin_action', { act: a, target, val }))
  const ask = (a: string, id: string, label: string) => {
    const val = window.prompt(label)
    if (val) act(a, id, val)
  }
  function publish(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = e.currentTarget
    done(supabase!.from('news').insert(Object.fromEntries(new FormData(form))).then((r) => { if (!r.error) form.reset(); return r }))
  }
  const btn = 'rounded-lg bg-white/10 px-3 py-1 text-sm'

  return (
    <section className="mx-auto max-w-4xl space-y-6 px-4 py-10">
      <h1 className="text-3xl">{admin ? 'Admin panel' : 'Moderace'}</h1>
      <div className="glass grid grid-cols-3 p-4 text-center">
        <div><b className="text-2xl text-neon">{d.total}</b><br />Uživatelů</div>
        <div><b className="text-2xl text-neon">{d.reports.length}</b><br />Otevřených reportů</div>
        <div><b className="text-2xl text-neon">{d.banned}</b><br />Zablokovaných</div>
      </div>
      <p role="status" className="text-gold">{msg}</p>

      <div className="glass space-y-3 p-5">
        <h2 className="text-xl">Uživatelé</h2>
        <input aria-label="Hledat uživatele" placeholder="Hledat uživatele" value={q} onChange={(e) => setQ(e.target.value)} className="field" />
        {d.users.map((u: any) => (
          <div key={u.id} className="flex flex-wrap items-center gap-2 border-b border-white/10 py-2">
            <span className="flex-1">{u.username} ({u.role}{u.banned ? ', ban' : ''}), {u.xp} XP</span>
            <button className={btn} onClick={() => act(u.banned ? 'unban' : 'ban', u.id)}>{u.banned ? 'Odblokovat' : 'Zablokovat'}</button>
            {admin && <>
              <button className={btn} onClick={() => ask('xp', u.id, 'Kolik XP přidat/ubrat?')}>XP</button>
              <button className={btn} onClick={() => ask('coins', u.id, 'Kolik coinů přidat/ubrat?')}>Coiny</button>
              <button className={btn} onClick={() => ask('badge', u.id, 'Název odznaku')}>Odznak</button>
              <button className={btn} onClick={() => ask('role', u.id, 'Role: user, moderator, admin')}>Role</button>
            </>}
          </div>
        ))}
      </div>

      <div className="glass space-y-3 p-5">
        <h2 className="text-xl">Reporty</h2>
        {!d.reports.length && <p>Žádné otevřené reporty.</p>}
        {d.reports.map((r: any) => (
          <div key={r.id} className="border-b border-white/10 py-2">
            <p><b>{r.target?.username}</b> nahlásil {r.reporter?.username}: {r.reason}</p>
            <button className={btn} onClick={() => act('close', null, String(r.id))}>Uzavřít</button>
          </div>
        ))}
      </div>

      {admin && <>
        <form onSubmit={publish} className="glass space-y-3 p-5">
          <h2 className="text-xl">Novinky a eventy</h2>
          <select name="category" aria-label="Kategorie" className="field">{CATS.map((c) => <option key={c}>{c}</option>)}</select>
          <input name="title" placeholder="Nadpis" required minLength={3} maxLength={120} className="field" />
          <textarea name="body" placeholder="Text" required maxLength={5000} rows={4} className="field" />
          <button className="btn-primary">Zveřejnit</button>
          {d.news.map((n: any) => (
            <div key={n.id} className="flex justify-between gap-2"><span>{n.title}</span>
              <button type="button" className={btn} onClick={() => window.confirm('Smazat novinku?') && done(supabase!.from('news').delete().eq('id', n.id))}>Smazat</button></div>
          ))}
        </form>
        <div className="glass p-5">
          <h2 className="mb-3 text-xl">Audit log</h2>
          {d.audit.map((a: any) => <p key={a.id} className="border-b border-white/10 py-1 text-sm">{new Date(a.created_at).toLocaleString('cs-CZ')}, {a.profiles?.username}: {a.action}</p>)}
        </div>
      </>}
    </section>
  )
}
