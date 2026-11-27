import { useEffect, useMemo, useState } from 'react'
import {
  ArrowRight, Check, Clock, Coffee, Heart, List, MagnifyingGlass,
  MapPin, Minus, Phone, Plus, ShoppingBag, Star, X,
} from '@phosphor-icons/react'
import { detectLang, useDict, type Lang } from './i18n.ts'

type Category = 'espresso' | 'brews' | 'pastries'
type Cart = Record<string, number>

const CATALOG: { id: string; cat: Category; price: number; tag?: string }[] = [
  { id: 'espresso', cat: 'espresso', price: 3.5, tag: 'house' },
  { id: 'cortado', cat: 'espresso', price: 4.0 },
  { id: 'flatwhite', cat: 'espresso', price: 4.5, tag: 'popular' },
  { id: 'cappuccino', cat: 'espresso', price: 4.75 },
  { id: 'mocha', cat: 'espresso', price: 5.25 },
  { id: 'coldbrew', cat: 'brews', price: 5.0, tag: 'popular' },
  { id: 'icedlatte', cat: 'brews', price: 5.5, tag: 'signature' },
  { id: 'pourover', cat: 'brews', price: 5.75 },
  { id: 'spanishlatte', cat: 'brews', price: 5.5 },
  { id: 'croissant', cat: 'pastries', price: 3.75, tag: 'fresh' },
  { id: 'cinnamonroll', cat: 'pastries', price: 4.25 },
  { id: 'bananabread', cat: 'pastries', price: 3.5 },
  { id: 'brownie', cat: 'pastries', price: 4.0 },
]

// locale arrays are ordered to match CATALOG within each category
const CAT_INDEX: Record<Category, number[]> = {
  espresso: [0, 1, 2, 3, 4],
  brews: [0, 1, 2, 3],
  pastries: [0, 1, 2, 3],
}

const DAY_KEYS = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'] as const

function load<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key)
    return raw ? (JSON.parse(raw) as T) : fallback
  } catch {
    return fallback
  }
}

function save(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // storage unavailable
  }
}

const fmt = (n: number) => `$${n.toFixed(2)}`

function IcedCoffeeGlass() {
  return (
    <div className="relative mx-auto w-56 sm:w-64 animate-floaty" aria-hidden="true">
      {/* steam */}
      <div className="absolute -top-8 left-1/2 flex -translate-x-1/2 gap-3">
        <span className="steam-line block h-8 w-1 rounded-full bg-white/70" />
        <span className="steam-line block h-8 w-1 rounded-full bg-white/70" style={{ animationDelay: '1s' }} />
        <span className="steam-line block h-8 w-1 rounded-full bg-white/70" style={{ animationDelay: '2s' }} />
      </div>
      {/* straw */}
      <div className="absolute -top-6 right-10 h-40 w-3 rotate-[14deg] rounded-full bg-[#c65d4e] shadow-md" />
      <div className="absolute -top-6 right-10 h-40 w-3 rotate-[14deg] rounded-full bg-[#c65d4e] shadow-md" />
      {/* glass */}
      <div className="relative overflow-hidden rounded-b-[2.5rem] rounded-t-lg border-4 border-white/80 bg-gradient-to-b from-[#f6ead6] via-[#d9b98c] to-[#7a4b28] shadow-2xl" style={{ height: 320 }}>
        {/* cream layer */}
        <div className="absolute inset-x-0 top-0 h-16 bg-[#fdf8ee]/95" />
        <div className="absolute inset-x-0 top-16 h-3 bg-[#e8d3ae]" />
        {/* ice cubes */}
        <div className="absolute left-5 top-24 h-14 w-14 rotate-12 rounded-lg bg-white/45 backdrop-blur-[1px] shadow-inner" />
        <div className="absolute right-6 top-32 h-12 w-12 -rotate-6 rounded-lg bg-white/40 backdrop-blur-[1px] shadow-inner" />
        <div className="absolute left-9 top-44 h-12 w-12 rotate-45 rounded-lg bg-white/35 backdrop-blur-[1px] shadow-inner" />
        <div className="absolute bottom-6 right-8 h-10 w-10 rotate-12 rounded-lg bg-white/30 backdrop-blur-[1px] shadow-inner" />
        {/* glass shine */}
        <div className="absolute inset-y-0 left-4 w-3 rounded-full bg-white/50 blur-[2px]" />
      </div>
      {/* saucer */}
      <div className="mx-auto -mt-1 h-3 w-64 rounded-full bg-[#2b1d12]/15" />
    </div>
  )
}

export default function App() {
  const [lang, setLang] = useState<Lang>(() => detectLang())
  const { t, dict } = useDict(lang)
  const [tab, setTab] = useState<Category>('espresso')
  const [query, setQuery] = useState('')
  const [favOnly, setFavOnly] = useState(false)
  const [favorites, setFavorites] = useState<string[]>(() => load('brewhite-favorites', [] as string[]))
  const [cart, setCart] = useState<Cart>(() => load('brewhite-cart', {} as Cart))
  const [cartOpen, setCartOpen] = useState(false)
  const [mobileNav, setMobileNav] = useState(false)
  const [orderDone, setOrderDone] = useState(false)
  const [justAdded, setJustAdded] = useState<string | null>(null)
  const [step, setStep] = useState(0)
  const [email, setEmail] = useState('')
  const [newsState, setNewsState] = useState<'idle' | 'error' | 'done'>('idle')

  useEffect(() => {
    document.documentElement.lang = lang
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr'
    try {
      localStorage.setItem('brewhite-lang', lang)
    } catch {
      // ignore
    }
  }, [lang])

  useEffect(() => save('brewhite-favorites', favorites), [favorites])
  useEffect(() => save('brewhite-cart', cart), [cart])

  const items = useMemo(() => {
    const byCat = (cat: Category) =>
      CATALOG.filter((c) => c.cat === cat).map((c, i) => ({
        ...c,
        name: dict.items[cat][CAT_INDEX[cat][i]].name,
        desc: dict.items[cat][CAT_INDEX[cat][i]].desc,
      }))
    return [...byCat('espresso'), ...byCat('brews'), ...byCat('pastries')]
  }, [dict])

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase()
    return items.filter((it) => {
      if (it.cat !== tab) return false
      if (favOnly && !favorites.includes(it.id)) return false
      if (q && !`${it.name} ${it.desc}`.toLowerCase().includes(q)) return false
      return true
    })
  }, [items, tab, query, favOnly, favorites])

  const cartCount = Object.values(cart).reduce((a, b) => a + b, 0)
  const subtotal = items.reduce((sum, it) => sum + (cart[it.id] ?? 0) * it.price, 0)
  const todayKey = DAY_KEYS[new Date().getDay()]

  const addToCart = (id: string) => {
    setCart((c) => ({ ...c, [id]: (c[id] ?? 0) + 1 }))
    setJustAdded(id)
    window.setTimeout(() => setJustAdded((cur) => (cur === id ? null : cur)), 1200)
  }
  const setQty = (id: string, qty: number) => {
    setCart((c) => {
      const next = { ...c }
      if (qty <= 0) delete next[id]
      else next[id] = qty
      return next
    })
  }
  const toggleFav = (id: string) =>
    setFavorites((f) => (f.includes(id) ? f.filter((x) => x !== id) : [...f, id]))

  const checkout = () => {
    setOrderDone(true)
    setCart({})
  }

  const subscribe = () => {
    const ok = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())
    setNewsState(ok ? 'done' : 'error')
  }

  const tabs: Category[] = ['espresso', 'brews', 'pastries']

  return (
    <div className="min-h-screen bg-cream text-bean">
      {/* ---------- NAV ---------- */}
      <header className="sticky top-0 z-40 border-b border-[#e5d9bf] bg-cream/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-3">
          <button
            className="rounded-lg p-2 hover:bg-cream-dark md:hidden"
            onClick={() => setMobileNav((v) => !v)}
            aria-label="Menu"
          >
            {mobileNav ? <X size={22} /> : <List size={22} />}
          </button>
          <a href="#top" className="flex items-center gap-2">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-bean text-cream">
              <Coffee size={20} weight="fill" />
            </span>
            <span className="font-display text-xl font-bold tracking-wide">BREWHITE</span>
          </a>
          <nav className="ms-6 hidden items-center gap-5 text-sm font-semibold md:flex">
            <a href="#menu" className="hover:text-caramel-dark">{t('nav.menu')}</a>
            <a href="#story" className="hover:text-caramel-dark">{t('nav.story')}</a>
            <a href="#visit" className="hover:text-caramel-dark">{t('nav.visit')}</a>
          </nav>
          <div className="ms-auto flex items-center gap-2">
            <label className="hidden items-center gap-2 rounded-full border border-[#e0d2b6] bg-white px-3 py-2 sm:flex">
              <MagnifyingGlass size={18} className="text-bean-soft" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t('nav.searchPlaceholder')}
                className="w-36 bg-transparent text-sm outline-none placeholder:text-bean-soft/60 lg:w-48"
                aria-label={t('nav.searchPlaceholder')}
              />
            </label>
            <button
              onClick={() => setLang(lang === 'en' ? 'ar' : 'en')}
              className="rounded-full border border-[#e0d2b6] bg-white px-3 py-2 text-sm font-bold hover:bg-cream-dark"
            >
              {t('nav.language')}
            </button>
            <button
              onClick={() => { setCartOpen(true); setOrderDone(false) }}
              className="relative flex items-center gap-2 rounded-full bg-bean px-4 py-2 text-sm font-bold text-cream hover:bg-bean-soft"
              aria-label={t('nav.cart')}
            >
              <ShoppingBag size={18} />
              <span className="hidden sm:inline">{t('nav.cart')}</span>
              {cartCount > 0 && (
                <span className="absolute -top-2 -end-2 flex h-6 w-6 items-center justify-center rounded-full bg-caramel text-xs font-extrabold text-white">
                  {cartCount}
                </span>
              )}
            </button>
          </div>
        </div>
        {mobileNav && (
          <nav className="border-t border-[#e5d9bf] px-4 py-3 md:hidden">
            <div className="mb-3 flex items-center gap-2 rounded-full border border-[#e0d2b6] bg-white px-3 py-2 sm:hidden">
              <MagnifyingGlass size={18} className="text-bean-soft" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t('nav.searchPlaceholder')}
                className="w-full bg-transparent text-sm outline-none"
                aria-label={t('nav.searchPlaceholder')}
              />
            </div>
            <div className="flex flex-col gap-1 text-sm font-semibold">
              <a href="#menu" onClick={() => setMobileNav(false)} className="rounded-lg px-2 py-2 hover:bg-cream-dark">{t('nav.menu')}</a>
              <a href="#story" onClick={() => setMobileNav(false)} className="rounded-lg px-2 py-2 hover:bg-cream-dark">{t('nav.story')}</a>
              <a href="#visit" onClick={() => setMobileNav(false)} className="rounded-lg px-2 py-2 hover:bg-cream-dark">{t('nav.visit')}</a>
            </div>
          </nav>
        )}
      </header>

      {/* ---------- HERO ---------- */}
      <section id="top" className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-14 md:grid-cols-2 md:py-20">
        <div>
          <p className="text-xs font-extrabold tracking-[0.25em] text-caramel-dark">{t('hero.eyebrow')}</p>
          <h1 className="font-display mt-4 text-5xl font-semibold leading-[1.05] md:text-6xl">{t('hero.title')}</h1>
          <p className="mt-5 max-w-lg text-lg leading-relaxed text-bean-soft">{t('hero.sub')}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a href="#menu" className="flex items-center gap-2 rounded-full bg-bean px-6 py-3 font-bold text-cream hover:bg-bean-soft">
              {t('hero.ctaMenu')} <ArrowRight size={18} />
            </a>
            <a href="#story" className="rounded-full border-2 border-bean px-6 py-3 font-bold hover:bg-cream-dark">
              {t('hero.ctaStory')}
            </a>
          </div>
          <div className="mt-8 flex flex-wrap gap-2">
            {[t('hero.badgeRoast'), t('hero.badgeBeans'), t('hero.badgeBrew')].map((b) => (
              <span key={b} className="flex items-center gap-1.5 rounded-full bg-latte px-3 py-1.5 text-xs font-bold">
                <Star size={13} weight="fill" className="text-caramel-dark" /> {b}
              </span>
            ))}
          </div>
        </div>
        <div className="rounded-[2rem] bg-gradient-to-br from-[#e9d8b8] to-[#c9a06c] px-6 py-12 text-center">
          <IcedCoffeeGlass />
          <p className="mx-auto mt-8 max-w-xs text-sm font-semibold text-bean-soft">{t('hero.heroNote')}</p>
        </div>
      </section>

      {/* ---------- MENU ---------- */}
      <section id="menu" className="mx-auto max-w-6xl scroll-mt-24 px-4 py-12">
        <h2 className="font-display text-4xl font-semibold">{t('menu.title')}</h2>
        <p className="mt-2 text-bean-soft">{t('menu.subtitle')}</p>

        <div className="mt-8 flex flex-wrap items-center gap-2">
          {tabs.map((c) => (
            <button
              key={c}
              onClick={() => setTab(c)}
              className={`rounded-full px-5 py-2.5 text-sm font-bold transition ${
                tab === c ? 'bg-bean text-cream' : 'border border-[#e0d2b6] bg-white hover:bg-cream-dark'
              }`}
            >
              {t(`menu.tabs.${c}`)}
            </button>
          ))}
          <button
            onClick={() => setFavOnly((v) => !v)}
            className={`ms-auto flex items-center gap-2 rounded-full px-4 py-2.5 text-sm font-bold ${
              favOnly ? 'bg-[#c65d4e] text-white' : 'border border-[#e0d2b6] bg-white hover:bg-cream-dark'
            }`}
          >
            <Heart size={16} weight={favOnly ? 'fill' : 'regular'} />
            {favOnly ? t('menu.favoritesOnly') : t('menu.showAll')}
          </button>
        </div>

        {visible.length === 0 ? (
          <p className="mt-10 rounded-2xl border border-dashed border-[#d8c8a8] bg-white/60 px-6 py-10 text-center text-bean-soft">
            {favOnly && query.trim() === '' ? t('menu.noFavorites') : t('menu.noResults')}
          </p>
        ) : (
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {visible.map((it) => {
              const fav = favorites.includes(it.id)
              const inCart = cart[it.id] ?? 0
              return (
                <article key={it.id} className="flex flex-col rounded-3xl border border-[#eadfc6] bg-white p-5 shadow-sm">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-cream-dark text-caramel-dark">
                      <Coffee size={24} />
                    </div>
                    <button
                      onClick={() => toggleFav(it.id)}
                      aria-label={`Favorite ${it.name}`}
                      className="rounded-full p-2 hover:bg-cream-dark"
                    >
                      <Heart size={20} weight={fav ? 'fill' : 'regular'} className={fav ? 'text-[#c65d4e]' : 'text-bean-soft'} />
                    </button>
                  </div>
                  <h3 className="mt-3 text-lg font-extrabold">{it.name}</h3>
                  {it.tag && (
                    <span className="mt-1 w-fit rounded-full bg-latte px-2 py-0.5 text-[11px] font-extrabold uppercase tracking-wide text-caramel-dark">
                      {it.tag}
                    </span>
                  )}
                  <p className="mt-1 flex-1 text-sm leading-relaxed text-bean-soft">{it.desc}</p>
                  <div className="mt-4 flex items-center justify-between">
                    <span className="font-display text-xl font-bold">{fmt(it.price)}</span>
                    {inCart > 0 ? (
                      <span className="flex items-center gap-1 rounded-full border border-[#e0d2b6] p-1">
                        <button onClick={() => setQty(it.id, inCart - 1)} className="rounded-full p-1.5 hover:bg-cream-dark" aria-label={`${t('cart.qty')} -`}>
                          <Minus size={16} />
                        </button>
                        <span className="w-6 text-center text-sm font-extrabold">{inCart}</span>
                        <button onClick={() => setQty(it.id, inCart + 1)} className="rounded-full p-1.5 hover:bg-cream-dark" aria-label={`${t('cart.qty')} +`}>
                          <Plus size={16} />
                        </button>
                      </span>
                    ) : (
                      <button
                        onClick={() => addToCart(it.id)}
                        className="flex items-center gap-1.5 rounded-full bg-bean px-4 py-2 text-sm font-bold text-cream hover:bg-bean-soft"
                      >
                        {justAdded === it.id ? <Check size={16} /> : <Plus size={16} />}
                        {justAdded === it.id ? t('menu.added') : t('menu.add')}
                      </button>
                    )}
                  </div>
                </article>
              )
            })}
          </div>
        )}
      </section>

      {/* ---------- STORY ---------- */}
      <section id="story" className="scroll-mt-24 bg-bean py-16 text-cream">
        <div className="mx-auto max-w-6xl px-4">
          <h2 className="font-display text-4xl font-semibold">{t('story.title')}</h2>
          <p className="mt-3 max-w-2xl text-lg leading-relaxed text-cream/80">{t('story.subtitle')}</p>
          <p className="mt-4 max-w-2xl leading-relaxed text-cream/70">{t('story.body')}</p>

          <div className="mt-10 grid gap-3 md:grid-cols-4">
            {dict.story.steps.map((s, i) => (
              <button
                key={s.title}
                onClick={() => setStep(i)}
                className={`rounded-3xl border p-5 text-start transition ${
                  step === i ? 'border-caramel bg-[#3a2a1a]' : 'border-white/15 bg-white/5 hover:bg-white/10'
                }`}
              >
                <span className={`flex h-9 w-9 items-center justify-center rounded-full text-sm font-extrabold ${
                  step === i ? 'bg-caramel text-white' : 'bg-white/15 text-cream'
                }`}>
                  {i + 1}
                </span>
                <h3 className="mt-3 text-lg font-extrabold">{s.title}</h3>
                <p className={`mt-1 text-sm leading-relaxed ${step === i ? 'text-cream/90' : 'text-cream/60'}`}>{s.desc}</p>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- VISIT ---------- */}
      <section id="visit" className="mx-auto max-w-6xl scroll-mt-24 px-4 py-16">
        <h2 className="font-display text-4xl font-semibold">{t('visit.title')}</h2>
        <p className="mt-2 text-bean-soft">{t('visit.subtitle')}</p>
        <div className="mt-8 grid gap-6 md:grid-cols-2">
          <div className="rounded-3xl border border-[#eadfc6] bg-white p-6">
            <h3 className="flex items-center gap-2 text-lg font-extrabold">
              <Clock size={20} className="text-caramel-dark" /> {t('visit.hoursTitle')}
            </h3>
            <dl className="mt-4 divide-y divide-[#f0e7d2]">
              {dict.visit.hours.map((h) => {
                const isToday = h.day === todayKey
                return (
                  <div key={h.day} className={`flex items-center justify-between py-2.5 text-sm ${isToday ? 'font-extrabold' : ''}`}>
                    <dt className="flex items-center gap-2">
                      {t(`visit.days.${h.day}`)}
                      {isToday && (
                        <span className="rounded-full bg-sage px-2 py-0.5 text-[11px] font-extrabold text-white">{t('visit.today')}</span>
                      )}
                    </dt>
                    <dd>{h.time}</dd>
                  </div>
                )
              })}
            </dl>
          </div>
          <div className="flex flex-col gap-6">
            <div className="rounded-3xl border border-[#eadfc6] bg-white p-6">
              <h3 className="flex items-center gap-2 text-lg font-extrabold">
                <MapPin size={20} className="text-caramel-dark" /> {t('visit.addressLabel')}
              </h3>
              <p className="mt-2 text-bean-soft">{t('visit.addressValue')}</p>
              <a
                href="https://www.google.com/maps/search/?api=1&query=Brewhite+specialty+coffee+cafe"
                target="_blank"
                rel="noreferrer"
                className="mt-4 inline-flex items-center gap-2 rounded-full bg-bean px-5 py-2.5 text-sm font-bold text-cream hover:bg-bean-soft"
              >
                {t('visit.directions')} <ArrowRight size={16} />
              </a>
            </div>
            <div className="rounded-3xl border border-[#eadfc6] bg-white p-6">
              <h3 className="flex items-center gap-2 text-lg font-extrabold">
                <Phone size={20} className="text-caramel-dark" /> {t('visit.phoneLabel')}
              </h3>
              <a href={`tel:${t('visit.phoneValue').replace(/[^+\d]/g, '')}`} className="mt-2 block text-lg font-bold text-caramel-dark hover:underline">
                {t('visit.phoneValue')}
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* ---------- FOOTER ---------- */}
      <footer className="bg-bean py-14 text-cream">
        <div className="mx-auto max-w-6xl px-4">
          <div className="grid gap-10 md:grid-cols-2">
            <div>
              <p className="flex items-center gap-2">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-cream text-bean">
                  <Coffee size={20} weight="fill" />
                </span>
                <span className="font-display text-xl font-bold tracking-wide">BREWHITE</span>
              </p>
              <p className="mt-4 max-w-sm text-sm leading-relaxed text-cream/70">{t('footer.demoNote')}</p>
              <p className="mt-4 text-xs text-cream/50">{t('footer.rights')}</p>
            </div>
            <div>
              <h3 className="font-display text-2xl font-semibold">{t('footer.newsletterTitle')}</h3>
              <p className="mt-2 text-sm text-cream/70">{t('footer.newsletterSub')}</p>
              {newsState === 'done' ? (
                <p className="mt-4 flex items-center gap-2 rounded-2xl bg-sage/30 px-4 py-3 text-sm font-bold">
                  <Check size={18} /> {t('footer.success')}
                </p>
              ) : (
                <>
                  <div className="mt-4 flex gap-2">
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => { setEmail(e.target.value); setNewsState('idle') }}
                      onKeyDown={(e) => { if (e.key === 'Enter') subscribe() }}
                      placeholder={t('footer.emailPlaceholder')}
                      className="w-full rounded-full border border-white/25 bg-white/10 px-4 py-3 text-sm text-cream outline-none placeholder:text-cream/50 focus:border-caramel"
                      aria-label={t('footer.emailPlaceholder')}
                    />
                    <button onClick={subscribe} className="shrink-0 rounded-full bg-caramel px-5 py-3 text-sm font-bold text-white hover:bg-caramel-dark">
                      {t('footer.subscribe')}
                    </button>
                  </div>
                  {newsState === 'error' && (
                    <p className="mt-2 text-sm font-semibold text-[#f0a08f]">{t('footer.invalid')}</p>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      </footer>

      {/* ---------- CART DRAWER ---------- */}
      {cartOpen && (
        <div className="fixed inset-0 z-50">
          <button
            className="absolute inset-0 bg-black/50"
            onClick={() => setCartOpen(false)}
            aria-label="Close cart"
          />
          <aside className="absolute inset-y-0 end-0 flex w-full max-w-md flex-col bg-cream shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#e5d9bf] px-5 py-4">
              <h2 className="font-display text-2xl font-semibold">{t('cart.title')}</h2>
              <button onClick={() => setCartOpen(false)} className="rounded-full p-2 hover:bg-cream-dark" aria-label="Close">
                <X size={22} />
              </button>
            </div>

            {orderDone ? (
              <div className="flex flex-1 flex-col items-center justify-center gap-3 px-6 text-center">
                <span className="flex h-16 w-16 items-center justify-center rounded-full bg-sage/20 text-sage">
                  <Check size={32} />
                </span>
                <h3 className="font-display text-2xl font-semibold">{t('cart.confirmTitle')}</h3>
                <p className="text-sm leading-relaxed text-bean-soft">{t('cart.confirmBody')}</p>
                <button
                  onClick={() => { setCartOpen(false); setOrderDone(false) }}
                  className="mt-2 rounded-full bg-bean px-6 py-3 text-sm font-bold text-cream hover:bg-bean-soft"
                >
                  {t('cart.continueShopping')}
                </button>
              </div>
            ) : cartCount === 0 ? (
              <div className="flex flex-1 flex-col items-center justify-center gap-3 px-6 text-center">
                <ShoppingBag size={40} className="text-bean-soft" />
                <p className="text-lg font-bold">{t('cart.empty')}</p>
                <p className="text-sm text-bean-soft">{t('cart.emptyHint')}</p>
                <button
                  onClick={() => setCartOpen(false)}
                  className="mt-2 rounded-full bg-bean px-6 py-3 text-sm font-bold text-cream hover:bg-bean-soft"
                >
                  {t('menu.title')}
                </button>
              </div>
            ) : (
              <>
                <ul className="flex-1 divide-y divide-[#efe6d0] overflow-y-auto px-5">
                  {items.filter((it) => cart[it.id]).map((it) => (
                    <li key={it.id} className="flex items-center gap-3 py-4">
                      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-cream-dark text-caramel-dark">
                        <Coffee size={22} />
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-bold">{it.name}</p>
                        <p className="text-sm text-bean-soft">{fmt(it.price)}</p>
                      </div>
                      <span className="flex items-center gap-1 rounded-full border border-[#e0d2b6] bg-white p-1">
                        <button onClick={() => setQty(it.id, cart[it.id] - 1)} className="rounded-full p-1 hover:bg-cream-dark" aria-label="Decrease">
                          <Minus size={15} />
                        </button>
                        <span className="w-5 text-center text-sm font-extrabold">{cart[it.id]}</span>
                        <button onClick={() => setQty(it.id, cart[it.id] + 1)} className="rounded-full p-1 hover:bg-cream-dark" aria-label="Increase">
                          <Plus size={15} />
                        </button>
                      </span>
                      <button onClick={() => setQty(it.id, 0)} className="rounded-full p-1.5 text-bean-soft hover:bg-cream-dark" aria-label={t('cart.remove')}>
                        <X size={16} />
                      </button>
                    </li>
                  ))}
                </ul>
                <div className="border-t border-[#e5d9bf] px-5 py-4">
                  <div className="flex items-center justify-between text-lg font-extrabold">
                    <span>{t('cart.subtotal')}</span>
                    <span>{fmt(subtotal)}</span>
                  </div>
                  <button
                    onClick={checkout}
                    className="mt-4 w-full rounded-full bg-bean py-3.5 font-bold text-cream hover:bg-bean-soft"
                  >
                    {t('cart.checkout')}
                  </button>
                  <p className="mt-3 text-center text-xs text-bean-soft">{t('cart.demoNote')}</p>
                </div>
              </>
            )}
          </aside>
        </div>
      )}
    </div>
  )
}
