import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import heroBg from '../assets/pos-wallpaper.svg'

gsap.registerPlugin(ScrollTrigger)
ScrollTrigger.config({ ignoreMobileResize: true })

type PreviewTab = 'checkout' | 'khata' | 'inventory' | 'analytics'

interface CartItem {
  id: string
  name: string
  sku: string
  qty: number
  price: number
}

const INITIAL_CART: CartItem[] = [
  { id: '1', name: 'Tata Sampann Toor Dal (1kg)', sku: '89010588', qty: 2, price: 170 },
  { id: '2', name: 'Fortune Sunlite Oil (1L)', sku: '89014911', qty: 1, price: 165 },
  { id: '3', name: 'Amul Gold Milk (500ml)', sku: '89012620', qty: 3, price: 34 },
]

const EXTRA_SKUS: CartItem[] = [
  { id: '4', name: 'Aashirvaad Atta (5kg)', sku: '89017251', qty: 1, price: 245 },
  { id: '5', name: 'Maggi Masala Pack (12x)', sku: '89010580', qty: 1, price: 168 },
  { id: '6', name: 'Bru Instant Coffee (100g)', sku: '89010308', qty: 1, price: 210 },
]

const WORKFLOW_STEPS = [
  {
    num: '01',
    tag: 'CameraX + ML Kit',
    title: 'Point, scan, and add to cart in milliseconds.',
    desc: 'Built-in Google ML Kit vision turns any Android phone or tablet into a dedicated barcode terminal—no external scanner gun needed.',
    metric: '120ms',
    metricLabel: 'Average scan-to-cart time',
  },
  {
    num: '02',
    tag: 'Offline-First Engine',
    title: 'Wi-Fi drops. Your billing counter never does.',
    desc: 'Every bill writes directly to local Room SQLite (schema v7) with zero network wait, then auto-syncs to Cloud Firestore the instant signal returns.',
    metric: '0ms',
    metricLabel: 'Local checkout latency',
  },
  {
    num: '03',
    tag: 'Split Cash & Khata',
    title: 'Split Cash, Online, and Partial Udhaar on one bill.',
    desc: 'Collect partial payment at the counter and let Flick POS post only the remaining dueAmount to the customer’s Khata ledger with full bill notes.',
    metric: '100%',
    metricLabel: 'Automated due posting',
  },
  {
    num: '04',
    tag: 'Cash-in-Hand Clarity',
    title: 'Know Total Revenue vs actual Cash-in-Hand.',
    desc: 'Toggle between Total billed sales and real Cash-in-Hand across Staff History, Counter Analytics, and Admin Dashboards without changing filters.',
    metric: '24',
    metricLabel: 'Operational screens & routes',
  },
]

const FAQS = [
  {
    q: 'Does Flick POS work when the store has zero internet?',
    a: 'Yes. Flick POS is engineered offline-first on local Room SQLite storage. Checkout, ML Kit barcode scanning, inventory updates, and Khata entries continue at full speed offline and reconcile automatically with Cloud Firestore once online.',
  },
  {
    q: 'How does Partial Udhaar work at checkout?',
    a: 'During checkout, Flick POS stores paidAmount and dueAmount separately. Only the unpaid dueAmount is posted to the customer’s Khata ledger along with a bill note showing the total bill and paid portion.',
  },
  {
    q: 'What is the Total vs Cash-in-Hand toggle in v5.5?',
    a: 'Staff Sales History, Counter Analytics, and Admin Analytics include an in-card Total / Cash toggle. It lets owners instantly verify physical cash collected in the drawer versus total billed revenue including Udhaar and online payments.',
  },
  {
    q: 'Do we need specialized POS hardware to get started?',
    a: 'No. Flick POS runs on any Android 7.0+ phone or tablet and uses CameraX + Google ML Kit for barcode scanning, alongside biometric authentication for admin-level actions.',
  },
]

export default function FlickPosLanding() {
  const rootRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const heroStageRef = useRef<HTMLElement>(null)
  const pointerRef = useRef({ x: 0, y: 0, targetX: 0, targetY: 0 })
  const scrollBoostRef = useRef(0)

  const [isDark, setIsDark] = useState(false)
  const [activeTab, setActiveTab] = useState<PreviewTab>('checkout')
  const [cart, setCart] = useState<CartItem[]>(INITIAL_CART)
  const [skuIndex, setSkuIndex] = useState(0)
  const [isOffline, setIsOffline] = useState(false)
  const [partialUdhaar, setPartialUdhaar] = useState(true)
  const [cashOnly, setCashOnly] = useState(false)
  const [activeStep, setActiveStep] = useState(0)
  const [quarterly, setQuarterly] = useState(true)
  const [openFaq, setOpenFaq] = useState<number | null>(0)

  const billTotal = cart.reduce((sum, item) => sum + item.qty * item.price, 0)
  const paidAmount = partialUdhaar ? Math.round(billTotal * 0.65) : billTotal
  const dueAmount = billTotal - paidAmount

  const handleSimulateScan = () => {
    const nextItem = EXTRA_SKUS[skuIndex % EXTRA_SKUS.length]
    setCart((prev) => {
      const exists = prev.find((i) => i.id === nextItem.id)
      if (exists) {
        return prev.map((i) => (i.id === nextItem.id ? { ...i, qty: i.qty + 1 } : i))
      }
      return [...prev, nextItem]
    })
    setSkuIndex((i) => i + 1)
  }

  // 3D Depth Particles + Mouse Parallax Canvas Overlay
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let rafId = 0
    let width = (canvas.width = window.innerWidth)
    let height = (canvas.height = window.innerHeight)

    const handleResize = () => {
      if (!canvas) return
      width = canvas.width = window.innerWidth
      height = canvas.height = window.innerHeight
    }
    window.addEventListener('resize', handleResize)

    const handlePointerMove = (e: PointerEvent) => {
      pointerRef.current.targetX = (e.clientX / width - 0.5) * 2
      pointerRef.current.targetY = (e.clientY / height - 0.5) * 2
    }
    window.addEventListener('pointermove', handlePointerMove, { passive: true })

    const particles = Array.from({ length: 72 }, (_, i) => {
      const depth = i % 3 === 0 ? 1.8 : i % 3 === 1 ? 1.0 : 0.45
      return {
        x: Math.random() * width,
        y: Math.random() * height,
        r: (Math.random() * 2.2 + 0.8) * depth,
        vx: (Math.random() * 0.4 + 0.15) * depth,
        vy: -(Math.random() * 0.35 + 0.08) * depth,
        alpha: Math.random() * 0.65 + 0.25,
        depth,
      }
    })

    const render = () => {
      pointerRef.current.x += (pointerRef.current.targetX - pointerRef.current.x) * 0.06
      pointerRef.current.y += (pointerRef.current.targetY - pointerRef.current.y) * 0.06
      scrollBoostRef.current *= 0.9

      ctx.clearRect(0, 0, width, height)

      for (const p of particles) {
        p.x += p.vx + scrollBoostRef.current * 0.35 * p.depth
        p.y += p.vy - scrollBoostRef.current * 1.4 * p.depth

        if (p.x > width + 20) p.x = -20
        if (p.x < -20) p.x = width + 20
        if (p.y < -20) p.y = height + 20
        if (p.y > height + 20) p.y = -20

        const px = p.x - pointerRef.current.x * 26 * p.depth
        const py = p.y - pointerRef.current.y * 18 * p.depth

        const grad = ctx.createRadialGradient(px, py, 0, px, py, p.r * 3.2)
        grad.addColorStop(0, `rgba(224, 247, 255, ${p.alpha})`)
        grad.addColorStop(0.4, `rgba(56, 189, 248, ${p.alpha * 0.65})`)
        grad.addColorStop(1, 'rgba(56, 189, 248, 0)')

        ctx.fillStyle = grad
        ctx.beginPath()
        ctx.arc(px, py, p.r * 3.2, 0, Math.PI * 2)
        ctx.fill()
      }

      rafId = requestAnimationFrame(render)
    }

    rafId = requestAnimationFrame(render)
    return () => {
      cancelAnimationFrame(rafId)
      window.removeEventListener('resize', handleResize)
      window.removeEventListener('pointermove', handlePointerMove)
    }
  }, [])

  // GSAP 3D Scroll Choreography
  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      gsap.to('.scroll-progress-bar', {
        scaleX: 1,
        ease: 'none',
        scrollTrigger: {
          trigger: rootRef.current,
          start: 'top top',
          end: 'bottom bottom',
          scrub: 0.2,
        },
      })

      gsap.from('.hero-anim', {
        y: 30,
        opacity: 0,
        duration: 0.9,
        stagger: 0.1,
        ease: 'power3.out',
        clearProps: 'transform',
      })

      gsap.fromTo(
        '.hero-bg-layer',
        { scale: 1.04, yPercent: 0, rotateX: 0 },
        {
          scale: 1.28,
          yPercent: -6,
          rotateX: 4,
          ease: 'none',
          scrollTrigger: {
            trigger: '.hero-sticky-stage',
            start: 'top top',
            end: 'bottom top',
            scrub: 0.7,
            onUpdate: (self) => {
              scrollBoostRef.current = Math.min(8, Math.abs(self.getVelocity()) / 250)
            },
          },
        }
      )

      gsap.to('.hero-copy-layer', {
        y: -90,
        scale: 0.95,
        opacity: 0.1,
        ease: 'none',
        scrollTrigger: {
          trigger: '.hero-sticky-stage',
          start: '20% top',
          end: '85% top',
          scrub: 0.6,
        },
      })

      gsap.fromTo(
        '.hero-mist-layer',
        { opacity: 0.35, scale: 0.95 },
        {
          opacity: 0.85,
          scale: 1.2,
          ease: 'none',
          scrollTrigger: {
            trigger: '.hero-sticky-stage',
            start: 'top top',
            end: 'bottom top',
            scrub: 0.8,
          },
        }
      )

      gsap.fromTo(
        '.hero-device-frame',
        { rotateX: 16, scale: 0.9, y: 40 },
        {
          rotateX: 0,
          scale: 1,
          y: 0,
          ease: 'none',
          scrollTrigger: {
            trigger: '.hero-device-wrap',
            start: 'top 92%',
            end: 'top 25%',
            scrub: 0.8,
          },
        }
      )

      gsap.utils.toArray<HTMLElement>('.stat-counter').forEach((el) => {
        const target = parseFloat(el.dataset.target || '0')
        const decimals = parseInt(el.dataset.decimals || '0', 10)
        const prefix = el.dataset.prefix || ''
        const suffix = el.dataset.suffix || ''
        const obj = { val: 0 }

        gsap.to(obj, {
          val: target,
          duration: 1.4,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: el,
            start: 'top 90%',
            once: true,
          },
          onUpdate: () => {
            el.textContent = `${prefix}${obj.val.toFixed(decimals)}${suffix}`
          },
        })
      })

      gsap.utils.toArray<HTMLElement>('.workflow-step-card').forEach((card, idx) => {
        ScrollTrigger.create({
          trigger: card,
          start: 'top 55%',
          end: 'bottom 45%',
          onEnter: () => setActiveStep(idx),
          onEnterBack: () => setActiveStep(idx),
        })
      })

      gsap.from('.bento-card', {
        y: 36,
        rotateX: 8,
        opacity: 0,
        duration: 0.75,
        stagger: 0.08,
        ease: 'power3.out',
        clearProps: 'all',
        scrollTrigger: {
          trigger: '.bento-grid',
          start: 'top 95%',
          once: true,
        },
      })

      gsap.from('.pricing-card', {
        y: 30,
        rotateX: 6,
        opacity: 0,
        duration: 0.7,
        stagger: 0.1,
        ease: 'power3.out',
        clearProps: 'all',
        scrollTrigger: {
          trigger: '.pricing-grid',
          start: 'top 95%',
          once: true,
        },
      })

      if (typeof document !== 'undefined' && 'fonts' in document) {
        document.fonts.ready.then(() => ScrollTrigger.refresh())
      }
      setTimeout(() => ScrollTrigger.refresh(), 350)
    }, rootRef)

    return () => ctx.revert()
  }, [])

  const handleHeroMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    if (!heroStageRef.current) return
    const rect = heroStageRef.current.getBoundingClientRect()
    const nx = (e.clientX - rect.left) / rect.width - 0.5
    const ny = (e.clientY - rect.top) / rect.height - 0.5
    gsap.to('.hero-bg-tilt', {
      rotateY: nx * 5,
      rotateX: -ny * 4,
      x: -nx * 18,
      y: -ny * 12,
      duration: 0.6,
      ease: 'power2.out',
    })
  }

  // Theme tokens for seamless Light (White) & Dark (Midnight Cyan) mode
  const pageBg = isDark ? 'bg-[#050B16] text-slate-100' : 'bg-[#F8FAFC] text-slate-900'
  const cardBg = isDark
    ? 'border-cyan-300/15 bg-[#0A1426]/90 text-slate-100'
    : 'border-slate-200 bg-white text-slate-900 shadow-xs'
  const innerBg = isDark
    ? 'border-cyan-300/15 bg-[#060E1C]'
    : 'border-slate-200/80 bg-slate-50'
  const innerTileBg = isDark
    ? 'border-cyan-300/15 bg-[#091528]'
    : 'border-slate-200 bg-white'
  const headingCls = isDark ? 'text-white' : 'text-slate-950'
  const subTextCls = isDark ? 'text-slate-400' : 'text-slate-600'
  const kickerCls = isDark ? 'text-cyan-400' : 'text-sky-600'

  return (
    <div ref={rootRef} className={`relative min-h-screen overflow-x-clip transition-colors duration-300 ${pageBg}`}>
      {/* Top Scroll Progress Bar */}
      <div className={`fixed inset-x-0 top-0 z-[60] h-[3px] ${isDark ? 'bg-slate-900/80' : 'bg-slate-200/70'}`}>
        <div
          className={`scroll-progress-bar h-full origin-left scale-x-0 ${
            isDark
              ? 'bg-gradient-to-r from-cyan-400 via-sky-400 to-indigo-400'
              : 'bg-gradient-to-r from-sky-600 via-cyan-500 to-indigo-600'
          }`}
        />
      </div>

      {/* Navbar */}
      <header
        className={`sticky top-0 z-50 border-b backdrop-blur-xl transition-colors duration-300 ${
          isDark ? 'border-cyan-400/15 bg-[#050B16]/80' : 'border-slate-200/90 bg-white/85'
        }`}
      >
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-4 py-3 sm:gap-4 sm:px-6 sm:py-3.5">
          <a
            href="#"
            className={`flex shrink-0 items-center gap-2 whitespace-nowrap text-base font-bold tracking-tight sm:gap-2.5 sm:text-lg ${headingCls}`}
          >
            <img
              src={heroBg}
              alt="Flick POS"
              className={`h-8 w-8 shrink-0 rounded-lg border object-cover shadow-md ${
                isDark
                  ? 'border-cyan-400/40 shadow-cyan-500/25'
                  : 'border-sky-200 shadow-sky-600/15'
              }`}
            />
            <span>Flick POS</span>
            <span
              className={`hidden rounded-md border px-2 py-0.5 text-[10px] font-semibold sm:inline-block ${
                isDark
                  ? 'border-cyan-400/30 bg-cyan-500/10 text-cyan-300'
                  : 'border-sky-200 bg-sky-50 text-sky-700'
              }`}
            >
              v5.5
            </span>
          </a>

          <nav
            className={`hidden items-center gap-7 whitespace-nowrap text-sm font-medium lg:flex ${
              isDark ? 'text-slate-300' : 'text-slate-600'
            }`}
          >
            <a href="#preview" className={`transition ${isDark ? 'hover:text-cyan-300' : 'hover:text-slate-950'}`}>
              Interactive UI
            </a>
            <a href="#workflow" className={`transition ${isDark ? 'hover:text-cyan-300' : 'hover:text-slate-950'}`}>
              How It Works
            </a>
            <a href="#capabilities" className={`transition ${isDark ? 'hover:text-cyan-300' : 'hover:text-slate-950'}`}>
              Capabilities
            </a>
            <a href="#pricing" className={`transition ${isDark ? 'hover:text-cyan-300' : 'hover:text-slate-950'}`}>
              Pricing
            </a>
            <a href="#faq" className={`transition ${isDark ? 'hover:text-cyan-300' : 'hover:text-slate-950'}`}>
              FAQ
            </a>
          </nav>

          <div className="flex shrink-0 items-center gap-2 whitespace-nowrap sm:gap-2.5">
            {/* White / Dark Mode Toggle */}
            <button
              type="button"
              onClick={() => setIsDark(!isDark)}
              aria-label="Toggle color mode"
              className={`flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition sm:px-3 ${
                isDark
                  ? 'border-cyan-400/30 bg-[#0A162B] text-cyan-200 hover:border-cyan-300/60'
                  : 'border-slate-300 bg-slate-100 text-slate-800 hover:bg-slate-200'
              }`}
            >
              <span>{isDark ? '☀' : '☾'}</span>
              <span className="hidden sm:inline">{isDark ? 'Light Mode' : 'Dark Mode'}</span>
            </button>

            <a
              href="#cta"
              className={`rounded-lg px-3 py-1.5 text-xs font-bold shadow-sm transition sm:px-4 sm:py-2 sm:text-sm ${
                isDark
                  ? 'bg-cyan-400 text-slate-950 hover:bg-cyan-300'
                  : 'bg-slate-950 text-white hover:bg-sky-600'
              }`}
            >
              <span className="hidden sm:inline">Book Live </span>Demo
            </a>
          </div>
        </div>
      </header>

      {/* 3D Scroll-Driven Moonlit Hero Stage */}
      <section
        ref={heroStageRef}
        onMouseMove={handleHeroMouseMove}
        className="hero-sticky-stage relative h-[185vh]"
      >
        <div className="sticky top-0 flex h-svh w-full items-center justify-center overflow-hidden [perspective:1400px]">
          {/* Layer 1: POS Wallpaper with 3D Scroll Zoom + Mouse Tilt */}
          <div className="hero-bg-tilt pointer-events-none absolute inset-0 sm:inset-[-4%] [transform-style:preserve-3d]">
            <img
              src={heroBg}
              alt="Flick POS dark tech backdrop"
              className="hero-bg-layer h-full w-full object-cover object-center will-change-transform"
            />
          </div>

          {/* Layer 2: Atmospheric Depth & Mode-Aware Horizon Transition */}
          <div
            className={`pointer-events-none absolute inset-0 transition-colors duration-300 ${
              isDark
                ? 'bg-gradient-to-b from-[#040914]/65 via-[#050C1B]/40 to-[#050B16]'
                : 'bg-gradient-to-b from-[#040914]/55 via-[#061830]/35 to-[#F8FAFC]'
            }`}
          />
          <div className="hero-mist-layer pointer-events-none absolute inset-x-0 bottom-0 h-[45%] bg-[radial-gradient(ellipse_70%_60%_at_50%_100%,rgba(56,189,248,0.28),transparent)]" />

          {/* Layer 3: Foreground 3D Luminous Particles Canvas */}
          <canvas ref={canvasRef} className="pointer-events-none absolute inset-0 h-full w-full" />

          {/* Layer 4: Floating Hero Copy */}
          <div className="hero-copy-layer relative z-10 mx-auto max-w-4xl px-6 text-center">
            <div className="hero-anim mb-6 inline-flex items-center gap-2 rounded-md border border-cyan-300/35 bg-[#071426]/80 px-3.5 py-1.5 text-xs font-semibold text-cyan-200 backdrop-blur-md">
              <span className="h-2 w-2 rounded-sm bg-cyan-400 shadow-[0_0_8px_#22d3ee]" />
              Flick POS v5.5 • Offline-First Multi-Tenant Retail OS
            </div>

            <h1 className="hero-anim text-4xl font-extrabold tracking-tight text-white drop-shadow-[0_6px_30px_rgba(0,0,0,0.65)] sm:text-6xl sm:leading-[1.06]">
              Bill every counter at{' '}
              <span className="bg-gradient-to-r from-cyan-300 via-sky-200 to-teal-300 bg-clip-text text-transparent">
                zero-latency speed.
              </span>
            </h1>

            <p className="hero-anim mx-auto mt-6 max-w-2xl text-base leading-relaxed text-slate-100/95 drop-shadow sm:text-lg">
              The modern Point-of-Sale, inventory, and digital Khata platform engineered for Indian
              retail and franchises. Runs offline on Room SQLite and syncs in real time with Cloud
              Firestore.
            </p>

            <div className="hero-anim mt-8 flex flex-wrap items-center justify-center gap-3.5">
              <a
                href="#pricing"
                className="rounded-lg bg-cyan-400 px-6 py-3 text-sm font-bold text-slate-950 shadow-xl shadow-cyan-500/25 transition hover:-translate-y-0.5 hover:bg-cyan-300"
              >
                Start 14-Day Free Trial
              </a>
              <a
                href="#preview"
                className="rounded-lg border border-cyan-200/40 bg-[#071426]/80 px-6 py-3 text-sm font-semibold text-cyan-100 backdrop-blur-md transition hover:border-cyan-300/75 hover:bg-[#0B1E38]/90"
              >
                Explore 3D Interactive UI ↓
              </a>
            </div>

            <p className="hero-anim mt-10 font-mono-num text-[11px] uppercase tracking-[0.25em] text-cyan-100/80 drop-shadow">
              Scroll to dive through the horizon
            </p>
          </div>
        </div>
      </section>

      {/* 3D Scroll-Scrubbed Interactive POS Simulator */}
      <section id="preview" className="relative z-20 -mt-36 mx-auto max-w-6xl px-6 pb-20">
        <div className="hero-device-wrap [perspective:1400px]">
          <div
            className={`hero-device-frame mx-auto max-w-5xl rounded-2xl border p-3 backdrop-blur-2xl sm:p-5 ${
              isDark
                ? 'border-cyan-300/25 bg-[#091324]/90 shadow-[0_32px_90px_-15px_rgba(34,211,238,0.22)]'
                : 'border-slate-200/90 bg-white/95 shadow-[0_30px_80px_-20px_rgba(15,23,42,0.18)]'
            }`}
          >
            {/* Simulator Top Chrome */}
            <div
              className={`flex flex-wrap items-center justify-between gap-3 border-b pb-4 ${
                isDark ? 'border-cyan-300/15' : 'border-slate-100'
              }`}
            >
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-1.5">
                  <span className="h-3 w-3 rounded-sm bg-rose-400" />
                  <span className="h-3 w-3 rounded-sm bg-amber-400" />
                  <span className="h-3 w-3 rounded-sm bg-emerald-400" />
                </div>
                <span className={`text-xs font-semibold ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>
                  Counter #01 • {isOffline ? 'Offline Mode (Room SQLite)' : 'Cloud Synced (Firestore)'}
                </span>
                <button
                  onClick={() => setIsOffline(!isOffline)}
                  className={`rounded-md border px-2.5 py-0.5 text-[11px] font-semibold transition ${
                    isOffline
                      ? isDark
                        ? 'border-amber-400/40 bg-amber-500/15 text-amber-200'
                        : 'border-amber-300 bg-amber-50 text-amber-800'
                      : isDark
                      ? 'border-emerald-400/40 bg-emerald-500/15 text-emerald-200'
                      : 'border-emerald-300 bg-emerald-50 text-emerald-800'
                  }`}
                >
                  {isOffline ? '● Offline Queue Active' : '● Online Sync Live'} (Toggle)
                </button>
              </div>

              <div
                className={`flex rounded-lg border p-1 text-xs ${
                  isDark ? 'border-cyan-300/20 bg-[#050B16]' : 'border-slate-200 bg-slate-100'
                }`}
              >
                {(['checkout', 'khata', 'inventory', 'analytics'] as PreviewTab[]).map((tab) => (
                  <button
                    key={tab}
                    onClick={() => setActiveTab(tab)}
                    className={`rounded-md px-3.5 py-1.5 font-semibold transition ${
                      activeTab === tab
                        ? isDark
                          ? 'bg-cyan-400 text-slate-950 shadow'
                          : 'bg-white text-slate-950 shadow-xs'
                        : isDark
                        ? 'text-slate-400 hover:text-cyan-200'
                        : 'text-slate-600 hover:text-slate-950'
                    }`}
                  >
                    {tab === 'checkout'
                      ? 'POS Checkout'
                      : tab === 'khata'
                      ? 'Khata Ledger'
                      : tab === 'inventory'
                      ? 'Inventory'
                      : 'Analytics'}
                  </button>
                ))}
              </div>
            </div>

            {/* Simulator Workspace */}
            <div className="mt-5 text-left">
              {activeTab === 'checkout' && (
                <div className="grid gap-4 md:grid-cols-3">
                  <div className={`rounded-xl border p-4 md:col-span-2 ${innerBg}`}>
                    <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                      <span className={`text-xs font-bold uppercase tracking-wider ${kickerCls}`}>
                        Active Bill • CameraX ML Kit Ready
                      </span>
                      <button
                        onClick={handleSimulateScan}
                        className={`rounded-md px-3 py-1 text-xs font-bold transition ${
                          isDark
                            ? 'bg-cyan-400 text-slate-950 hover:bg-cyan-300'
                            : 'bg-slate-950 text-white hover:bg-sky-600'
                        }`}
                      >
                        + Simulate Barcode Scan
                      </button>
                    </div>

                    <div
                      className={`divide-y rounded-xl border px-4 ${
                        isDark
                          ? 'divide-cyan-300/10 border-cyan-300/10 bg-[#091528]'
                          : 'divide-slate-200/80 border-slate-200 bg-white'
                      }`}
                    >
                      {cart.map((item) => (
                        <div key={item.id} className="flex items-center justify-between py-3 text-sm">
                          <div>
                            <p className={`font-semibold ${headingCls}`}>{item.name}</p>
                            <p className={`font-mono-num text-xs ${subTextCls}`}>
                              SKU {item.sku} • Qty {item.qty} × ₹{item.price}
                            </p>
                          </div>
                          <span className={`font-mono-num font-bold ${isDark ? 'text-cyan-300' : 'text-slate-950'}`}>
                            ₹{item.qty * item.price}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Split Payment Card */}
                  <div
                    className={`flex flex-col justify-between rounded-xl border p-5 ${
                      isDark
                        ? 'border-cyan-400/25 bg-gradient-to-b from-cyan-500/10 to-[#060E1C]'
                        : 'border-sky-200 bg-gradient-to-b from-sky-50/80 to-white'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between">
                        <span className={`text-xs font-bold uppercase tracking-wider ${kickerCls}`}>
                          Split Payment
                        </span>
                        <button
                          onClick={() => setPartialUdhaar(!partialUdhaar)}
                          className={`rounded-md border px-2.5 py-0.5 text-[11px] font-semibold transition ${
                            partialUdhaar
                              ? isDark
                                ? 'border-amber-400/30 bg-amber-400/20 text-amber-200'
                                : 'border-amber-300 bg-amber-100 text-amber-800'
                              : isDark
                              ? 'border-emerald-400/30 bg-emerald-400/20 text-emerald-200'
                              : 'border-emerald-300 bg-emerald-100 text-emerald-800'
                          }`}
                        >
                          {partialUdhaar ? 'Partial Udhaar On' : 'Full Cash'}
                        </button>
                      </div>

                      <div className="mt-4 space-y-2.5 text-sm">
                        <div className={`flex justify-between ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>
                          <span>Bill Total</span>
                          <span className={`font-mono-num font-bold ${headingCls}`}>₹{billTotal}</span>
                        </div>
                        <div className={`flex justify-between ${isDark ? 'text-emerald-300' : 'text-emerald-700'}`}>
                          <span>Paid (Cash-in-Hand)</span>
                          <span className="font-mono-num font-bold">₹{paidAmount}</span>
                        </div>
                        <div
                          className={`flex justify-between border-t pt-2.5 ${
                            isDark
                              ? 'border-cyan-300/15 text-amber-300'
                              : 'border-sky-100 text-amber-700'
                          }`}
                        >
                          <span>Posted to Khata</span>
                          <span className="font-mono-num font-bold">₹{dueAmount}</span>
                        </div>
                      </div>
                    </div>

                    <div className="mt-6">
                      <div
                        className={`rounded-lg py-2.5 text-center text-xs font-bold shadow-md ${
                          isDark
                            ? 'bg-cyan-400 text-slate-950 shadow-cyan-500/20'
                            : 'bg-sky-600 text-white shadow-sky-600/20'
                        }`}
                      >
                        {isOffline ? 'Save Offline to Room SQLite' : 'Complete & Sync Bill'}
                      </div>
                      <p className={`mt-2 text-center text-[11px] ${subTextCls}`}>
                        {dueAmount > 0
                          ? `Only ₹${dueAmount} dueAmount posts to Khata`
                          : 'Zero balance due • Full cash settled'}
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'khata' && (
                <div className={`rounded-xl border p-4 ${innerBg}`}>
                  <div className="mb-3 flex items-center justify-between">
                    <span className={`text-xs font-bold uppercase tracking-wider ${kickerCls}`}>
                      Digital Khata &amp; Udhaar Auto-Posting
                    </span>
                    <span
                      className={`rounded-md px-2.5 py-0.5 text-xs font-semibold ${
                        isDark ? 'bg-amber-400/20 text-amber-200' : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      3 Active Credit Accounts
                    </span>
                  </div>
                  <div className="grid gap-3 sm:grid-cols-3">
                    {[
                      { name: 'Ramesh Kirana', due: '₹1,420', note: 'Partial Udhaar • Bill #1042' },
                      { name: 'Suresh Traders', due: '₹3,850', note: 'Due in 5 days • Verified' },
                      { name: 'Meena General', due: `₹${dueAmount || 207}`, note: 'Live from Counter #01' },
                    ].map((entry) => (
                      <div key={entry.name} className={`rounded-xl border p-4 ${innerTileBg}`}>
                        <p className={`font-semibold ${headingCls}`}>{entry.name}</p>
                        <p className={`font-mono-num mt-1 text-2xl font-bold ${isDark ? 'text-amber-300' : 'text-amber-600'}`}>
                          {entry.due}
                        </p>
                        <p className={`mt-1 text-xs ${subTextCls}`}>{entry.note}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {activeTab === 'inventory' && (
                <div className={`rounded-xl border p-4 ${innerBg}`}>
                  <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                    <span className={`text-xs font-bold uppercase tracking-wider ${kickerCls}`}>
                      Live Stock &amp; Low-Inventory Alerts
                    </span>
                    <span
                      className={`rounded-md px-2.5 py-0.5 text-xs font-semibold ${
                        isDark ? 'bg-rose-500/20 text-rose-200' : 'bg-rose-100 text-rose-800'
                      }`}
                    >
                      2 SKUs Below Reorder Point
                    </span>
                  </div>
                  <div className="grid gap-3 sm:grid-cols-3">
                    {[
                      {
                        name: 'Tata Sampann Toor Dal',
                        stock: '42 units',
                        status: 'In Stock',
                        tone: isDark
                          ? 'text-emerald-300 bg-emerald-500/15 border-emerald-400/30'
                          : 'text-emerald-700 bg-emerald-50 border-emerald-200',
                      },
                      {
                        name: 'Fortune Sunlite Oil 1L',
                        stock: '6 units',
                        status: 'Low Stock',
                        tone: isDark
                          ? 'text-amber-300 bg-amber-500/15 border-amber-400/30'
                          : 'text-amber-700 bg-amber-50 border-amber-200',
                      },
                      {
                        name: 'Amul Gold Milk 500ml',
                        stock: '3 units',
                        status: 'Restock Now',
                        tone: isDark
                          ? 'text-rose-300 bg-rose-500/15 border-rose-400/30'
                          : 'text-rose-700 bg-rose-50 border-rose-200',
                      },
                    ].map((sku) => (
                      <div key={sku.name} className={`rounded-xl border p-4 ${innerTileBg}`}>
                        <div className="flex items-center justify-between gap-2">
                          <span className={`rounded-md border px-2 py-0.5 text-[10px] font-semibold ${sku.tone}`}>
                            {sku.status}
                          </span>
                          <span className={`font-mono-num text-xs font-bold ${headingCls}`}>{sku.stock}</span>
                        </div>
                        <p className={`mt-2.5 text-sm font-semibold ${headingCls}`}>{sku.name}</p>
                        <p className={`mt-1 text-xs ${subTextCls}`}>Synced with Room SQLite</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {activeTab === 'analytics' && (
                <div className={`rounded-xl border p-4 ${innerBg}`}>
                  <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                    <span className={`text-xs font-bold uppercase tracking-wider ${kickerCls}`}>
                      Counter Analytics • Today
                    </span>
                    <button
                      onClick={() => setCashOnly(!cashOnly)}
                      className={`rounded-md border px-3.5 py-1 text-xs font-semibold transition ${
                        isDark
                          ? 'border-cyan-400/35 bg-cyan-500/15 text-cyan-200 hover:bg-cyan-500/25'
                          : 'border-sky-200 bg-sky-50 text-sky-700 hover:bg-sky-100'
                      }`}
                    >
                      Toggle: {cashOnly ? 'Cash-in-Hand Only' : 'Total Billed Revenue'}
                    </button>
                  </div>
                  <div className="grid gap-3 sm:grid-cols-3">
                    <div className={`rounded-xl border p-4 ${innerTileBg}`}>
                      <p className={`text-xs font-medium ${subTextCls}`}>
                        {cashOnly ? 'Cash-in-Hand Collected' : 'Total Billed Revenue'}
                      </p>
                      <p className={`font-mono-num mt-1 text-3xl font-bold ${headingCls}`}>
                        {cashOnly ? '₹18,450' : '₹24,920'}
                      </p>
                    </div>
                    <div className={`rounded-xl border p-4 ${innerTileBg}`}>
                      <p className={`text-xs font-medium ${subTextCls}`}>Bills Processed</p>
                      <p className={`font-mono-num mt-1 text-3xl font-bold ${isDark ? 'text-emerald-300' : 'text-emerald-600'}`}>
                        142
                      </p>
                    </div>
                    <div className={`rounded-xl border p-4 ${innerTileBg}`}>
                      <p className={`text-xs font-medium ${subTextCls}`}>Firestore Sync Health</p>
                      <p className={`font-mono-num mt-1 text-3xl font-bold ${kickerCls}`}>100%</p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Architecture Stack Marquee */}
      <div
        className={`overflow-hidden border-y py-5 ${
          isDark ? 'border-cyan-300/15 bg-[#081121]' : 'border-slate-200 bg-white'
        }`}
      >
        <div
          className={`animate-marquee items-center gap-12 text-xs font-bold uppercase tracking-[0.2em] ${
            isDark ? 'text-cyan-200/60' : 'text-slate-400'
          }`}
        >
          {[
            'Room SQLite v7',
            'Cloud Firestore Multi-Tenant',
            'Google ML Kit Barcode',
            'CameraX Vision',
            'Partial Udhaar Ledger',
            'Total vs Cash-in-Hand',
            'Biometric Admin Lock',
            'Jetpack Compose Haze UI',
            'Room SQLite v7',
            'Cloud Firestore Multi-Tenant',
            'Google ML Kit Barcode',
            'CameraX Vision',
            'Partial Udhaar Ledger',
            'Total vs Cash-in-Hand',
          ].map((tech, idx) => (
            <span key={idx} className="flex items-center gap-12 whitespace-nowrap">
              <span>{tech}</span>
              <span className={`h-1.5 w-1.5 rounded-sm ${isDark ? 'bg-cyan-400' : 'bg-sky-500'}`} />
            </span>
          ))}
        </div>
      </div>

      {/* Animated Metrics Strip */}
      <section className="mx-auto max-w-6xl px-6 py-16">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { target: 0, suffix: 'ms', decimals: 0, label: 'Offline billing latency via Room SQLite' },
            { target: 24, suffix: '', decimals: 0, label: 'Dedicated retail & admin routes' },
            { target: 100, suffix: '%', decimals: 0, label: 'Automatic Cloud Firestore reconciliation' },
            { target: 5.5, prefix: 'v', decimals: 1, label: 'Production-hardened enterprise release' },
          ].map((stat) => (
            <div key={stat.label} className={`rounded-2xl border p-6 backdrop-blur ${cardBg}`}>
              <div
                className={`stat-counter font-mono-num text-4xl font-extrabold tracking-tight ${
                  isDark ? 'text-cyan-300' : 'text-slate-950'
                }`}
                data-target={stat.target}
                data-decimals={stat.decimals}
                data-prefix={stat.prefix || ''}
                data-suffix={stat.suffix || ''}
              >
                {stat.prefix || ''}0{stat.suffix || ''}
              </div>
              <p className={`mt-2 text-sm ${subTextCls}`}>{stat.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Sticky Scroll Storytelling Workflow */}
      <section id="workflow" className="mx-auto max-w-6xl px-6 py-20">
        <div className="mb-14 max-w-2xl">
          <p className={`text-xs font-bold uppercase tracking-widest ${kickerCls}`}>Scroll Workflow</p>
          <h2 className={`mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl ${headingCls}`}>
            From barcode scan to synced ledger—animated by your store flow.
          </h2>
        </div>

        <div className="grid items-start gap-12 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-6">
            {WORKFLOW_STEPS.map((step, idx) => {
              const isActive = activeStep === idx
              return (
                <button
                  key={step.num}
                  type="button"
                  onClick={() => setActiveStep(idx)}
                  className={`workflow-step-card block w-full rounded-2xl border p-6 text-left transition-all duration-300 ${
                    isActive
                      ? isDark
                        ? 'border-cyan-400/60 bg-[#0D1A30] shadow-xl shadow-cyan-500/10'
                        : 'border-sky-500 bg-white shadow-xl shadow-sky-500/10'
                      : isDark
                      ? 'border-cyan-300/15 bg-[#081121]/70 opacity-65 hover:opacity-100'
                      : 'border-slate-200 bg-white/70 opacity-75 hover:opacity-100'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className={`font-mono-num text-xs font-bold ${kickerCls}`}>
                      STEP {step.num} • {step.tag}
                    </span>
                    <span
                      className={`h-2.5 w-2.5 rounded-sm transition ${
                        isActive
                          ? isDark
                            ? 'bg-cyan-400 shadow-[0_0_10px_#22d3ee]'
                            : 'bg-sky-600 ring-4 ring-sky-100'
                          : isDark
                          ? 'bg-slate-600'
                          : 'bg-slate-300'
                      }`}
                    />
                  </div>
                  <h3 className={`mt-3 text-xl font-bold ${headingCls}`}>{step.title}</h3>
                  <p className={`mt-2 text-sm leading-relaxed ${subTextCls}`}>{step.desc}</p>
                </button>
              )
            })}
          </div>

          <div className="lg:sticky lg:top-28 lg:col-span-6">
            <div
              className={`overflow-hidden rounded-2xl border p-6 ${
                isDark
                  ? 'border-cyan-300/25 bg-[#0A1528] shadow-2xl shadow-cyan-500/10'
                  : 'border-slate-200 bg-white shadow-2xl shadow-slate-900/10'
              }`}
            >
              <div
                className={`flex items-center justify-between border-b pb-4 ${
                  isDark ? 'border-cyan-300/15' : 'border-slate-100'
                }`}
              >
                <span className={`font-mono-num text-xs font-semibold ${subTextCls}`}>
                  FLICK POS LIVE MODULE • {WORKFLOW_STEPS[activeStep].num}/04
                </span>
                <span
                  className={`rounded-md border px-3 py-1 text-xs font-semibold ${
                    isDark
                      ? 'border-cyan-400/30 bg-cyan-500/15 text-cyan-300'
                      : 'border-sky-200 bg-sky-50 text-sky-700'
                  }`}
                >
                  {WORKFLOW_STEPS[activeStep].tag}
                </span>
              </div>

              <div className={`mt-6 min-h-[260px] rounded-xl border p-6 ${innerBg}`}>
                {activeStep === 0 && (
                  <div className="space-y-4">
                    <div
                      className={`relative flex h-24 items-center justify-center overflow-hidden rounded-xl border ${
                        isDark ? 'border-cyan-400/30 bg-[#09162B]' : 'border-sky-200 bg-white'
                      }`}
                    >
                      <div
                        className={`animate-scan-beam absolute inset-x-4 top-0 h-0.5 bg-gradient-to-r from-transparent ${
                          isDark ? 'via-cyan-400' : 'via-sky-600'
                        } to-transparent`}
                      />
                      <div className="flex gap-1">
                        {[3, 1, 2, 4, 1, 3, 2, 1, 4, 2, 1, 3, 2].map((w, i) => (
                          <div
                            key={i}
                            className={`h-12 ${isDark ? 'bg-cyan-100/90' : 'bg-slate-900'}`}
                            style={{ width: `${w * 3}px` }}
                          />
                        ))}
                      </div>
                    </div>
                    <div
                      className={`flex items-center justify-between rounded-xl border px-4 py-3 text-xs font-semibold ${
                        isDark
                          ? 'border-emerald-400/30 bg-emerald-500/15 text-emerald-200'
                          : 'border-emerald-200 bg-emerald-50 text-emerald-800'
                      }`}
                    >
                      <span>✓ Detected: 89010588 • Tata Toor Dal 1kg</span>
                      <span>+1 Added</span>
                    </div>
                  </div>
                )}

                {activeStep === 1 && (
                  <div className="space-y-4">
                    <div
                      className={`flex items-center justify-between rounded-xl border px-4 py-3 text-xs font-semibold ${
                        isDark
                          ? 'border-amber-400/30 bg-amber-500/15 text-amber-200'
                          : 'border-amber-200 bg-amber-50 text-amber-800'
                      }`}
                    >
                      <span>Network Status: Offline</span>
                      <span>Local SQLite Active</span>
                    </div>
                    <div className={`space-y-2 rounded-xl border p-4 text-xs ${innerTileBg}`}>
                      <div className={`flex justify-between font-semibold ${headingCls}`}>
                        <span>Bill #1048 (Saved Locally)</span>
                        <span className={isDark ? 'text-emerald-300' : 'text-emerald-600'}>Queued for Sync</span>
                      </div>
                      <div className={`h-2 overflow-hidden rounded-sm ${isDark ? 'bg-slate-800' : 'bg-slate-100'}`}>
                        <div className={`h-full w-full rounded-sm ${isDark ? 'bg-emerald-400' : 'bg-emerald-500'}`} />
                      </div>
                      <p className={subTextCls}>Auto-pushes to Cloud Firestore on reconnect.</p>
                    </div>
                  </div>
                )}

                {activeStep === 2 && (
                  <div className="space-y-3">
                    <div className={`rounded-xl border p-4 ${innerTileBg}`}>
                      <p className={`text-xs font-semibold ${subTextCls}`}>Split Checkout Breakdown</p>
                      <div className={`mt-3 flex h-4 overflow-hidden rounded-sm ${isDark ? 'bg-slate-800' : 'bg-slate-100'}`}>
                        <div className={`w-[65%] ${isDark ? 'bg-emerald-400' : 'bg-emerald-500'}`} />
                        <div className={`w-[35%] ${isDark ? 'bg-amber-400' : 'bg-amber-500'}`} />
                      </div>
                      <div className="mt-3 flex justify-between text-xs font-semibold">
                        <span className={isDark ? 'text-emerald-300' : 'text-emerald-700'}>Paid Cash: ₹650</span>
                        <span className={isDark ? 'text-amber-300' : 'text-amber-700'}>Udhaar Due: ₹350 → Khata</span>
                      </div>
                    </div>
                    <div className={`rounded-xl border px-4 py-3 text-xs ${innerTileBg} ${subTextCls}`}>
                      Ledger Note: <span className={`font-semibold ${headingCls}`}>Bill ₹1,000 | Paid ₹650 | Due ₹350</span>
                    </div>
                  </div>
                )}

                {activeStep === 3 && (
                  <div className="space-y-3">
                    <div className="grid grid-cols-2 gap-3">
                      <div className={`rounded-xl border p-4 ${innerTileBg}`}>
                        <p className={`text-[11px] font-medium ${subTextCls}`}>Total Billed</p>
                        <p className={`font-mono-num mt-1 text-2xl font-extrabold ${headingCls}`}>₹24,920</p>
                      </div>
                      <div
                        className={`rounded-xl border p-4 ${
                          isDark ? 'border-cyan-400/35 bg-cyan-500/15' : 'border-sky-200 bg-sky-50/70'
                        }`}
                      >
                        <p className={`text-[11px] font-medium ${kickerCls}`}>Cash-in-Hand</p>
                        <p className={`font-mono-num mt-1 text-2xl font-extrabold ${kickerCls}`}>₹18,450</p>
                      </div>
                    </div>
                    <div className={`rounded-xl border px-4 py-3 text-xs font-medium ${innerTileBg} ${subTextCls}`}>
                      Matches Staff Sales History, Counter Analytics &amp; Admin Analytics in v5.5.
                    </div>
                  </div>
                )}
              </div>

              <div className="mt-5 flex items-center justify-between">
                <div>
                  <p className={`font-mono-num text-2xl font-extrabold ${headingCls}`}>
                    {WORKFLOW_STEPS[activeStep].metric}
                  </p>
                  <p className={`text-xs ${subTextCls}`}>{WORKFLOW_STEPS[activeStep].metricLabel}</p>
                </div>
                <a
                  href="#pricing"
                  className={`rounded-lg px-4 py-2 text-xs font-bold transition ${
                    isDark
                      ? 'bg-cyan-400 text-slate-950 hover:bg-cyan-300'
                      : 'bg-slate-950 text-white hover:bg-sky-600'
                  }`}
                >
                  Deploy on Your Counter
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Capabilities Bento Grid */}
      <section id="capabilities" className="mx-auto max-w-6xl px-6 py-20 [perspective:1200px]">
        <div className="mb-12 max-w-2xl">
          <p className={`text-xs font-bold uppercase tracking-widest ${kickerCls}`}>Capabilities</p>
          <h2 className={`mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl ${headingCls}`}>
            Enterprise retail control, built into a crisp mobile POS.
          </h2>
        </div>

        <div className="bento-grid grid gap-5 md:grid-cols-6">
          <div className={`bento-card flex flex-col justify-between rounded-2xl border p-7 transition md:col-span-3 ${cardBg}`}>
            <div>
              <span
                className={`inline-block rounded-md border px-3 py-1 text-xs font-semibold ${
                  isDark
                    ? 'border-cyan-400/30 bg-cyan-500/15 text-cyan-300'
                    : 'border-sky-200 bg-sky-50 text-sky-700'
                }`}
              >
                Room SQLite + Firestore
              </span>
              <h3 className={`mt-4 text-xl font-bold ${headingCls}`}>Offline-First Architecture</h3>
              <p className={`mt-2 text-sm leading-relaxed ${subTextCls}`}>
                Local database schema v7 ensures every transaction writes instantly on-device and
                syncs seamlessly to your multi-tenant Firestore workspace.
              </p>
            </div>
            <div className={`mt-5 space-y-2 rounded-xl border p-3.5 font-mono-num text-xs ${innerBg}`}>
              <div className="flex items-center justify-between">
                <span className={subTextCls}>Room SQLite Write (Bill #1048)</span>
                <span className={`font-semibold ${isDark ? 'text-emerald-300' : 'text-emerald-700'}`}>0.4 ms</span>
              </div>
              <div className="flex items-center justify-between">
                <span className={subTextCls}>Cloud Firestore Reconcile</span>
                <span className={`font-semibold ${kickerCls}`}>Auto-Synced</span>
              </div>
            </div>
          </div>

          <div className={`bento-card flex flex-col justify-between rounded-2xl border p-7 transition md:col-span-3 ${cardBg}`}>
            <div>
              <span
                className={`inline-block rounded-md border px-3 py-1 text-xs font-semibold ${
                  isDark
                    ? 'border-amber-400/30 bg-amber-500/15 text-amber-300'
                    : 'border-amber-200 bg-amber-50 text-amber-700'
                }`}
              >
                Digital Khata Ledger
              </span>
              <h3 className={`mt-4 text-xl font-bold ${headingCls}`}>Partial Udhaar &amp; Auto-Posting</h3>
              <p className={`mt-2 text-sm leading-relaxed ${subTextCls}`}>
                Accept mixed Cash + Credit bills without manual math. Paid and due amounts are
                tracked independently with clear transaction notes.
              </p>
            </div>
            <div className={`mt-5 rounded-xl border p-3.5 ${innerBg}`}>
              <div className={`flex h-2.5 overflow-hidden rounded-sm ${isDark ? 'bg-slate-800' : 'bg-slate-200'}`}>
                <div className={`w-[65%] ${isDark ? 'bg-emerald-400' : 'bg-emerald-500'}`} />
                <div className={`w-[35%] ${isDark ? 'bg-amber-400' : 'bg-amber-500'}`} />
              </div>
              <div className="mt-2.5 flex justify-between font-mono-num text-[11px] font-semibold">
                <span className={isDark ? 'text-emerald-300' : 'text-emerald-700'}>Paid: ₹650 (Cash-in-Hand)</span>
                <span className={isDark ? 'text-amber-300' : 'text-amber-700'}>Due: ₹350 → Khata</span>
              </div>
            </div>
          </div>

          <div className={`bento-card flex flex-col justify-between rounded-2xl border p-7 transition md:col-span-2 ${cardBg}`}>
            <div>
              <span
                className={`inline-block rounded-md border px-3 py-1 text-xs font-semibold ${
                  isDark
                    ? 'border-emerald-400/30 bg-emerald-500/15 text-emerald-300'
                    : 'border-emerald-200 bg-emerald-50 text-emerald-700'
                }`}
              >
                ML Kit Vision
              </span>
              <h3 className={`mt-4 text-lg font-bold ${headingCls}`}>CameraX Barcode Scan</h3>
              <p className={`mt-2 text-sm ${subTextCls}`}>
                Zero external scanners needed. Instant SKU recognition directly from your device camera.
              </p>
            </div>
            <div className={`mt-5 flex items-center justify-between rounded-xl border px-3.5 py-2.5 ${innerBg}`}>
              <div className="flex gap-0.5">
                {[2, 1, 3, 1, 2, 1, 3, 2, 1, 2].map((w, i) => (
                  <div
                    key={i}
                    className={`h-6 ${isDark ? 'bg-cyan-200/90' : 'bg-slate-800'}`}
                    style={{ width: `${w * 2}px` }}
                  />
                ))}
              </div>
              <span className={`font-mono-num text-[11px] font-semibold ${isDark ? 'text-emerald-300' : 'text-emerald-700'}`}>
                120ms scan
              </span>
            </div>
          </div>

          <div className={`bento-card flex flex-col justify-between rounded-2xl border p-7 transition md:col-span-2 ${cardBg}`}>
            <div>
              <span
                className={`inline-block rounded-md border px-3 py-1 text-xs font-semibold ${
                  isDark
                    ? 'border-sky-400/30 bg-sky-500/15 text-sky-300'
                    : 'border-sky-200 bg-sky-50 text-sky-700'
                }`}
              >
                Biometric Security
              </span>
              <h3 className={`mt-4 text-lg font-bold ${headingCls}`}>Role-Based Admin Locks</h3>
              <p className={`mt-2 text-sm ${subTextCls}`}>
                Protect sensitive analytics, inventory edits, and staff payouts with Android Biometric auth.
              </p>
            </div>
            <div className={`mt-5 flex items-center justify-between rounded-xl border px-3.5 py-2.5 font-mono-num text-[11px] ${innerBg}`}>
              <span className={`font-semibold ${subTextCls}`}>Admin Vault</span>
              <span
                className={`rounded-sm px-2 py-0.5 font-semibold ${
                  isDark ? 'bg-sky-500/20 text-sky-300' : 'bg-sky-100 text-sky-800'
                }`}
              >
                Biometric Locked
              </span>
            </div>
          </div>

          <div className={`bento-card flex flex-col justify-between rounded-2xl border p-7 transition md:col-span-2 ${cardBg}`}>
            <div>
              <span
                className={`inline-block rounded-md border px-3 py-1 text-xs font-semibold ${
                  isDark
                    ? 'border-indigo-400/30 bg-indigo-500/15 text-indigo-300'
                    : 'border-indigo-200 bg-indigo-50 text-indigo-700'
                }`}
              >
                Gestural UI
              </span>
              <h3 className={`mt-4 text-lg font-bold ${headingCls}`}>24 Edge-to-Edge Screens</h3>
              <p className={`mt-2 text-sm ${subTextCls}`}>
                Built with Jetpack Compose + Haze glassmorphism and GPU-accelerated navigation controls.
              </p>
            </div>
            <div className="mt-5 grid grid-cols-3 gap-1.5 font-mono-num text-[10px] font-semibold">
              {['POS', 'Khata', 'Stock', 'Staff', 'Charts', 'Admin'].map((screen) => (
                <span key={screen} className={`rounded-sm border py-1 text-center ${innerBg} ${subTextCls}`}>
                  {screen}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Store Formats & Social Proof */}
      <section
        className={`border-y py-20 ${
          isDark ? 'border-cyan-300/15 bg-[#071122]' : 'border-slate-200 bg-white'
        }`}
      >
        <div className="mx-auto max-w-6xl px-6">
          <div className="mb-12 flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div className="max-w-2xl">
              <p className={`text-xs font-bold uppercase tracking-widest ${kickerCls}`}>
                Built For Indian Retail
              </p>
              <h2 className={`mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl ${headingCls}`}>
                Trusted across supermarkets, pharmacies &amp; multi-store franchises.
              </h2>
            </div>
            <p className={`font-mono-num text-xs font-semibold ${subTextCls}`}>
              1,200+ COUNTERS POWERED BY FLICK POS ARCHITECTURE
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                title: 'Kirana & Supermarkets',
                desc: 'Fast rush-hour scanning, loose-item billing, and neighborhood monthly Khata settlements.',
                stat: '3.2x faster checkout',
              },
              {
                title: 'Pharmacies & Wellness',
                desc: 'Batch-level SKU lookup, low-stock alerts, and instant customer credit history.',
                stat: '0 missed refills',
              },
              {
                title: 'Hardware & Electronics',
                desc: 'High-ticket Partial Udhaar tracking with paid vs due breakdown on every invoice.',
                stat: '100% ledger clarity',
              },
              {
                title: 'Multi-Outlet Franchises',
                desc: 'Centralized Admin Analytics with Staff Sales History and multi-tenant Firestore sync.',
                stat: '24 synced routes',
              },
            ].map((ind) => (
              <div key={ind.title} className={`rounded-2xl border p-6 ${innerBg}`}>
                <p className={`font-mono-num text-xs font-bold ${kickerCls}`}>{ind.stat}</p>
                <h3 className={`mt-2.5 text-base font-bold ${headingCls}`}>{ind.title}</h3>
                <p className={`mt-2 text-sm leading-relaxed ${subTextCls}`}>{ind.desc}</p>
              </div>
            ))}
          </div>

          {/* Testimonials */}
          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {[
              {
                quote:
                  'Partial Udhaar and the Total vs Cash-in-Hand toggle solved our biggest daily closing headache. Even when internet drops, billing never stops.',
                name: 'Rajeshwari Mart',
                role: 'Multi-Counter Supermarket • Pune',
                impact: '42% faster closing',
              },
              {
                quote:
                  'We replaced bulky barcode guns with Flick POS on Android tablets. ML Kit scanning + Khata auto-posting saved hours every week.',
                name: 'Vikram Patel',
                role: 'Franchise Owner • Ahmedabad',
                impact: '₹0 hardware cost',
              },
              {
                quote:
                  'Offline-first Room storage with automatic Firestore sync means our rural and urban outlets run on the exact same system.',
                name: 'Ananya Deshmukh',
                role: 'Operations Lead • Nagpur',
                impact: '100% uptime',
              },
            ].map((t) => (
              <div key={t.name} className={`flex flex-col justify-between rounded-2xl border p-6 ${cardBg}`}>
                <div>
                  <span
                    className={`inline-block rounded-md border px-2.5 py-0.5 font-mono-num text-[11px] font-semibold ${
                      isDark
                        ? 'border-emerald-400/30 bg-emerald-500/15 text-emerald-300'
                        : 'border-emerald-200 bg-emerald-50 text-emerald-700'
                    }`}
                  >
                    {t.impact}
                  </span>
                  <p className={`mt-3 text-sm leading-relaxed ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
                    “{t.quote}”
                  </p>
                </div>
                <div className={`mt-5 border-t pt-4 ${isDark ? 'border-cyan-300/10' : 'border-slate-100'}`}>
                  <p className={`text-sm font-bold ${headingCls}`}>{t.name}</p>
                  <p className={`text-xs ${subTextCls}`}>{t.role}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SaaS Pricing */}
      <section id="pricing" className="mx-auto max-w-6xl px-6 py-20 [perspective:1200px]">
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className={`text-xs font-bold uppercase tracking-widest ${kickerCls}`}>SaaS Pricing</p>
            <h2 className={`mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl ${headingCls}`}>
              Predictable pricing per store counter.
            </h2>
          </div>
          <button
            onClick={() => setQuarterly(!quarterly)}
            className={`flex items-center gap-2.5 rounded-lg border px-4 py-2 text-xs font-semibold transition ${
              isDark
                ? 'border-cyan-300/25 bg-[#0A1528] text-slate-200 hover:border-cyan-400/50'
                : 'border-slate-200 bg-white text-slate-700 shadow-xs hover:border-slate-300'
            }`}
          >
            <span>{quarterly ? 'Quarterly Billing (Save 20%)' : 'Monthly Billing'}</span>
            <span
              className={`rounded-md px-2.5 py-0.5 text-[10px] font-bold ${
                isDark ? 'bg-cyan-400 text-slate-950' : 'bg-sky-600 text-white'
              }`}
            >
              Switch
            </span>
          </button>
        </div>

        <div className="pricing-grid mt-10 grid gap-6 md:grid-cols-3">
          {[
            {
              name: 'Starter Store',
              price: quarterly ? '₹399' : '₹499',
              unit: '/mo',
              desc: 'For single-counter retail shops moving to smart digital billing.',
              features: [
                '1 Store Counter',
                'Offline-first POS & Room SQLite',
                'ML Kit Barcode Scanner',
                'Digital Khata & Udhaar Ledger',
              ],
              featured: false,
            },
            {
              name: 'Growth Retail',
              price: quarterly ? '₹1,199' : '₹1,499',
              unit: '/mo',
              desc: 'For growing stores needing multi-staff, analytics & cloud sync.',
              features: [
                'Up to 5 Counters',
                'Real-time Cloud Firestore Sync',
                'Split Cash & Partial Udhaar',
                'Total vs Cash-in-Hand Analytics',
              ],
              featured: true,
            },
            {
              name: 'Enterprise Franchise',
              price: 'Custom',
              unit: '',
              desc: 'For multi-city franchises requiring custom governance & SLAs.',
              features: [
                'Unlimited Counters & Tenants',
                'Biometric Admin Controls',
                'Dedicated Firestore & Backup',
                '24/7 Priority Onboarding',
              ],
              featured: false,
            },
          ].map((plan) => (
            <div
              key={plan.name}
              className={`pricing-card flex flex-col justify-between rounded-2xl border p-8 transition ${
                plan.featured
                  ? isDark
                    ? 'border-cyan-400 bg-gradient-to-b from-cyan-500/15 to-[#0A1528] shadow-2xl shadow-cyan-500/15 ring-1 ring-cyan-400/50'
                    : 'border-sky-600 bg-white shadow-2xl shadow-sky-600/10 ring-1 ring-sky-600'
                  : cardBg
              }`}
            >
              <div>
                <div className="flex items-center justify-between">
                  <h3 className={`text-lg font-bold ${headingCls}`}>{plan.name}</h3>
                  {plan.featured && (
                    <span
                      className={`rounded-md px-3 py-0.5 text-[11px] font-bold ${
                        isDark ? 'bg-cyan-400 text-slate-950' : 'bg-sky-600 text-white'
                      }`}
                    >
                      Most Popular
                    </span>
                  )}
                </div>
                <div className="mt-5 flex items-baseline gap-1">
                  <span className={`font-mono-num text-4xl font-extrabold ${headingCls}`}>
                    {plan.price}
                  </span>
                  <span className={`text-sm font-medium ${subTextCls}`}>{plan.unit}</span>
                </div>
                <p className={`mt-2.5 text-sm ${subTextCls}`}>{plan.desc}</p>
                <ul className={`mt-6 space-y-3 text-sm ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
                  {plan.features.map((feat) => (
                    <li key={feat} className="flex items-center gap-2.5">
                      <span
                        className={`flex h-5 w-5 items-center justify-center rounded-sm text-xs font-bold ${
                          isDark ? 'bg-cyan-500/20 text-cyan-300' : 'bg-emerald-100 text-emerald-700'
                        }`}
                      >
                        ✓
                      </span>
                      {feat}
                    </li>
                  ))}
                </ul>
              </div>
              <a
                href="#cta"
                className={`mt-8 block rounded-lg py-3 text-center text-sm font-bold transition ${
                  plan.featured
                    ? isDark
                      ? 'bg-cyan-400 text-slate-950 shadow-lg shadow-cyan-500/20 hover:bg-cyan-300'
                      : 'bg-sky-600 text-white shadow-md shadow-sky-600/20 hover:bg-sky-700'
                    : isDark
                    ? 'border border-cyan-300/25 bg-[#060E1C] text-white hover:border-cyan-300/60'
                    : 'border border-slate-300 bg-slate-50 text-slate-900 hover:bg-slate-100'
                }`}
              >
                {plan.price === 'Custom' ? 'Contact Sales' : 'Start 14-Day Free Trial'}
              </a>
            </div>
          ))}
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="mx-auto max-w-4xl px-6 py-20">
        <div className="text-center">
          <p className={`text-xs font-bold uppercase tracking-widest ${kickerCls}`}>FAQ</p>
          <h2 className={`mt-2 text-3xl font-extrabold tracking-tight ${headingCls}`}>
            Frequently Asked Questions
          </h2>
        </div>

        <div className="mt-10 space-y-3">
          {FAQS.map((item, idx) => (
            <div key={item.q} className={`rounded-xl border ${cardBg}`}>
              <button
                onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                className={`flex w-full items-center justify-between px-6 py-4 text-left text-sm font-bold ${headingCls}`}
              >
                {item.q}
                <span className={`ml-4 text-lg font-medium ${kickerCls}`}>
                  {openFaq === idx ? '−' : '+'}
                </span>
              </button>
              {openFaq === idx && (
                <p
                  className={`border-t px-6 py-4 text-sm leading-relaxed ${
                    isDark ? 'border-cyan-300/10 text-slate-400' : 'border-slate-100 text-slate-600'
                  }`}
                >
                  {item.a}
                </p>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Final Moonlit CTA */}
      <section id="cta" className="mx-auto max-w-6xl px-6 pb-20 pt-6">
        <div className="relative overflow-hidden rounded-2xl border border-cyan-300/30 p-10 text-center text-white shadow-2xl shadow-cyan-500/15 md:p-16">
          <img
            src={heroBg}
            alt=""
            className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-40"
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-[#061224]/90 via-[#081A33]/80 to-[#040B16]/95" />
          <div className="relative z-10">
            <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
              Upgrade your retail counter today.
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-sm text-cyan-100/85 sm:text-base">
              Experience offline-first billing, automated Khata tracking, and real-time multi-store
              Cloud Firestore sync with Flick POS v5.5.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-4">
              <a
                href="mailto:hello@flickpos.in"
                className="rounded-lg bg-cyan-400 px-7 py-3 text-sm font-bold text-slate-950 shadow-lg transition hover:bg-cyan-300"
              >
                Request Live Demo
              </a>
              <a
                href="#preview"
                className="rounded-lg border border-cyan-300/35 bg-[#071426]/80 px-7 py-3 text-sm font-semibold text-white backdrop-blur transition hover:border-cyan-300/70"
              >
                Back to Simulator
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Multi-Column Footer */}
      <footer
        className={`border-t py-14 ${
          isDark ? 'border-cyan-300/15 bg-[#040914]' : 'border-slate-200 bg-white'
        }`}
      >
        <div className="mx-auto grid max-w-6xl gap-10 px-6 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <div className={`flex items-center gap-2 text-base font-bold ${headingCls}`}>
              <img
                src={heroBg}
                alt="Flick POS"
                className={`h-7 w-7 shrink-0 rounded-md border object-cover ${
                  isDark ? 'border-cyan-400/40' : 'border-sky-200'
                }`}
              />
              Flick POS v5.5
            </div>
            <p className={`mt-3 text-xs leading-relaxed ${subTextCls}`}>
              Offline-first multi-tenant Point-of-Sale, inventory management, and digital Khata
              software engineered for modern retail &amp; franchises.
            </p>
          </div>

          <div>
            <h4 className={`text-xs font-bold uppercase tracking-wider ${kickerCls}`}>Product</h4>
            <ul className={`mt-3 space-y-2 text-xs ${subTextCls}`}>
              <li><a href="#preview" className={isDark ? 'hover:text-white' : 'hover:text-slate-950'}>Interactive Simulator</a></li>
              <li><a href="#workflow" className={isDark ? 'hover:text-white' : 'hover:text-slate-950'}>Scroll Workflow</a></li>
              <li><a href="#capabilities" className={isDark ? 'hover:text-white' : 'hover:text-slate-950'}>Capabilities</a></li>
              <li><a href="#pricing" className={isDark ? 'hover:text-white' : 'hover:text-slate-950'}>SaaS Pricing</a></li>
            </ul>
          </div>

          <div>
            <h4 className={`text-xs font-bold uppercase tracking-wider ${kickerCls}`}>Architecture</h4>
            <ul className={`mt-3 space-y-2 font-mono-num text-xs ${subTextCls}`}>
              <li>Room SQLite (Schema v7)</li>
              <li>Cloud Firestore Sync</li>
              <li>CameraX + Google ML Kit</li>
              <li>Android 7.0+ (API 24–37)</li>
            </ul>
          </div>

          <div>
            <h4 className={`text-xs font-bold uppercase tracking-wider ${kickerCls}`}>Contact</h4>
            <ul className={`mt-3 space-y-2 text-xs ${subTextCls}`}>
              <li><a href="mailto:hello@flickpos.in" className={isDark ? 'hover:text-white' : 'hover:text-slate-950'}>hello@flickpos.in</a></li>
              <li><a href="#faq" className={isDark ? 'hover:text-white' : 'hover:text-slate-950'}>Technical FAQ</a></li>
              <li><a href="#cta" className={isDark ? 'hover:text-white' : 'hover:text-slate-950'}>Request Live Demo</a></li>
            </ul>
          </div>
        </div>

        <div
          className={`mx-auto mt-10 flex max-w-6xl flex-col items-center justify-between gap-3 border-t px-6 pt-6 text-xs sm:flex-row ${
            isDark ? 'border-cyan-300/10 text-slate-500' : 'border-slate-100 text-slate-500'
          }`}
        >
          <p>© {new Date().getFullYear()} Flick Works. All rights reserved.</p>
          <p className="font-mono-num">Production Release v5.5 • Built for Retail</p>
        </div>
      </footer>
    </div>
  )
}
