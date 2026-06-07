import { create } from 'zustand'
import type { User, Session } from '@supabase/supabase-js'
import type { Perfil } from '../types/database'

interface AuthState {
  session:  Session | null
  user:     User    | null
  perfil:   Perfil  | null
  loading:  boolean
  setSession: (s: Session | null) => void
  setPerfil:  (p: Perfil  | null) => void
  setLoading: (v: boolean)        => void
}

export const useAuthStore = create<AuthState>((set) => ({
  session:  null,
  user:     null,
  perfil:   null,
  loading:  true,
  setSession: (session) => set({ session, user: session?.user ?? null }),
  setPerfil:  (perfil)  => set({ perfil }),
  setLoading: (loading) => set({ loading }),
}))
