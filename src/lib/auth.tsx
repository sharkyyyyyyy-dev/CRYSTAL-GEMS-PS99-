import { createContext, useCallback, useContext, useEffect, useState, ReactNode } from 'react'
import type { Session } from '@supabase/supabase-js'
import { supabase } from './supabase'

export type Profile = { id: string; username: string; avatar_path: string | null; xp: number; coins: number; role: string; created_at: string; streak: number }
type Auth = { session: Session | null; profile: Profile | null; loading: boolean; refresh: () => Promise<void> }
const Ctx = createContext<Auth>({ session: null, profile: null, loading: true, refresh: async () => {} })
export const useAuth = () => useContext(Ctx)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null)
  const [profile, setProfile] = useState<Profile | null>(null)
  const [loading, setLoading] = useState(!!supabase)
  const uid = session?.user.id

  useEffect(() => {
    if (!supabase) return
    const { data } = supabase.auth.onAuthStateChange((_e, s) => {
      setSession(s)
      if (!s) { setProfile(null); setLoading(false) }
    })
    return () => data.subscription.unsubscribe()
  }, [])

  const refresh = useCallback(async () => {
    if (!supabase || !uid) return
    const { data } = await supabase.from('profiles').select('*').eq('id', uid).single()
    setProfile(data)
    setLoading(false)
  }, [uid])
  useEffect(() => { refresh() }, [refresh])

  return <Ctx.Provider value={{ session, profile, loading, refresh }}>{children}</Ctx.Provider>
}
