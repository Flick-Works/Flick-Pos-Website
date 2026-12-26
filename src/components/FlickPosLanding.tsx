import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import flickLogo from '../assets/flick-pos-logo.jpg'
import heroStoreImg from '../assets/hero-store.jpg'
import howScanImg from '../assets/how-scan.jpg'

gsap.registerPlugin(ScrollTrigger)

const HERO_IMG = heroStoreImg
const HOW_IMG = howScanImg
const FEATURES_IMG = howScanImg
const RIBBON_IMG = heroStoreImg
const CTA_IMG = heroStoreImg

type WorkspaceTab = 'billing' | 'khata' | 'stock' | 'cash' | 'staff'
type SectionKey = 'how' | 'features' | 'pricing' | 'stories' | 'faq'

interface BillItem {
  id: string
  name: string
  qty: number
  price: number
}

const INITIAL_ITEMS: BillItem[] = [
  { id: '1', name: 'Tata Sampann Toor Dal (1 kg)', qty: 2, price: 170 },
  { id: '2', name: 'Fortune Sunlite Oil (1 L)', qty: 1, price: 165 },
  { id: '3', name: 'Amul Gold Milk (500 ml)', qty: 3, price: 34 },
]

const MORE_ITEMS: BillItem[] = [
  { id: '4', name: 'Aashirvaad Atta (5 kg)', qty: 1, price: 245 },
  { id: '5', name: 'Maggi Family Pack', qty: 1, price: 168 },
  { id: '6', name: 'Bru Instant Coffee (100 g)', qty: 1, price: 210 },
]

const SHOP_MARQUEE = [
  'Kirana & Grocery',
  'Supermarkets',
  'Medical & Pharmacy',
  'Hardware & Electrical',
  'Bakeries & Cafes',
  'Apparel & Footwear',
  'Daily Fresh Marts',
  'Multi-Branch Chains',
]

const HOW_STEPS = [
  {
    num: '01',
    title: 'Scan & bill in seconds',
    desc: 'Point your Android phone or tablet camera at any barcode to add items straight to the bill—no bulky scanner gun or computer needed.',
  },
  {
    num: '02',
    title: 'Keep billing without internet',
    desc: 'Weak Wi-Fi during the 7 PM rush? Bills save safely on your phone first and back up automatically once your connection returns.',
  },
  {
    num: '03',
    title: 'Split Cash & Khata in one tap',
    desc: 'Customer paying half today and half next week? Enter what they paid today and save the remaining balance to their Khata automatically.',
  },
  {
    num: '04',
    title: 'Close your cash drawer in 1 minute',
    desc: 'Switch between total billed sales and actual physical cash collected so your cash box matches down to the rupee every night.',
  },
]

const TABS: { id: WorkspaceTab; label: string }[] = [
  { id: 'billing', label: 'Billing' },
  { id: 'khata', label: 'Khata Book' },
  { id: 'stock', label: 'Shop Stock' },
  { id: 'cash', label: "Today's Cash" },
  { id: 'staff', label: 'Staff Access' },
]

const PLANS = [
  {
    id: 'free',
    name: 'Free Forever',
    blurb: 'Everything a single-counter shop needs to move off paper.',
    monthly: 0,
    unit: '1 Counter',
    cta: 'Start free',
    featured: false,
    features: [
      '1 billing counter',
      'Unlimited bills & receipts',
      'Works even without internet',
      'Phone camera barcode scanner',
      'Digital Khata & stock tracking',
    ],
  },
  {
    id: 'plus',
    name: 'Shop Plus',
    blurb: 'For busy shops with staff and extra counters.',
    monthly: 199,
    unit: '5 Counters',
    cta: 'Get Shop Plus',
    featured: true,
    features: [
      'Up to 5 billing counters',
      'Automatic cloud backup',
      'Separate staff access',
      'Exact cash-in-drawer reports',
      'Low-stock item alerts',
      'Priority WhatsApp help',
    ],
  },
  {
    id: 'chain',
    name: 'Multi-Store',
    blurb: 'For owners managing multiple branches or franchises.',
    monthly: 499,
    unit: 'Unlimited',
    cta: 'Talk to us',
    featured: false,
    features: [
      'Unlimited branches & counters',
      'All-store sales overview',
      'Fingerprint lock for reports',
      'Guided setup & team training',
      'Dedicated support manager',
    ],
  },
]

const COMPARISON = [
  { task: 'Internet stops mid-rush', old: 'Billing freezes and customers wait', now: 'Keep billing normally—backs up later' },
  { task: 'Customer Udhaar / Khata', old: 'Written in notebooks, easy to miss', now: 'Saved automatically with every split bill' },
  { task: 'Barcode scanning', old: 'Buy extra ₹2,500+ scanner guns', now: 'Built into your phone or tablet camera' },
  { task: 'Nightly cash closing', old: 'Manual totalling with a calculator', now: 'Instant cash-in-drawer vs total sales view' },
  { task: 'Running out of items', old: 'Find out after a customer asks', now: 'Clear low-stock warning before it finishes' },
]

const TESTIMONIALS = [
  {
    quote: 'When the internet drops during our 7 PM rush, earlier everything used to stop. Now we keep billing without a single customer leaving.',
    name: 'Rajesh Agarwal',
    role: 'Agarwal Supermart · Jaipur',
    tag: 'Zero pauses',
  },
  {
    quote: 'Split payments with Khata saved us from three different notebooks. At night, the cash in drawer matches down to the rupee.',
    name: 'Priya Patel',
    role: 'Patel Medical & General · Surat',
    tag: '1-min closing',
  },
  {
    quote: 'We didn’t have to buy any new barcode machine or computer. Just installed Flick POS on two Android tablets and started the same day.',
    name: 'Sandeep Kulkarni',
    role: 'Kulkarni Hardware · Pune',
    tag: '₹0 hardware',
  },
  {
    quote: 'Checking who owes money and sending polite reminders is finally effortless. Everything is in one calm, clean place.',
    name: 'Meena Sharma',
    role: 'Sharma General Store · Indore',
    tag: 'Clear Khata',
  },
]

const FAQS = [
  {
    q: 'Is Flick POS really free to start?',
    a: 'Yes. The Free Forever plan gives you unlimited billing, camera barcode scanning, stock tracking, and digital Khata for one counter at ₹0/month.',
  },
  {
    q: 'What happens if the internet goes off in my shop?',
    a: 'Nothing stops. Every bill saves safely on your phone right away, and automatically backs up once your internet comes back.',
  },
  {
    q: 'Do I need to buy a barcode gun or computer?',
    a: 'No. Flick POS runs on almost any Android phone or tablet and uses its camera to scan product barcodes directly into the bill.',
  },
  {
    q: 'How do split payments with Khata work?',
    a: 'If a bill is ₹1,000 and the customer pays ₹600 today, enter ₹600 as paid. Flick POS automatically saves the remaining ₹400 to that customer’s Khata with a note of the full bill.',
  },
  {
    q: 'Can my staff bill while keeping owner reports private?',
    a: 'Yes. Staff can handle billing and scanning smoothly while owner-only reports, prices, and edits stay locked behind your fingerprint.',
  },
]

function AnimatedRupee({ value }: { value: number }) {
  const spanRef = useRef<HTMLSpanElement>(null)
  const prevRef = useRef(value)

  useEffect(() => {
    const el = spanRef.current
    if (!el) return
    const obj = { val: prevRef.current }
    prevRef.current = value
    const tween = gsap.to(obj, {
      val: value,
      duration: 0.45,
      ease: 'power2.out',
      onUpdate: () => {
        el.textContent = `₹${Math.round(obj.val).toLocaleString('en-IN')}`
      },
    })
    return () => {
      tween.kill()
    }
  }, [value])

  return <span ref={spanRef}>₹{value.toLocaleString('en-IN')}</span>
}

export default function FlickPosLanding() {
  const rootRef = useRef<HTMLDivElement>(null)
  const heroRef = useRef<HTMLElement>(null)

  const [scrolled, setScrolled] = useState(false)
  const [activeNav, setActiveNav] = useState<SectionKey>('how')
  const [activeStep, setActiveStep] = useState(0)
  const [howHovered, setHowHovered] = useState(false)

  // Live Flick POS data state
  const [tab, setTab] = useState<WorkspaceTab>('billing')
  const [items, setItems] = useState<BillItem[]>(INITIAL_ITEMS)
  const [scanIdx, setScanIdx] = useState(0)
  const [internetOn, setInternetOn] = useState(true)
  const [splitBill, setSplitBill] = useState(true)
  const [drawerOnly, setDrawerOnly] = useState(true)
  const [yearly, setYearly] = useState(false)
  const [activeQuote, setActiveQuote] = useState(0)
  const [openFaq, setOpenFaq] = useState<number | null>(0)

  const total = items.reduce((s, i) => s + i.qty * i.price, 0)
  const paidToday = splitBill ? Math.round(total * 0.65) : total
  const dueKhata = total - paidToday

  const addItem = () => {
    const next = MORE_ITEMS[scanIdx % MORE_ITEMS.length]
    setItems((prev) => {
      const found = prev.find((i) => i.id === next.id)
      if (found) return prev.map((i) => (i.id === next.id ? { ...i, qty: i.qty + 1 } : i))
      return [...prev, next]
    })
    setScanIdx((n) => n + 1)
  }

  // Navbar floating glass pill trigger
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 56)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // Auto-advance 4-step "How it works"
  useEffect(() => {
    if (howHovered) return
    const id = window.setTimeout(() => {
      setActiveStep((s) => (s + 1) % HOW_STEPS.length)
    }, 5500)
    return () => clearTimeout(id)
  }, [activeStep, howHovered])

  // Auto-cycle testimonials
  useEffect(() => {
    const id = window.setTimeout(() => {
      setActiveQuote((q) => (q + 1) % TESTIMONIALS.length)
    }, 6500)
    return () => clearTimeout(id)
  }, [activeQuote])

  // GSAP Summit Teams Animations
  useLayoutEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const ctx = gsap.context(() => {
      // Hero load: mountain settles from zoom + words rise from masks
      gsap.fromTo('.fp-hero-bg', { scale: 1.12 }, { scale: 1, duration: 1.5, ease: 'power3.out' })
      gsap.from('.fp-eyebrow', { opacity: 0, filter: 'blur(8px)', y: 12, duration: 0.85, ease: 'power3.out' })
      gsap.from('.fp-word-inner', {
        yPercent: 110,
        opacity: 0,
        duration: 0.9,
        stagger: 0.06,
        delay: 0.12,
        ease: 'power3.out',
      })
      gsap.from('.fp-hero-sub', { opacity: 0, y: 18, duration: 0.8, delay: 0.42, ease: 'power3.out' })

      // Hero scroll: frame closes to rounded card, photo sinks, copy lifts
      gsap.to('.fp-hero-frame', {
        clipPath: 'inset(3% 3% 4% 3% round 28px)',
        ease: 'none',
        scrollTrigger: {
          trigger: '.fp-hero-wrap',
          start: 'top top',
          end: 'bottom top',
          scrub: 0.6,
        },
      })
      gsap.to('.fp-hero-bg', {
        yPercent: 12,
        scale: 1.08,
        ease: 'none',
        scrollTrigger: {
          trigger: '.fp-hero-wrap',
          start: 'top top',
          end: 'bottom top',
          scrub: 0.6,
        },
      })
      gsap.to('.fp-hero-copy', {
        y: -70,
        opacity: 0.15,
        ease: 'none',
        scrollTrigger: {
          trigger: '.fp-hero-wrap',
          start: '10% top',
          end: '80% top',
          scrub: 0.6,
        },
      })

      // Live app preview tilts up out of alpine lake and lies flat
      gsap.fromTo(
        '.fp-preview-tilt',
        { rotateX: 16, y: 50, scale: 0.94 },
        {
          rotateX: 0,
          y: 0,
          scale: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: '.fp-preview-section',
            start: 'top 90%',
            end: 'top 25%',
            scrub: 0.7,
          },
        }
      )

      // Pricing cards deal in on scroll
      gsap.from('.fp-plan-card', {
        y: 36,
        opacity: 0,
        duration: 0.7,
        stagger: 0.1,
        ease: 'power3.out',
        clearProps: 'all',
        scrollTrigger: { trigger: '.fp-plans-grid', start: 'top 88%', once: true },
      })

      // CTA window opens on scroll
      gsap.fromTo(
        '.fp-cta-window',
        { clipPath: 'inset(8% 6% 8% 6% round 28px)', scale: 0.96 },
        {
          clipPath: 'inset(0% 0% 0% 0% round 28px)',
          scale: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: '.fp-cta-window',
            start: 'top 92%',
            end: 'top 35%',
            scrub: 0.7,
          },
        }
      )

      // Footer giant serif wordmark rises out of the range
      gsap.fromTo(
        '.fp-footer-wordmark',
        { yPercent: 32, opacity: 0.15, letterSpacing: '0.06em' },
        {
          yPercent: 0,
          opacity: 1,
          letterSpacing: '-0.02em',
          ease: 'none',
          scrollTrigger: {
            trigger: '.fp-footer',
            start: 'top 95%',
            end: 'bottom bottom',
            scrub: 0.7,
          },
        }
      )

      // Active section indicator dot in navbar
      const keys: SectionKey[] = ['how', 'features', 'pricing', 'stories', 'faq']
      keys.forEach((k) => {
        const el = document.getElementById(k)
        if (!el) return
        ScrollTrigger.create({
          trigger: el,
          start: 'top 50%',
          end: 'bottom 50%',
          onEnter: () => setActiveNav(k),
          onEnterBack: () => setActiveNav(k),
        })
      })

      // KPI count-up
      gsap.utils.toArray<HTMLElement>('.fp-count').forEach((el) => {
        const target = parseFloat(el.dataset.target || '0')
        const prefix = el.dataset.prefix || ''
        const suffix = el.dataset.suffix || ''
        const st = { val: 0 }
        gsap.to(st, {
          val: target,
          duration: 1.2,
          ease: 'power2.out',
          scrollTrigger: { trigger: el, start: 'top 90%', once: true },
          onUpdate: () => {
            el.textContent = `${prefix}${Math.round(st.val)}${suffix}`
          },
        })
      })

      // Generic card reveals
      gsap.utils.toArray<HTMLElement>('.fp-reveal').forEach((el) => {
        gsap.from(el, {
          y: 26,
          opacity: 0,
          duration: 0.65,
          ease: 'power3.out',
          clearProps: 'all',
          scrollTrigger: { trigger: el, start: 'top 90%', once: true },
        })
      })

      setTimeout(() => ScrollTrigger.refresh(), 250)
    }, rootRef)

    return () => ctx.revert()
  }, [])

  // Pointer parallax on hero
  const onHeroMove = (e: React.MouseEvent<HTMLElement>) => {
    if (!heroRef.current) return
    const r = heroRef.current.getBoundingClientRect()
    const nx = (e.clientX - r.left) / r.width - 0.5
    const ny = (e.clientY - r.top) / r.height - 0.5
    gsap.to('.fp-hero-parallax', { x: -nx * 24, y: -ny * 16, duration: 0.7, ease: 'power2.out' })
  }

  // Spotlight hover on pricing cards
  const onSpotMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect()
    e.currentTarget.style.setProperty('--mx', `${e.clientX - r.left}px`)
    e.currentTarget.style.setProperty('--my', `${e.clientY - r.top}px`)
  }

  const activeTabIdx = TABS.findIndex((t) => t.id === tab)
  const featuredQuote = TESTIMONIALS[activeQuote]

  return (
    <div ref={rootRef} className="min-h-screen overflow-x-clip bg-[#09090b] text-[#f5f4f0]">
      {/* Floating Glass Pill Navbar */}
      <div className="fixed inset-x-0 top-0 z-50 flex justify-center px-3 pt-3 sm:px-4 sm:pt-4">
        <header
          className={`fp-nav flex w-full max-w-6xl items-center justify-between gap-3 border border-transparent px-3.5 py-2 sm:gap-4 sm:px-5 sm:py-2.5 ${
            scrolled ? 'is-scrolled' : ''
          }`}
        >
          <a href="#" className="flex shrink-0 items-center gap-2.5 whitespace-nowrap text-sm font-bold text-white">
            <img src={flickLogo} alt="Flick POS" className="h-7 w-7 rounded-md border border-white/15 object-cover" />
            <span>Flick POS</span>
          </a>

          <nav className="hidden items-center gap-6 whitespace-nowrap text-[13px] font-medium text-[#f5f4f0]/75 md:flex">
            {[
              { id: 'how', label: 'How it works' },
              { id: 'features', label: 'Live preview' },
              { id: 'pricing', label: 'Pricing' },
              { id: 'stories', label: 'Stories' },
              { id: 'faq', label: 'FAQ' },
            ].map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                className={`relative py-1 transition hover:text-white ${
                  activeNav === item.id ? 'text-white' : ''
                }`}
              >
                {item.label}
                {activeNav === item.id && (
                  <span className="absolute -bottom-1 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full bg-[#f3b27a]" />
                )}
              </a>
            ))}
          </nav>

          <a
            href="#pricing"
            className="shrink-0 whitespace-nowrap rounded-full bg-[#f5f4f0] px-4 py-1.5 text-xs font-semibold text-[#09090b] transition hover:bg-[#f3b27a]"
          >
            Start free
          </a>
        </header>
      </div>

      {/* 1. Framed Retail Storefront Hero */}
      <section ref={heroRef} onMouseMove={onHeroMove} className="fp-hero-wrap relative min-h-[100svh] sm:h-[105svh] sm:min-h-[680px]">
        <div
          className="fp-hero-frame relative flex min-h-[100svh] h-full w-full items-center justify-center overflow-hidden bg-[#151821]"
          style={{ clipPath: 'inset(0% 0% 0% 0% round 0px)' }}
        >
          {/* Mountain backdrop + warm alpine fallback gradient */}
          <div className="fp-hero-parallax pointer-events-none absolute inset-[-4%]">
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_65%,#d9a582_0%,#685872_32%,#1f2536_70%,#09090b_100%)]" />
            <img
              src={HERO_IMG}
              alt="Modern retail store glowing warmly at twilight"
              className="fp-hero-bg h-full w-full object-cover object-center opacity-90 will-change-transform"
              onError={(e) => {
                e.currentTarget.style.display = 'none'
              }}
            />
          </div>
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#09090b]/55 via-[#09090b]/25 to-[#09090b]" />

          {/* Copy */}
          <div className="fp-hero-copy relative z-10 flex w-full flex-col items-center justify-center px-4 py-24 text-center sm:px-6 sm:pt-20">
            <div className="fp-eyebrow mb-5 inline-flex max-w-full items-center gap-2 rounded-full border border-white/15 bg-black/35 px-3 py-1.5 text-[11px] font-medium text-[#f5f4f0]/90 backdrop-blur-md sm:mb-6 sm:px-3.5 sm:text-xs">
              <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#f3b27a]" />
              <span>Private beta testing · Not publicly available yet — stay tuned</span>
            </div>

            <h1 className="max-w-4xl text-[34px] font-bold leading-[1.05] tracking-tight text-white sm:text-6xl lg:text-[72px]">
              <span className="block">
                {['Billing,', 'stock', 'and'].map((w) => (
                  <span key={w} className="fp-word-mask mr-[0.22em]">
                    <span className="fp-word-inner">{w}</span>
                  </span>
                ))}
              </span>
              <span className="font-serif-display block font-normal italic text-[#f3b27a]">
                {['Khata,', 'made', 'simple.'].map((w) => (
                  <span key={w} className="fp-word-mask mr-[0.18em]">
                    <span className="fp-word-inner">{w}</span>
                  </span>
                ))}
              </span>
            </h1>

            <p className="fp-hero-sub mt-6 max-w-xl text-base leading-relaxed text-[#f5f4f0]/80 sm:text-lg">
              Make bills in seconds, track every item on your shelf, and keep customer balances
              accurate—even when the internet stops during rush hour.
            </p>

            <div className="fp-hero-sub mt-9 flex flex-wrap items-center justify-center gap-3.5">
              <a
                href="mailto:admin.flickpos@gmail.com?subject=Flick%20POS%20Free%20Beta%20Request"
                className="rounded-full bg-[#f5f4f0] px-6 py-3 text-sm font-semibold text-[#09090b] transition hover:bg-[#f3b27a]"
              >
                Request free beta
              </a>
              <a
                href="https://www.instagram.com/vansh._.patel31/"
                target="_blank"
                rel="noreferrer"
                className="rounded-full border border-white/25 bg-black/35 px-6 py-3 text-sm font-medium text-white backdrop-blur-md transition hover:border-white/50 hover:bg-white/10"
              >
                Msg on Instagram
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Masked Endless Shop-Types Marquee */}
      <div className="fp-marquee-mask overflow-hidden border-y border-white/10 py-6">
        <div className="fp-marquee-track items-center gap-14 text-sm font-medium tracking-wide text-[#f5f4f0]/55">
          {[...SHOP_MARQUEE, ...SHOP_MARQUEE].map((shop, i) => (
            <span key={`${shop}-${i}`} className="flex items-center gap-14 whitespace-nowrap">
              <span className={i % 2 === 0 ? 'font-serif-display text-lg text-[#f5f4f0]/75' : ''}>{shop}</span>
              <span className="h-1 w-1 rounded-full bg-[#f3b27a]/70" />
            </span>
          ))}
        </div>
      </div>

      {/* KPI Strip */}
      <section className="mx-auto max-w-6xl px-6 py-16">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { target: 0, prefix: '₹', suffix: '', label: 'Cost to start on your first counter' },
            { target: 1, prefix: '', suffix: ' tap', label: 'To split Cash and Khata on one bill' },
            { target: 1, prefix: '', suffix: ' min', label: 'To match your cash drawer at night' },
            { target: 100, prefix: '', suffix: '%', label: 'Safe billing during internet cuts' },
          ].map((k) => (
            <div key={k.label} className="fp-glass fp-reveal rounded-2xl p-6">
              <p className="fp-count tabular-nums text-4xl font-bold text-[#f3b27a]" data-target={k.target} data-prefix={k.prefix} data-suffix={k.suffix}>
                {k.prefix}0{k.suffix}
              </p>
              <p className="mt-2 text-sm text-[#f5f4f0]/65">{k.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 3. Auto-Advancing 4-Step "How It Works" */}
      <section id="how" className="mx-auto max-w-6xl px-6 py-20">
        <div className="mb-12 max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#f3b27a]">How it works</p>
          <h2 className="mt-3 text-3xl font-bold text-white sm:text-5xl">
            From first scan to <span className="font-serif-display font-normal italic text-[#f3b27a]">closing time.</span>
          </h2>
        </div>

        <div
          onMouseEnter={() => setHowHovered(true)}
          onMouseLeave={() => setHowHovered(false)}
          className="grid items-stretch gap-8 lg:grid-cols-12"
        >
          <div className="space-y-3 lg:col-span-5">
            {HOW_STEPS.map((s, idx) => {
              const active = activeStep === idx
              return (
                <button
                  key={s.num}
                  type="button"
                  onClick={() => setActiveStep(idx)}
                  className={`relative block w-full overflow-hidden rounded-2xl border p-5 text-left transition ${
                    active ? 'border-[#f3b27a]/45 bg-white/[0.06]' : 'border-white/10 bg-white/[0.02] opacity-65 hover:opacity-100'
                  }`}
                >
                  <div className="flex items-center justify-between text-xs font-semibold">
                    <span className={active ? 'text-[#f3b27a]' : 'text-white/45'}>STEP {s.num}</span>
                  </div>
                  <h3 className="mt-1.5 text-lg font-bold text-white">{s.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#f5f4f0]/65">{s.desc}</p>
                  {active && (
                    <div className="absolute inset-x-0 bottom-0 h-[2px] bg-white/10">
                      <div key={activeStep} data-paused={howHovered} className="fp-step-bar h-full bg-[#f3b27a]" />
                    </div>
                  )}
                </button>
              )
            })}
          </div>

          {/* Right photo panel with panning + glass Flick POS step card */}
          <div className="relative min-h-[380px] overflow-hidden rounded-3xl border border-white/10 lg:col-span-7">
            <img
              src={HOW_IMG}
              alt="Shopkeeper scanning a product at a warm-lit wooden counter"
              className="absolute inset-0 h-full w-full object-cover transition-transform duration-1000 ease-out"
              style={{ transform: `scale(1.14) translateX(${(activeStep - 1.5) * -3}%)` }}
              onError={(e) => {
                e.currentTarget.style.display = 'none'
              }}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#09090b]/90 via-[#09090b]/35 to-[#09090b]/25" />

            <div className="relative z-10 flex h-full items-center justify-center p-6 sm:p-10">
              <div className="fp-glass w-full max-w-md rounded-2xl p-6 shadow-2xl">
                {activeStep === 0 && (
                  <div className="space-y-4">
                    <div className="relative flex h-24 items-center justify-center overflow-hidden rounded-xl border border-white/15 bg-black/40">
                      <div className="fp-scan-beam absolute inset-x-5 top-0 h-[2px] bg-[#f3b27a]" />
                      <div className="flex gap-1">
                        {[3, 1, 2, 4, 1, 3, 2, 1, 4, 2, 1, 3].map((w, i) => (
                          <div key={i} className="h-11 bg-white/90" style={{ width: `${w * 3}px` }} />
                        ))}
                      </div>
                    </div>
                    <div className="rounded-xl border border-emerald-400/30 bg-emerald-500/15 px-4 py-3 text-xs font-medium text-emerald-200">
                      ✓ Added: Tata Sampann Toor Dal (1 kg) · ₹170
                    </div>
                  </div>
                )}

                {activeStep === 1 && (
                  <div className="space-y-3">
                    <div className="rounded-xl border border-amber-400/30 bg-amber-500/15 px-4 py-2.5 text-xs font-semibold text-amber-200">
                      No internet right now · Still billing normally
                    </div>
                    <div className="rounded-xl border border-white/10 bg-black/35 p-4 text-xs">
                      <p className="font-bold text-white">Bill #1048 saved safely on your phone</p>
                      <p className="mt-1.5 text-[#f5f4f0]/65">Automatic backup runs the moment Wi-Fi or mobile data returns.</p>
                    </div>
                  </div>
                )}

                {activeStep === 2 && (
                  <div className="space-y-3">
                    <p className="text-xs font-semibold text-white/70">Bill ₹1,000 · Split Payment</p>
                    <div className="flex h-3 overflow-hidden rounded-sm bg-white/10">
                      <div className="w-[65%] bg-emerald-400" />
                      <div className="w-[35%] bg-[#f3b27a]" />
                    </div>
                    <div className="flex justify-between text-xs font-semibold tabular-nums">
                      <span className="text-emerald-300">Paid today: ₹650</span>
                      <span className="text-[#f3b27a]">Saved to Khata: ₹350</span>
                    </div>
                  </div>
                )}

                {activeStep === 3 && (
                  <div className="grid grid-cols-2 gap-3">
                    <div className="rounded-xl border border-white/10 bg-black/35 p-4">
                      <p className="text-xs text-white/60">Total sales</p>
                      <p className="tabular-nums mt-1 text-2xl font-bold text-white">₹24,920</p>
                    </div>
                    <div className="rounded-xl border border-[#f3b27a]/40 bg-[#f3b27a]/15 p-4">
                      <p className="text-xs text-[#f3b27a]">Cash in drawer</p>
                      <p className="tabular-nums mt-1 text-2xl font-bold text-[#f3b27a]">₹18,450</p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Scroll-Tilted Live Flick POS Interactive Preview */}
      <section id="features" className="fp-preview-section relative overflow-hidden py-24">
        <img
          src={FEATURES_IMG}
          alt=""
          className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-20"
          onError={(e) => {
            e.currentTarget.style.display = 'none'
          }}
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#09090b] via-[#09090b]/75 to-[#09090b]" />

        <div className="relative z-10 mx-auto max-w-6xl px-6 [perspective:1400px]">
          <div className="mx-auto mb-10 max-w-2xl text-center">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#f3b27a]">Live Preview</p>
            <h2 className="mt-3 text-3xl font-bold text-white sm:text-5xl">
              Try your daily <span className="font-serif-display font-normal italic text-[#f3b27a]">shop counter.</span>
            </h2>
            <p className="mt-3 text-sm text-[#f5f4f0]/65 sm:text-base">
              Add items, switch internet off, split bills with Khata, and check today’s drawer cash.
            </p>
          </div>

          {/* Sliding Tab Bar */}
          <div className="mx-auto mb-6 flex w-full max-w-xl overflow-x-auto rounded-full border border-white/10 bg-black/50 p-1 backdrop-blur-md sm:mb-8">
            <div className="relative grid w-full min-w-[400px] grid-cols-5">
              <div
                className="pointer-events-none absolute inset-y-0 w-1/5 rounded-full bg-[#f5f4f0] transition-transform duration-300 ease-out"
                style={{ transform: `translateX(${activeTabIdx * 100}%)` }}
              />
              {TABS.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTab(t.id)}
                  className={`relative z-10 whitespace-nowrap rounded-full px-2 py-2 text-xs font-semibold transition ${
                    tab === t.id ? 'text-[#09090b]' : 'text-[#f5f4f0]/70 hover:text-white'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          {/* Tilting App Window */}
          <div className="fp-preview-tilt fp-glass mx-auto max-w-5xl rounded-3xl p-4 shadow-[0_40px_100px_rgba(0,0,0,0.65)] sm:p-6">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
              <div className="flex items-center gap-2.5">
                <img src={flickLogo} alt="" className="h-6 w-6 rounded-md object-cover" />
                <span className="text-xs font-bold text-white">Sharma General Store · Counter 1</span>
              </div>
              <button
                type="button"
                onClick={() => setInternetOn(!internetOn)}
                className={`rounded-full border px-3 py-1 text-[11px] font-semibold transition ${
                  internetOn
                    ? 'border-emerald-400/30 bg-emerald-500/15 text-emerald-200'
                    : 'border-amber-400/35 bg-amber-500/15 text-amber-200'
                }`}
              >
                {internetOn ? '● Internet on · Backed up' : '● No internet · Still billing'}
              </button>
            </div>

            {tab === 'billing' && (
              <div className="grid gap-5 lg:grid-cols-12">
                <div className="lg:col-span-7">
                  <div className="mb-3 flex items-center justify-between">
                    <span className="text-xs font-semibold text-white/60">Current Bill ({items.length} items)</span>
                    <button
                      type="button"
                      onClick={addItem}
                      className="rounded-full bg-[#f3b27a] px-3.5 py-1.5 text-xs font-bold text-[#09090b] transition hover:bg-[#f6c59a]"
                    >
                      + Scan next item
                    </button>
                  </div>
                  <div className="divide-y divide-white/10 rounded-2xl border border-white/10 bg-black/30 px-4">
                    {items.map((item) => (
                      <div key={item.id} className="flex items-center justify-between py-3.5 text-sm">
                        <div>
                          <p className="font-semibold text-white">{item.name}</p>
                          <p className="tabular-nums text-xs text-white/50">{item.qty} × ₹{item.price}</p>
                        </div>
                        <span className="tabular-nums font-bold text-white">₹{item.qty * item.price}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex flex-col justify-between rounded-2xl border border-white/10 bg-black/30 p-5 lg:col-span-5">
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-white/60">Payment</span>
                      <button
                        type="button"
                        onClick={() => setSplitBill(!splitBill)}
                        className="rounded-full border border-white/15 bg-white/5 px-3 py-1 text-[11px] font-semibold text-[#f3b27a] hover:bg-white/10"
                      >
                        {splitBill ? 'Split with Khata' : 'Full Cash'}
                      </button>
                    </div>
                    <div className="mt-5 space-y-3 text-sm">
                      <div className="flex justify-between">
                        <span className="text-white/65">Bill total</span>
                        <span className="tabular-nums text-lg font-bold text-white">₹{total}</span>
                      </div>
                      <div className="flex justify-between text-emerald-300">
                        <span>Paid today</span>
                        <span className="tabular-nums font-semibold">₹{paidToday}</span>
                      </div>
                      <div className="flex justify-between border-t border-white/10 pt-3 text-[#f3b27a]">
                        <span>Saved to Khata</span>
                        <span className="tabular-nums font-semibold">₹{dueKhata}</span>
                      </div>
                    </div>
                  </div>
                  <div className="mt-6 rounded-full bg-[#f5f4f0] py-2.5 text-center text-xs font-bold text-[#09090b]">
                    {internetOn ? 'Save bill & back up' : 'Save bill on phone'}
                  </div>
                </div>
              </div>
            )}

            {tab === 'khata' && (
              <div className="grid gap-4 sm:grid-cols-3">
                {[
                  { name: 'Ramesh Agarwal', note: 'Paid ₹800 last week', due: '₹1,420' },
                  { name: 'Suresh Traders', note: 'Payment due Friday', due: '₹3,850' },
                  { name: 'Meena Sharma', note: 'Added from today’s bill', due: `₹${dueKhata || 207}` },
                ].map((c) => (
                  <div key={c.name} className="rounded-2xl border border-white/10 bg-black/30 p-5">
                    <p className="font-bold text-white">{c.name}</p>
                    <p className="tabular-nums mt-1.5 text-2xl font-bold text-[#f3b27a]">{c.due}</p>
                    <p className="mt-1 text-xs text-white/55">{c.note}</p>
                  </div>
                ))}
              </div>
            )}

            {tab === 'stock' && (
              <div className="grid gap-4 sm:grid-cols-3">
                {[
                  { name: 'Tata Toor Dal (1 kg)', qty: '42 packs left', status: 'In stock', cls: 'text-emerald-300' },
                  { name: 'Fortune Oil (1 L)', qty: '6 bottles left', status: 'Running low', cls: 'text-amber-300' },
                  { name: 'Amul Gold Milk', qty: '3 packs left', status: 'Order soon', cls: 'text-rose-300' },
                ].map((s) => (
                  <div key={s.name} className="rounded-2xl border border-white/10 bg-black/30 p-5">
                    <p className={`text-xs font-semibold ${s.cls}`}>{s.status}</p>
                    <p className="mt-2 font-bold text-white">{s.name}</p>
                    <p className="mt-1 text-xs text-white/55">{s.qty}</p>
                  </div>
                ))}
              </div>
            )}

            {tab === 'cash' && (
              <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
                <div>
                  <button
                    type="button"
                    onClick={() => setDrawerOnly(!drawerOnly)}
                    className="rounded-full border border-[#f3b27a]/40 bg-[#f3b27a]/15 px-4 py-2 text-xs font-semibold text-[#f3b27a]"
                  >
                    Switch to {drawerOnly ? 'Total sales' : 'Cash in drawer'}
                  </button>
                  <p className="mt-3 text-sm text-white/65">
                    Showing {drawerOnly ? 'physical cash expected in your drawer.' : 'all billed sales including Khata and online.'}
                  </p>
                </div>
                <p className="tabular-nums text-5xl font-bold text-white">{drawerOnly ? '₹18,450' : '₹24,920'}</p>
              </div>
            )}

            {tab === 'staff' && (
              <div className="grid gap-4 sm:grid-cols-3">
                {[
                  { role: 'Shop Owner', access: 'Full control · Fingerprint locked' },
                  { role: 'Counter Staff', access: 'Billing, scanning & receipts' },
                  { role: 'Store Manager', access: 'Stock updates & daily totals' },
                ].map((r) => (
                  <div key={r.role} className="rounded-2xl border border-white/10 bg-black/30 p-5">
                    <p className="font-bold text-white">{r.role}</p>
                    <p className="mt-1.5 text-xs text-white/60">{r.access}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Comparison Table */}
      <section className="mx-auto max-w-6xl px-6 py-20">
        <div className="mb-10 max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#f3b27a]">Why shops switch</p>
          <h2 className="mt-3 text-3xl font-bold text-white sm:text-4xl">
            Paper registers vs <span className="font-serif-display font-normal italic text-[#f3b27a]">Flick POS</span>
          </h2>
        </div>

        <div className="fp-glass overflow-hidden rounded-2xl">
          <div className="hidden grid-cols-3 border-b border-white/10 px-6 py-4 text-xs font-semibold uppercase tracking-wider text-[#f3b27a] sm:grid">
            <span>Daily task</span>
            <span>Old way</span>
            <span>With Flick POS</span>
          </div>
          <div className="divide-y divide-white/10">
            {COMPARISON.map((r) => (
              <div key={r.task} className="grid gap-2 px-6 py-4 text-sm sm:grid-cols-3 sm:gap-4">
                <p className="font-semibold text-white">{r.task}</p>
                <p className="text-white/45">{r.old}</p>
                <p className="font-medium text-emerald-300">✓ {r.now}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Pricing with Monthly/Yearly Animated Counter & Spotlight */}
      <section id="pricing" className="mx-auto max-w-6xl px-6 py-24">
        <div className="mx-auto mb-12 max-w-2xl text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#f3b27a]">Pricing</p>
          <h2 className="mt-3 text-3xl font-bold text-white sm:text-5xl">
            Free to start. <span className="font-serif-display font-normal italic text-[#f3b27a]">Simple</span> when you grow.
          </h2>
          <p className="mt-3 text-sm text-[#f5f4f0]/65 sm:text-base">
            No hidden charges, no forced hardware, and no complicated contracts.
          </p>

          <div className="mt-7 inline-flex items-center rounded-full border border-white/10 bg-white/[0.04] p-1 text-xs font-semibold">
            <button
              type="button"
              onClick={() => setYearly(false)}
              className={`rounded-full px-4 py-1.5 transition ${!yearly ? 'bg-[#f5f4f0] text-[#09090b]' : 'text-white/65 hover:text-white'}`}
            >
              Monthly
            </button>
            <button
              type="button"
              onClick={() => setYearly(true)}
              className={`rounded-full px-4 py-1.5 transition ${yearly ? 'bg-[#f5f4f0] text-[#09090b]' : 'text-white/65 hover:text-white'}`}
            >
              Yearly <span className="ml-1 text-emerald-500">Save 20%</span>
            </button>
          </div>
        </div>

        <div className="fp-plans-grid grid items-stretch gap-6 md:grid-cols-3">
          {PLANS.map((p) => {
            const perMonth = yearly ? Math.round(p.monthly * 0.8) : p.monthly
            return (
              <div
                key={p.id}
                data-featured={p.featured ? 'true' : undefined}
                onMouseMove={onSpotMove}
                className={`fp-plan-card fp-spot-card flex flex-col justify-between rounded-3xl border ${
                  p.featured
                    ? 'border-white/25 bg-[#f5f4f0] text-[#09090b] shadow-[0_30px_80px_rgba(243,178,122,0.16)]'
                    : 'border-white/10 bg-[#111216] text-white'
                }`}
              >
                <div>
                  {p.featured && (
                    <div className="relative h-11 overflow-hidden">
                      <img src={RIBBON_IMG} alt="" className="h-full w-full object-cover" onError={(e) => { e.currentTarget.style.display = 'none' }} />
                      <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-r from-[#23252d]/80 via-[#4a423b]/60 to-[#23252d]/80 text-xs font-semibold text-white">
                        Best for most shops
                      </div>
                    </div>
                  )}

                  <div className="p-8">
                    <h3 className="text-xl font-bold">{p.name}</h3>
                    <p className={`mt-1.5 text-sm ${p.featured ? 'text-black/60' : 'text-white/55'}`}>{p.blurb}</p>

                    <div className="mt-6 flex items-baseline gap-2.5">
                      <span className="tabular-nums text-5xl font-bold">
                        <AnimatedRupee value={perMonth} />
                      </span>
                      <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${p.featured ? 'bg-black/10 text-black/80' : 'bg-white/10 text-white/75'}`}>
                        {p.unit}
                      </span>
                    </div>
                    <p className={`mt-1.5 text-xs ${p.featured ? 'text-black/50' : 'text-white/45'}`}>
                      {yearly ? `per month, ₹${(perMonth * 12).toLocaleString('en-IN')} billed yearly` : 'per month, billed monthly'}
                    </p>

                    <ul className={`mt-7 space-y-3 border-t pt-6 text-sm ${p.featured ? 'border-black/10' : 'border-white/10'}`}>
                      {p.features.map((f) => (
                        <li key={f} className="flex items-center gap-2.5">
                          <span className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-sm text-[10px] font-bold ${p.featured ? 'bg-[#09090b] text-white' : 'bg-white/15 text-[#f3b27a]'}`}>
                            ✓
                          </span>
                          <span>{f}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="px-8 pb-8">
                  <a
                    href="#cta"
                    className={`block rounded-full py-3 text-center text-sm font-semibold transition ${
                      p.featured
                        ? 'bg-[#09090b] text-white hover:bg-[#1e1f24]'
                        : 'bg-[#f5f4f0] text-[#09090b] hover:bg-[#f3b27a]'
                    }`}
                  >
                    {p.cta}
                  </a>
                </div>
              </div>
            )
          })}
        </div>
      </section>

      {/* 6. Featured Cycling Testimonials */}
      <section id="stories" className="mx-auto max-w-6xl px-6 py-20">
        <div className="mb-12 max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#f3b27a]">Shop stories</p>
          <h2 className="mt-3 text-3xl font-bold text-white sm:text-5xl">
            Trusted by everyday <span className="font-serif-display font-normal italic text-[#f3b27a]">shop owners.</span>
          </h2>
        </div>

        <div className="grid gap-6 lg:grid-cols-12">
          <div className="fp-glass flex flex-col justify-between rounded-3xl p-8 sm:p-10 lg:col-span-7">
            <blockquote key={activeQuote} className="font-serif-display text-2xl leading-snug text-white sm:text-4xl">
              “{featuredQuote.quote}”
            </blockquote>
            <div className="mt-8 flex items-center justify-between border-t border-white/10 pt-5">
              <div>
                <p className="text-sm font-bold text-white">{featuredQuote.name}</p>
                <p className="text-xs text-white/55">{featuredQuote.role}</p>
              </div>
              <span className="rounded-full border border-[#f3b27a]/40 bg-[#f3b27a]/15 px-3 py-1 text-xs font-semibold text-[#f3b27a]">
                {featuredQuote.tag}
              </span>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:col-span-5 lg:grid-cols-1">
            {TESTIMONIALS.map((t, i) => (
              <button
                key={t.name}
                type="button"
                onClick={() => setActiveQuote(i)}
                className={`rounded-2xl border p-4 text-left transition ${
                  i === activeQuote
                    ? 'border-[#f3b27a]/50 bg-white/[0.08]'
                    : 'border-white/10 bg-white/[0.02] opacity-70 hover:opacity-100'
                }`}
              >
                <p className="text-sm font-bold text-white">{t.name}</p>
                <p className="text-xs text-white/55">{t.role}</p>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="mx-auto max-w-3xl px-6 py-20">
        <h2 className="text-center text-3xl font-bold text-white sm:text-4xl">Common questions</h2>
        <div className="mt-10 divide-y divide-white/10 border-y border-white/10">
          {FAQS.map((item, idx) => (
            <div key={item.q}>
              <button
                type="button"
                onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                className="flex w-full items-center justify-between py-5 text-left text-sm font-semibold text-white"
              >
                <span>{item.q}</span>
                <span className="ml-4 text-lg text-[#f3b27a]">{openFaq === idx ? '−' : '+'}</span>
              </button>
              {openFaq === idx && (
                <p className="pb-5 pr-8 text-sm leading-relaxed text-[#f5f4f0]/65">{item.a}</p>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* 7. Window-Opening CTA with Alpine Pennant Flags */}
      <section id="cta" className="mx-auto max-w-6xl px-6 pb-20 pt-6">
        <div className="fp-cta-window relative overflow-hidden rounded-[28px] border border-white/15 px-6 py-20 text-center sm:px-12 sm:py-24">
          <img
            src={CTA_IMG}
            alt="Minimalist neighborhood retail store at twilight"
            className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-80"
            onError={(e) => {
              e.currentTarget.style.display = 'none'
            }}
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#09090b]/55 via-[#09090b]/50 to-[#09090b]/85" />

          {/* Subtle fluttering flags string */}
          <svg className="pointer-events-none absolute inset-x-0 top-0 h-28 w-full opacity-80" viewBox="0 0 1200 110" preserveAspectRatio="xMidYMin slice" aria-hidden="true">
            <path d="M-20 18 Q 600 72 1220 14" fill="none" stroke="rgba(255,255,255,0.45)" strokeWidth="1.2" />
            {['#3b82f6', '#f5f4f0', '#ef4444', '#10b981', '#eab308'].flatMap((c, ci) =>
              [0, 1, 2].map((j) => {
                const idx = j * 5 + ci
                const x = 60 + idx * 74
                const t = x / 1200
                const y = (1 - t) * (1 - t) * 18 + 2 * (1 - t) * t * 72 + t * t * 14
                return (
                  <g key={`${ci}-${j}`} transform={`translate(${x} ${y})`}>
                    <path className="fp-flag" style={{ animationDelay: `${idx * 0.2}s` }} d="M-11 0 H11 L10 26 L-10 27 Z" fill={c} opacity="0.88" />
                  </g>
                )
              })
            )}
          </svg>

          <div className="relative z-10 mx-auto max-w-2xl">
            <h2 className="text-3xl font-bold text-white sm:text-5xl">
              Ready to make billing <span className="font-serif-display font-normal italic text-[#f3b27a]">effortless?</span>
            </h2>
            <p className="mx-auto mt-4 max-w-lg text-sm text-[#f5f4f0]/80 sm:text-base">
              Flick POS is currently in beta testing and not publicly available yet. Request free
              beta access or message on Instagram — stay tuned!
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-3.5">
              <a href="mailto:admin.flickpos@gmail.com?subject=Flick%20POS%20Free%20Beta%20Request" className="rounded-full bg-[#f5f4f0] px-7 py-3 text-sm font-semibold text-[#09090b] transition hover:bg-[#f3b27a]">
                Request free beta
              </a>
              <a href="https://www.instagram.com/vansh._.patel31/" target="_blank" rel="noreferrer" className="rounded-full border border-white/30 bg-black/40 px-7 py-3 text-sm font-medium text-white backdrop-blur-md transition hover:bg-white/10">
                Msg on Instagram
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* 8. Footer with Giant Rising Serif Wordmark */}
      <footer className="fp-footer relative overflow-hidden border-t border-white/10 bg-[#09090b] pt-16">
        <div className="mx-auto grid max-w-6xl gap-10 px-6 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <div className="flex items-center gap-2 text-base font-bold text-white">
              <img src={flickLogo} alt="" className="h-6 w-6 rounded-md object-cover" />
              <span>Flick POS</span>
            </div>
            <p className="mt-3 text-xs leading-relaxed text-[#f5f4f0]/55">
              Simple billing, stock tracking and digital Khata built for everyday retail shops.
            </p>
          </div>
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-[#f3b27a]">Product</h4>
            <ul className="mt-3 space-y-2 text-xs text-[#f5f4f0]/60">
              <li><a href="#how" className="hover:text-white">How it works</a></li>
              <li><a href="#features" className="hover:text-white">Live preview</a></li>
              <li><a href="#pricing" className="hover:text-white">Pricing</a></li>
              <li><a href="#faq" className="hover:text-white">FAQ</a></li>
            </ul>
          </div>
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-[#f3b27a]">For Shops</h4>
            <ul className="mt-3 space-y-2 text-xs text-[#f5f4f0]/60">
              <li>Kirana &amp; Grocery</li>
              <li>Medical &amp; Pharmacy</li>
              <li>Supermarkets</li>
              <li>Hardware &amp; Apparel</li>
            </ul>
          </div>
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-[#f3b27a]">Support</h4>
            <ul className="mt-3 space-y-2 text-xs text-[#f5f4f0]/60">
              <li><a href="mailto:admin.flickpos@gmail.com" className="hover:text-white">admin.flickpos@gmail.com</a></li>
              <li><a href="https://github.com/Flick-Works" target="_blank" rel="noreferrer" className="hover:text-white">GitHub</a></li>
              <li><a href="#cta" className="hover:text-white">Start free</a></li>
            </ul>
          </div>
        </div>

        <div className="overflow-hidden px-3 pt-12 text-center sm:px-4 sm:pt-14">
          <p className="fp-footer-wordmark font-serif-display select-none text-[clamp(3.6rem,17vw,14rem)] leading-[0.82] text-white/90">
            Flick POS
          </p>
        </div>

        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 border-t border-white/10 px-6 py-6 text-xs text-white/45 sm:flex-row">
          <p>© {new Date().getFullYear()} Flick Works. All rights reserved.</p>
          <div className="flex items-center gap-4">
            <a href="https://github.com/Flick-Works" target="_blank" rel="noreferrer" className="hover:text-white">GitHub</a>
            <a href="mailto:admin.flickpos@gmail.com" className="hover:text-white">admin.flickpos@gmail.com</a>
          </div>
        </div>
      </footer>
    </div>
  )
}
