import { Link } from 'react-router-dom'
export default function Logo() {
  return (
    <Link to="/" className="flex items-center gap-2 font-display text-lg font-extrabold text-white">
      <img src="/favicon.svg" alt="" className="h-9 w-9" />PetNova
    </Link>
  )
}
