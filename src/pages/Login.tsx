import { FormEvent, useState } from 'react'
import { Navigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useAuth } from '../lib/auth'

export default function Login() {
  const { session } = useAuth()
  const [register, setRegister] = useState(false)
  const [msg, setMsg] = useState('')
  const [busy, setBusy] = useState(false)
  if (session) return <Navigate to="/profile" replace />

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (!supabase) return setMsg('Chybí nastavení Supabase v souboru .env.')
    const f = new FormData(e.currentTarget)
    const email = String(f.get('email')), password = String(f.get('password'))
    setBusy(true); setMsg('')
    const { data, error } = register
      ? await supabase.auth.signUp({ email, password, options: { data: { username: String(f.get('username')) }, emailRedirectTo: `${location.origin}/profile` } })
      : await supabase.auth.signInWithPassword({ email, password })
    setBusy(false)
    if (error) setMsg(register ? `Registrace se nepovedla. Jméno už může být obsazené. (${error.message})` : 'Přihlášení se nepovedlo. Zkontroluj e-mail, heslo a potvrzení účtu.')
    else if (register && !data.session) setMsg('Poslali jsme ti e-mail. Potvrď ho a pak se přihlas.')
  }

  return (
    <section className="mx-auto max-w-md px-4 py-16">
      <form onSubmit={submit} className="glass space-y-4 p-6">
        <h1 className="text-2xl">{register ? 'Vytvořit účet' : 'Přihlášení'}</h1>
        {register && <label className="block">Uživatelské jméno<input name="username" required pattern="[A-Za-z0-9_]{3,20}" title="3–20 znaků: písmena, čísla, _" className="field" /></label>}
        <label className="block">E-mail<input name="email" type="email" required autoComplete="email" className="field" /></label>
        <label className="block">Heslo<input name="password" type="password" required minLength={8} autoComplete={register ? 'new-password' : 'current-password'} className="field" /></label>
        <p className="text-sm text-gold">Nikdy sem nezadávej heslo k Robloxu.</p>
        <button disabled={busy} className="btn-primary w-full disabled:opacity-50">{register ? 'Vytvořit účet' : 'Přihlásit se'}</button>
        <p role="status">{msg}</p>
        <button type="button" onClick={() => { setRegister(!register); setMsg('') }} className="text-neon">{register ? 'Už účet mám' : 'Chci si vytvořit účet'}</button>
      </form>
    </section>
  )
}
