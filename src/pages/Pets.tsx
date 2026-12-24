import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { supabase } from '../lib/supabase'
import { useAuth } from '../lib/auth'

type Pet = { id: number; name: string; icon: string; rarity: string; description: string }
type Mine = Record<number, { owned: boolean; favorite: boolean }>
const RARITY: Record<string, string> = {
  Common: 'from-slate-500 to-slate-700', Rare: 'from-azure to-neon', Exclusive: 'from-violet to-azure',
  Huge: 'from-violet to-pink-500', Titanic: 'from-gold to-violet',
}

export default function Pets() {
  const { session } = useAuth()
  const navigate = useNavigate()
  const [pets, setPets] = useState<Pet[]>([])
  const [mine, setMine] = useState<Mine>({})
  const [q, setQ] = useState('')
  const [rarity, setRarity] = useState('')
  const [view, setView] = useState('all')
  const [state, setState] = useState(supabase ? 'Načítám pety…' : 'Katalog není připojený. Doplň Supabase údaje do .env.')
  const uid = session?.user.id

  useEffect(() => {
    supabase?.from('pets').select('*').order('id').then(({ data, error }) => {
      setPets(data ?? [])
      setState(error ? 'Katalog se nepodařilo načíst. Spustil jsi part3.sql?' : '')
    })
  }, [])

  useEffect(() => {
    setMine({})
    if (!uid) return setView('all')
    supabase?.from('user_pets').select('*').then(({ data }) =>
      setMine(Object.fromEntries((data ?? []).map((r) => [r.pet_id, r]))))
  }, [uid])

  async function toggle(id: number, key: 'owned' | 'favorite') {
    if (!uid || !supabase) return navigate('/login')
    const next = { ...(mine[id] ?? { owned: false, favorite: false }) }
    next[key] = !next[key]
    const { error } = await supabase.from('user_pets').upsert({ user_id: uid, pet_id: id, owned: next.owned, favorite: next.favorite })
    if (error) return setState('Změnu se nepodařilo uložit. Zkus to znovu.')
    setState('')
    setMine((m) => ({ ...m, [id]: next }))
  }

  const shown = pets.filter((p) =>
    p.name.toLowerCase().includes(q.trim().toLowerCase()) &&
    (!rarity || p.rarity === rarity) &&
    (view === 'all' || mine[p.id]?.[view as 'owned' | 'favorite']))
  const owned = pets.filter((p) => mine[p.id]?.owned).length

  return (
    <section className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="text-3xl">Peti</h1>
      {session && <p className="mt-2">V kolekci máš {owned} z {pets.length}.</p>}

      <div className="glass my-6 grid gap-3 p-4 sm:grid-cols-3">
        <input aria-label="Hledat peta" placeholder="Hledat peta" value={q} onChange={(e) => setQ(e.target.value)} className="field !mt-0" />
        <select aria-label="Vzácnost" value={rarity} onChange={(e) => setRarity(e.target.value)} className="field !mt-0">
          <option value="">Všechny vzácnosti</option>
          {Object.keys(RARITY).map((r) => <option key={r}>{r}</option>)}
        </select>
        <select aria-label="Zobrazení" value={view} onChange={(e) => setView(e.target.value)} disabled={!session} className="field !mt-0 disabled:opacity-50">
          <option value="all">Celý katalog</option>
          <option value="owned">Moje kolekce</option>
          <option value="favorite">Oblíbení</option>
        </select>
      </div>

      <p role="status">{state}</p>
      {!state && shown.length === 0 && <p>Nic tu není. Zkus jiný filtr, nebo si přidej pety do kolekce.</p>}

      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
        {shown.map((p) => (
          <motion.article layout key={p.id} className={`rounded-3xl bg-gradient-to-b p-[2px] ${RARITY[p.rarity]}`}>
            <div className="flex h-full flex-col items-center rounded-[22px] bg-void/90 p-4 text-center">
              <span className="text-5xl">{p.icon}</span>
              <h2 className="mt-3 text-sm">{p.name}</h2>
              <span className="text-sm text-gold">{p.rarity}</span>
              <p className="my-2 flex-1 text-sm text-slate-400">{p.description}</p>
              <button onClick={() => toggle(p.id, 'owned')} aria-pressed={!!mine[p.id]?.owned} className="w-full rounded-xl border border-neon/40 py-2 text-sm">
                {mine[p.id]?.owned ? '✓ V kolekci' : 'Přidat do kolekce'}
              </button>
              <button onClick={() => toggle(p.id, 'favorite')} aria-pressed={!!mine[p.id]?.favorite} className="mt-2 text-sm text-neon">
                {mine[p.id]?.favorite ? '♥ Oblíbený' : '♡ Do oblíbených'}
              </button>
            </div>
          </motion.article>
        ))}
      </div>
    </section>
  )
}
