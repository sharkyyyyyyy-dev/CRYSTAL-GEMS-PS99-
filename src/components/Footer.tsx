import { Link } from 'react-router-dom'
import Logo from './Logo'
import { DISCORD_URL, FOOTER_LINKS } from '../config'

export default function Footer() {
  return (
    <footer className="mt-20 border-t border-white/10 px-4 py-10">
      <div className="mx-auto max-w-6xl space-y-5">
        <Logo />
        <div className="flex flex-wrap gap-x-6 gap-y-2">
          {FOOTER_LINKS.map((l) => <Link key={l.to} to={l.to} className="hover:text-neon">{l.label}</Link>)}
          <a href={DISCORD_URL} target="_blank" rel="noreferrer" className="hover:text-neon">Discord</a>
        </div>
        <p className="text-sm text-slate-400">© {new Date().getFullYear()} PetNova. Neoficiální fanouškovský projekt, není spojen s Roblox Corporation ani BIG Games. Nikdy po tobě nechceme heslo k Robloxu.</p>
      </div>
    </footer>
  )
}
