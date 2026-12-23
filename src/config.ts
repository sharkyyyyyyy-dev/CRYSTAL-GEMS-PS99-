export const DISCORD_URL = import.meta.env.VITE_DISCORD_URL || 'https://discord.com'

export const NAV = [
  { to: '/pets', label: 'Peti' },
  { to: '/games', label: 'Minihry' },
  { to: '/leaderboards', label: 'Žebříčky' },
  { to: '/news', label: 'Novinky' },
]

export const FOOTER_LINKS = [
  { to: '/about', label: 'O nás' },
  { to: '/terms', label: 'Podmínky' },
  { to: '/privacy', label: 'Soukromí' },
  { to: '/contact', label: 'Kontakt' },
  { to: '/support', label: 'Podpora' },
]
