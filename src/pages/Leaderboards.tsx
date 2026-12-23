import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'

const TABS = [['users', 'Uživatelé', 'XP'], ['collectors', 'Sběratelé', 'petů'], ['achievements', 'Achievementy', 'odznaků'], ['weekly', 'Tento týden', 'XP'], ['monthly', 'Tento měsíc', 'XP']]
type Row = { username: string; score: number }

export default function Leaderboards() {
  const [tab, setTab] = useState(TABS[0])
  const [rows, setRows] = useState<Row[]>([])
  const [state, setState] = useState('')

  useEffect(() => {
    if (!supabase) return setState('Žebříčky nejsou připojené. Doplň Supabase údaje do .env.')
    let active = true
    setRows([]); setState('Načítám…')
    supabase.rpc('leaderboard', { kind: tab[0] }).then(({ data, error }) => {
      if (!active) return
      setRows(data ?? [])
      setState(error ? 'Nepodařilo se načíst. Spustil jsi part6.sql?' : data?.length ? '' : 'Zatím tu nikdo není. Buď první.')
    })
    return () => { active = false }
  }, [tab])

  async function report(name: string) {
    const reason = window.prompt(`Proč hlásíš uživatele ${name}?`)
    if (!reason || !supabase) return
    const { error } = await supabase.rpc('report_user', { name, reason })
    window.alert(error ? error.message : 'Díky, nahlášeno.')
  }

  return (
    <section className="mx-auto max-w-2xl px-4 py-10">
      <h1 className="text-3xl">Žebříčky</h1>
      <div className="my-6 flex flex-wrap gap-2">
        {TABS.map((t) => <button key={t[0]} onClick={() => setTab(t)} aria-pressed={tab === t} className={`rounded-xl px-4 py-2 ${tab === t ? 'bg-violet text-white' : 'bg-white/10'}`}>{t[1]}</button>)}
      </div>
      <p role="status">{state}</p>
      <ol className="space-y-2">
        {rows.map((r, i) => (
          <li key={r.username} className="glass flex items-center gap-4 px-5 py-3">
            <span className="w-8 font-display text-gold">{['🥇', '🥈', '🥉'][i] ?? i + 1}</span>
            <span className="min-w-0 flex-1 break-all">{r.username}</span>
            <b className="text-neon">{r.score} {tab[2]}</b>
            <button onClick={() => report(r.username)} aria-label={`Nahlásit ${r.username}`}>🚩</button>
          </li>
        ))}
      </ol>
    </section>
  )
}
