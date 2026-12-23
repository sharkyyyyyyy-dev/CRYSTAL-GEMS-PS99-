import { ChangeEvent, FormEvent, useEffect, useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { supabase } from '../lib/supabase'
import { useAuth } from '../lib/auth'

type Activity = { id: number; text: string; xp: number; created_at: string }

export default function Profile() {
  const { session, profile, loading, refresh } = useAuth()
  const [history, setHistory] = useState<Activity[]>([])
  const [msg, setMsg] = useState('')

  useEffect(() => {
    if (supabase && session) supabase.from('activities').select('*').order('created_at', { ascending: false }).limit(20)
      .then(({ data }) => setHistory(data ?? []))
  }, [session])

  if (loading) return <p className="p-16 text-center">Načítám…</p>
  if (!session) return <Navigate to="/login" replace />
  if (!profile || !supabase) return <p className="p-16 text-center">Načítám profil… Pokud to trvá dlouho, obnov stránku.</p>
  const db = supabase

  const level = Math.floor(Math.sqrt(profile.xp / 100)) + 1
  const from = (level - 1) ** 2 * 100, to = level ** 2 * 100
  const avatar = profile.avatar_path && db.storage.from('avatars').getPublicUrl(profile.avatar_path).data.publicUrl

  async function upload(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    if (file.size > 1048576) return setMsg('Obrázek může mít nejvýš 1 MB.')
    const path = `${profile!.id}/${Date.now()}`
    const up = await db.storage.from('avatars').upload(path, file)
    if (up.error) return setMsg('Nahrání se nepovedlo. Použij PNG, JPG nebo WebP.')
    const { error } = await db.from('profiles').update({ avatar_path: path }).eq('id', profile!.id)
    if (error) return setMsg('Avatar se nepodařilo uložit.')
    if (profile!.avatar_path) await db.storage.from('avatars').remove([profile!.avatar_path])
    await refresh(); setMsg('Avatar uložen.')
  }

  async function rename(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const username = String(new FormData(e.currentTarget).get('username'))
    const { error } = await db.from('profiles').update({ username }).eq('id', profile!.id)
    if (!error) await refresh()
    setMsg(error ? 'Jméno je obsazené nebo neplatné.' : 'Jméno uloženo.')
  }

  return (
    <section className="mx-auto max-w-3xl space-y-6 px-4 py-10">
      <div className="glass flex flex-wrap items-center gap-5 p-6">
        <label className="cursor-pointer text-center">
          {avatar ? <img src={avatar} alt="Tvůj avatar" className="h-24 w-24 rounded-full object-cover" />
            : <span className="flex h-24 w-24 items-center justify-center rounded-full bg-violet/30 text-4xl">🐾</span>}
          <span className="text-sm text-neon">Změnit avatar</span>
          <input type="file" accept="image/png,image/jpeg,image/webp" onChange={upload} className="sr-only" />
        </label>
        <div className="min-w-48 flex-1">
          <h1 className="break-all text-2xl">{profile.username}</h1>
          <p>Úroveň {level}, {profile.xp} XP</p>
          <div className="mt-2 h-3 overflow-hidden rounded-full bg-white/10">
            <motion.div initial={{ width: 0 }} animate={{ width: `${((profile.xp - from) / (to - from)) * 100}%` }} className="h-full bg-gradient-to-r from-violet to-neon" />
          </div>
          <p className="mt-1 text-sm">Do další úrovně: {to - profile.xp} XP</p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 text-center">
        <div className="glass p-4"><b className="text-2xl text-gold">{profile.coins}</b><br />Coiny</div>
        <div className="glass p-4"><b className="text-2xl text-neon">{new Date(profile.created_at).toLocaleDateString('cs-CZ')}</b><br />Členem od</div>
      </div>

      <form onSubmit={rename} className="glass flex flex-wrap items-end gap-3 p-6">
        <label className="flex-1">Uživatelské jméno<input key={profile.username} name="username" defaultValue={profile.username} required pattern="[A-Za-z0-9_]{3,20}" className="field" /></label>
        <button className="btn-primary">Uložit jméno</button>
        <p role="status" className="w-full">{msg}</p>
      </form>

      <div className="glass p-6">
        <h2 className="mb-3 text-xl">Historie aktivit</h2>
        {history.length === 0 && <p>Zatím tu nic není.</p>}
        {history.map((a) => <div key={a.id} className="flex justify-between border-b border-white/10 py-2"><span>{a.text}</span><span className="text-neon">+{a.xp} XP</span></div>)}
      </div>

      {profile.role !== 'user' && <Link to="/admin" className="btn-primary mr-3">Admin panel</Link>}
      <button onClick={() => db.auth.signOut()} className="btn-ghost">Odhlásit se</button>
    </section>
  )
}
