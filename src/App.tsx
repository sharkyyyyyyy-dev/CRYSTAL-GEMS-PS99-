import { useEffect } from 'react'
import { Routes, Route, useLocation } from 'react-router-dom'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import Home from './pages/Home'
import Placeholder from './pages/Placeholder'
import Login from './pages/Login'
import Profile from './pages/Profile'
import Pets from './pages/Pets'
import Games from './pages/Games'
import Leaderboards from './pages/Leaderboards'
import News from './pages/News'
import Admin from './pages/Admin'
import Info from './pages/Info'
import { FOOTER_LINKS } from './config'

export default function App() {
  const { pathname } = useLocation()
  useEffect(() => { window.scrollTo(0, 0) }, [pathname])
  return (
    <div className="flex min-h-screen flex-col overflow-x-hidden">
      <Navbar />
      <main className="flex-1">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/pets" element={<Pets />} />
          <Route path="/games" element={<Games />} />
          <Route path="/leaderboards" element={<Leaderboards />} />
          <Route path="/news" element={<News />} />
          <Route path="/login" element={<Login />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/admin" element={<Admin />} />
          {FOOTER_LINKS.map((l) => <Route key={l.to} path={l.to} element={<Info page={l.to.slice(1)} />} />)}
          <Route path="*" element={<Placeholder title="Stránka nenalezena" />} />
        </Routes>
      </main>
      <Footer />
    </div>
  )
}
