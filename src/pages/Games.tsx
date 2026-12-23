import { FormEvent, useCallback, useEffect, useState } from 'react'
import { Navigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { supabase } from '../lib/supabase'
import { useAuth } from '../lib/auth'

type Q = { id: number; question: string; options: string[] }
type Item = { item: string; kind: string }
const WHEELS = {
  lucky: { title: 'Lucky Wheel', prizes: ['10 XP', '20 coinů', '25 XP', '40 coinů', '50 XP', '80 coinů'] },
  cosmetic: { title: 'Daily Spin', prizes: ['👑', '🕶️', '🌈', '⭐', '🎩', '🦋'] },
}
const CHALLENGES = [
  ['today', 'Denní výzva', 'Vyber denní odměnu a dokonči kvíz. 40 coinů'],
  ['collector', 'Sběratel', 'Měj v kolekci 5 petů. 100 coinů'],
  ['fan', 'Fanoušek', 'Označ 3 oblíbené pety. 50 coinů'],
]

function Wheel({ id, onDone }: { id: keyof typeof WHEELS; onDone: () => void }) {
  const { title, prizes } = WHEELS[id]
  const [angle, setAngle] = useState(0)
  const [msg, setMsg] = useState('')
  const [busy, setBusy] = useState(false)
  async function spin() {
    setBusy(true); setMsg('')
    const { data, error } = await supabase!.rpc('spin', { wheel: id })
    if (error) { setBusy(false); return setMsg(error.message) }
    setAngle(1800 - (data * 60 + 30))
    setTimeout(() => { setMsg(`Výhra: ${prizes[data]}`); setBusy(false); onDone() }, 3000)
  }
  return (
    <div className="glass p-5 text-center">
      <h2 className="text-xl">{title}</h2>
      <div className="relative mx-auto my-4 h-56 w-56">
        <span className="absolute -top-3 left-1/2 z-10 -translate-x-1/2 text-neon">▼</span>
        <motion.div animate={{ rotate: angle }} transition={{ duration: 3, ease: 'easeOut' }} className="relative h-full w-full rounded-full border-2 border-neon"
          style={{ background: 'conic-gradient(#8b5cf6 0 60deg,#1e1b4b 0 120deg,#3b82f6 0 180deg,#1e1b4b 0 240deg,#6d28d9 0 300deg,#1e3a8a 0)' }}>
          {prizes.map((p, i) => (
            <span key={p} className="absolute inset-0 pt-5 text-sm font-semibold text-white" style={{ transform: `rotate(${i * 60 + 30}deg)` }}>{p}</span>
          ))}
        </motion.div>
      </div>
      <button onClick={spin} disabled={busy} className="btn-primary disabled:opacity-50">Zatočit zdarma</button>
      <p role="status" className="mt-3">{msg}</p>
    </div>
  )
}

export default function Games() {
  const { session, profile, loading, refresh } = useAuth()
  const [quiz, setQuiz] = useState<Q[]>([])
  const [items, setItems] = useState<Item[]>([])
  const [msg, setMsg] = useState<Record<string, string>>({})
  const uid = session?.user.id

  const load = useCallback(() => {
    refresh()
    supabase?.from('user_items').select('item,kind').then(({ data }) => setItems(data ?? []))
  }, [refresh])

  useEffect(() => {
    if (!uid) return
    load()
    supabase?.rpc('get_quiz').then(({ data, error }) => error ? setMsg({ quiz: 'Kvíz se nenačetl. Spustil jsi part4.sql?' }) : setQuiz(data ?? []))
  }, [uid, load])

  if (loading) return <p className="p-16 text-center">Načítám…</p>
  if (!session || !supabase) return <Navigate to="/login" replace />

  async function call(key: string, fn: string, args?: object) {
    const { data, error } = await supabase!.rpc(fn, args)
    setMsg((m) => ({ ...m, [key]: error ? error.message : data }))
    if (!error) load()
  }
  function sendQuiz(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    call('quiz', 'submit_quiz', { answers: Object.fromEntries(new FormData(e.currentTarget)) })
  }

  return (
    <section className="mx-auto max-w-4xl space-y-6 px-4 py-10">
      <h1 className="text-3xl">Minihry a odměny</h1>
      <p>Vše je zdarma, bez vkladů a sázek. Coiny nemají peněžní hodnotu.</p>

      <div className="glass p-6 text-center">
        <h2 className="text-xl">Denní odměna</h2>
        <p className="my-3">Poslední streak: {profile?.streak ?? 0} 🔥</p>
        <button onClick={() => call('daily', 'claim_daily')} className="btn-primary">Vybrat odměnu</button>
        <p role="status" className="mt-3">{msg.daily}</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Wheel id="lucky" onDone={load} />
        <Wheel id="cosmetic" onDone={load} />
      </div>

      <form onSubmit={sendQuiz} className="glass space-y-4 p-6">
        <h2 className="text-xl">Pet Quiz</h2>
        {quiz.map((q) => (
          <fieldset key={q.id}>
            <legend className="font-semibold">{q.question}</legend>
            {q.options.map((o, i) => <label key={o} className="block py-1"><input type="radio" name={String(q.id)} value={i} required className="mr-2" />{o}</label>)}
          </fieldset>
        ))}
        <button disabled={!quiz.length} className="btn-primary">Odeslat odpovědi</button>
        <p role="status">{msg.quiz}</p>
      </form>

      <div className="glass space-y-4 p-6">
        <h2 className="text-xl">Výzvy a achievementy</h2>
        {CHALLENGES.map(([id, name, desc]) => (
          <div key={id} className="flex flex-wrap items-center justify-between gap-2">
            <div><b>{name}</b><p className="text-sm">{desc}</p></div>
            <button onClick={() => call(id, 'claim_challenge', { c: id })} className="btn-ghost !py-2">Vyzvednout</button>
            <p role="status" className="w-full text-sm text-neon">{msg[id]}</p>
          </div>
        ))}
      </div>

      <div className="glass p-6">
        <h2 className="mb-3 text-xl">Tvoje odznaky a kosmetika</h2>
        {!items.length && <p>Zatím nic. Začni denní odměnou.</p>}
        <div className="flex flex-wrap gap-2">{items.map((i) => <span key={i.item} className="rounded-xl bg-white/10 px-3 py-2">{i.item}</span>)}</div>
      </div>
    </section>
  )
}
