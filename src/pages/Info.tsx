const MAIL = import.meta.env.VITE_CONTACT_EMAIL || 'doplň-kontakt@example.com'
const PAGES: Record<string, [string, string[]]> = {
  about: ['O nás', ['PetNova je neoficiální fanouškovský projekt pro sběratele petů. Není spojen s Roblox Corporation ani BIG Games.']],
  terms: ['Podmínky používání', ['Web je zdarma. Coiny, XP a odměny nemají peněžní hodnotu a nelze je prodat ani směnit za peníze.', 'Je zakázáno podvádět, spamovat, obtěžovat ostatní a zneužívat chyby. Za porušení můžeme účet zablokovat.', 'Je-li ti méně než 15 let, potřebuješ k účtu souhlas rodiče.']],
  privacy: ['Ochrana soukromí', ['Ukládáme e-mail, uživatelské jméno, avatar, kolekci, aktivity a hlášení. Jméno, avatar a herní statistiky jsou veřejné.', 'Data zpracovává Supabase, web běží u poskytovatele hostingu a písma se načítají z Google Fonts. Hesla k Robloxu nikdy nechceme.', `O přístup k údajům nebo smazání účtu napiš na ${MAIL}.`]],
  contact: ['Kontakt', [`Napiš nám na ${MAIL}.`]],
  support: ['Podpora', ['Nepřišel ti potvrzovací e-mail? Zkontroluj spam.', `S jinými potížemi piš na ${MAIL} nebo na Discord. Nikdy nikomu neposílej heslo.`]],
}
export default function Info({ page }: { page: string }) {
  const [title, text] = PAGES[page]
  return (
    <section className="mx-auto max-w-2xl space-y-4 px-4 py-12">
      <h1 className="text-3xl">{title}</h1>
      {text.map((t) => <p key={t}>{t}</p>)}
    </section>
  )
}
