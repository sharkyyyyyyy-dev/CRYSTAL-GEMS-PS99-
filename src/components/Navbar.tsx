import { useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import Logo from './Logo'
import { useAuth } from '../lib/auth'
import { NAV } from '../config'

export default function Navbar() {
  const [open, setOpen] = useState(false)
  const { session } = useAuth()
  const links = NAV.map((n) => (
    <NavLink key={n.to} to={n.to} onClick={() => setOpen(false)}
      className={({ isActive }) => `rounded-xl px-3 py-2 transition hover:bg-white/10 ${isActive ? 'text-neon' : ''}`}>
      {n.label}
    </NavLink>
  ))
  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-void/80 backdrop-blur-xl">
      <nav className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <Logo />
        <div className="hidden gap-1 lg:flex">{links}</div>
        <div className="flex items-center gap-2">
          <Link to={session ? '/profile' : '/login'} className="btn-primary !px-4 !py-2">{session ? 'Profil' : 'Přihlásit'}</Link>
          <button className="rounded-xl p-2 text-2xl lg:hidden" aria-label="Menu" aria-expanded={open} onClick={() => setOpen(!open)}>
            {open ? '✕' : '☰'}
          </button>
        </div>
      </nav>
      <AnimatePresence>
        {open && (
          <motion.div initial={{ height: 0 }} animate={{ height: 'auto' }} exit={{ height: 0 }} className="overflow-hidden lg:hidden">
            <div className="flex flex-col px-4 pb-4">{links}</div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  )
}
