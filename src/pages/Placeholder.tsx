import { Link } from 'react-router-dom'
export default function Placeholder({ title }: { title: string }) {
  return (
    <section className="mx-auto max-w-xl px-4 py-24 text-center">
      <h1 className="text-3xl">{title}</h1>
      <p className="my-6">Tuhle stránku ještě stavíme.</p>
      <Link to="/" className="btn-ghost">Zpět na úvod</Link>
    </section>
  )
}
