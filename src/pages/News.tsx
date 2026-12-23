import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'

const CATS = ['PS99 aktualizace', 'Herní předměty', 'Eventy', 'Oznámení', 'Komunita']
type Post = { id: number; category: string; title: string; body: string; created_at: string }

export default function News() {
  const [posts, setPosts] = useState<Post[]>([])
  const [cat, setCat] = useState('')
  const [state, setState] = useState(supabase ? 'Načítám…' : 'Novinky nejsou připojené. Doplň Supabase údaje do .env.')

  useEffect(() => {
    supabase?.from('news').select('*').order('created_at', { ascending: false }).limit(50).then(({ data, error }) => {
      setPosts(data ?? [])
      setState(error ? 'Nepodařilo se načíst. Spustil jsi part6.sql?' : '')
    })
  }, [])
  const shown = posts.filter((p) => !cat || p.category === cat)

  return (
    <section className="mx-auto max-w-3xl space-y-4 px-4 py-10">
      <h1 className="text-3xl">Novinky</h1>
      <select aria-label="Kategorie" value={cat} onChange={(e) => setCat(e.target.value)} className="field">
        <option value="">Všechny kategorie</option>
        {CATS.map((c) => <option key={c}>{c}</option>)}
      </select>
      <p role="status">{state || (shown.length ? '' : 'V této kategorii zatím nic není.')}</p>
      {shown.map((p) => (
        <article key={p.id} className="glass p-6">
          <p className="text-sm text-neon">{p.category}, {new Date(p.created_at).toLocaleDateString('cs-CZ')}</p>
          <h2 className="my-2 text-xl">{p.title}</h2>
          <p className="whitespace-pre-line">{p.body}</p>
        </article>
      ))}
    </section>
  )
}
