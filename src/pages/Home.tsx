import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useEffect, useState } from 'react'
import { DISCORD_URL } from '../config'
import { supabase } from '../lib/supabase'

// Ukázková data, v dalších částech je nahradí Supabase
const PETS = [
  { name: 'Mlhovinový kocour', icon: '🐱', rarity: 'Huge', color: 'from-violet to-azure' },
  { name: 'Kometový drak', icon: '🐲', rarity: 'Titanic', color: 'from-gold to-violet' },
  { name: 'Neonový pes', icon: '🐶', rarity: 'Exclusive', color: 'from-azure to-neon' },
]
const STATS = [['Uživatelé', 'users'], ['Peti v katalogu', 'pets'], ['Udělené odznaky', 'badges']]
const NEWS = [
  ['Spouštíme PetNova', 'První verze webu je na světě.'],
  ['Denní odměny', 'Připravujeme streaky, XP a odznaky.'],
  ['Žebříčky', 'Porovnej se s ostatními sběrateli.'],
]
const GAMES = [['🎡', 'Lucky Wheel'], ['❓', 'Pet Quiz'], ['🎁', 'Denní odměny'], ['🏆', 'Achievementy']]

export default function Home() {
  const [stats, setStats] = useState<Record<string, number>>({})
  useEffect(() => {
    supabase?.rpc('platform_stats').then(({ data }) => setStats(data?.[0] ?? {}))
  }, [])
  return (
    <div className="mx-auto max-w-6xl space-y-20 px-4">
      <section className="relative grid items-center gap-10 py-14 md:grid-cols-2">
        <div className="pointer-events-none absolute -top-20 left-1/4 h-80 w-80 rounded-full bg-violet/30 blur-[110px]" />
        <div className="relative">
          <h1 className="text-4xl font-extrabold leading-tight sm:text-6xl">PetNova</h1>
          <p className="mt-4 max-w-md text-xl">Sbírej, porovnávej a chlub se svou kolekcí. Zdarma a bez sázek.</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/pets" className="btn-primary">Prozkoumat pety</Link>
            <a href={DISCORD_URL} target="_blank" rel="noreferrer" className="btn-ghost">Připojit se na Discord</a>
          </div>
        </div>
        {/* Vějíř karet: po najetí se karta zvedne */}
        <div className="relative flex h-72 items-center justify-center">
          {PETS.map((p, i) => (
            <motion.div key={p.name} initial={{ rotate: 0, x: 0 }} animate={{ rotate: (i - 1) * 12, x: (i - 1) * 90 }}
              whileHover={{ y: -24, rotate: 0, zIndex: 20 }} style={{ zIndex: i === 1 ? 10 : 1 }}
              className={`absolute h-56 w-36 rounded-3xl bg-gradient-to-b p-[2px] shadow-2xl sm:w-44 ${p.color}`}>
              <div className="flex h-full flex-col items-center justify-center rounded-[22px] bg-void/90 p-3 text-center">
                <span className="text-6xl">{p.icon}</span>
                <b className="mt-4 text-white">{p.name}</b>
                <span className="text-sm text-gold">{p.rarity}</span>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      <section className="glass grid grid-cols-3 p-5 text-center">
        {STATS.map(([label, key]) => <div key={label}><div className="font-display text-2xl text-neon">{stats[key] ?? '—'}</div><div className="text-sm">{label}</div></div>)}
      </section>

      <section>
        <h2 className="mb-6 text-2xl">Nejnovější novinky</h2>
        <div className="grid gap-4 md:grid-cols-3">
          {NEWS.map(([t, d]) => <Link key={t} to="/news" className="glass p-6 transition hover:border-neon/50"><h3 className="mb-2">{t}</h3><p>{d}</p></Link>)}
        </div>
      </section>

      <section>
        <h2 className="mb-6 text-2xl">Oblíbené aktivity</h2>
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          {GAMES.map(([i, t]) => <Link key={t} to="/games" className="glass p-6 text-center transition hover:-translate-y-1"><div className="text-4xl">{i}</div><div className="mt-3 font-semibold">{t}</div></Link>)}
        </div>
      </section>

      <section className="glass bg-gradient-to-r from-violet/20 to-azure/20 p-8 text-center">
        <h2 className="text-2xl">Komunita</h2>
        <p className="mx-auto my-4 max-w-lg">Hledej parťáky na eventy, ukazuj své pety a sleduj oznámení na Discordu.</p>
        <a href={DISCORD_URL} target="_blank" rel="noreferrer" className="btn-primary">Připojit se na Discord</a>
      </section>
    </div>
  )
}
