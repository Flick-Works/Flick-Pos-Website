import { useLayoutEffect, useRef, useState } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import posDashboardBg from '../assets/pos-dashboard-background.png'
import flickLogo from '../assets/flick-pos-logo.jpg'
import '../flick-site.css'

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
    title: 'Point, scan, and add an item to the bill.',
    desc: 'CameraX and Google ML Kit turn an Android phone or tablet into a barcode scanner.',
    metric: 'CameraX',
    metricLabel: 'Barcode scanning on Android',
  },
  {
    num: '02',
    tag: 'Offline-First Engine',
    title: 'Billing continues when Wi-Fi drops.',
    desc: 'Bills are stored on-device in Room SQLite and sync to Cloud Firestore when the connection returns.',
    metric: 'Offline',
    metricLabel: 'Local Room SQLite storage',
  },
  {
    num: '03',
    tag: 'Split Cash & Khata',
    title: 'Split Cash, Online, and Partial Udhaar on one bill.',
    desc: 'Record a partial payment at checkout and keep the remaining amount on the customer’s Khata ledger.',
    metric: 'Paid + due',
    metricLabel: 'Separate checkout amounts',
  },
  {
    num: '04',
    tag: 'Cash-in-Hand Clarity',
    title: 'Know Total Revenue vs actual Cash-in-Hand.',
    desc: 'Toggle between Total billed sales and real Cash-in-Hand across Staff History, Counter Analytics, and Admin Dashboards without changing filters.',
    metric: 'Total / cash',
    metricLabel: 'Revenue views',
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
    q: 'What is the Total vs Cash-in-Hand toggle?',
    a: 'Staff Sales History, Counter Analytics, and Admin Analytics include an in-card Total / Cash toggle. It lets owners instantly verify physical cash collected in the drawer versus total billed revenue including Udhaar and online payments.',
  },
  {
    q: 'Do we need specialized POS hardware to get started?',
    a: 'No. Flick POS runs on any Android 7.0+ phone or tablet and uses CameraX + Google ML Kit for barcode scanning, alongside biometric authentication for admin-level actions.',
  },
]

export default function FlickPosLanding() {
  const rootRef = useRef<HTMLDivElement>(null)

  const [isDark, setIsDark] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [activeTab, setActiveTab] = useState<PreviewTab>('checkout')
  const [cart, setCart] = useState<CartItem[]>(INITIAL_CART)
  const [skuIndex, setSkuIndex] = useState(0)
  const [isOffline, setIsOffline] = useState(false)
  const [partialUdhaar, setPartialUdhaar] = useState(true)
  const [cashOnly, setCashOnly] = useState(false)
  const [activeStep, setActiveStep] = useState(0)
  const previousActiveStepRef = useRef(activeStep)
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

  useLayoutEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>('.workflow-step-card').forEach((card, idx) => {
        ScrollTrigger.create({
          trigger: card,
          start: 'top 55%',
          end: 'bottom 45%',
          onEnter: () => setActiveStep(idx),
          onEnterBack: () => setActiveStep(idx),
        })
      })

      if (!prefersReducedMotion) {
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
          y: 24,
          opacity: 0,
          duration: 0.8,
          stagger: 0.1,
          ease: 'power3.out',
          clearProps: 'transform',
        })

        gsap.to('.hero-copy-layer', {
          y: -48,
          opacity: 0.18,
          ease: 'none',
          scrollTrigger: {
            trigger: '.hero-sticky-stage',
            start: 'top top',
            end: 'bottom top',
            scrub: 0.8,
          },
        })

        gsap.fromTo(
          '.hero-image-frame',
          { rotateY: -16, rotateX: 9, scale: 0.9, y: 32 },
          {
            rotateY: 0,
            rotateX: 0,
            scale: 1,
            y: -8,
            ease: 'none',
            scrollTrigger: {
              trigger: '.hero-sticky-stage',
              start: 'top 75%',
              end: 'bottom 30%',
              scrub: 1,
            },
          }
        )

        gsap.to('.hero-bg-layer', {
          yPercent: 7,
          ease: 'none',
          scrollTrigger: {
            trigger: '.hero-sticky-stage',
            start: 'top top',
            end: 'bottom top',
            scrub: 1,
          },
        })

        gsap.fromTo(
          '.hero-summary-card',
          { y: 48, opacity: 0, rotate: -4 },
          {
            y: 0,
            opacity: 1,
            rotate: 0,
            duration: 0.8,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: '.hero-sticky-stage',
              start: 'top 75%',
              once: true,
            },
          }
        )

        gsap.fromTo(
          '.hero-device-frame',
          { rotateX: 18, scale: 0.9, y: 64 },
          {
            rotateX: 0,
            scale: 1,
            y: 0,
            ease: 'none',
            scrollTrigger: {
              trigger: '.hero-device-wrap',
              start: 'top 95%',
              end: 'top 24%',
              scrub: 1,
            },
          }
        )

        gsap.fromTo(
          '.workflow-module-panel',
          { y: 72, rotateY: -12, rotateX: 5, scale: 0.93, opacity: 0.45 },
          {
            y: 0,
            rotateY: 0,
            rotateX: 0,
            scale: 1,
            opacity: 1,
            ease: 'none',
            scrollTrigger: {
              trigger: '#workflow',
              start: 'top 88%',
              end: 'top 25%',
              scrub: 0.9,
            },
          }
        )

        gsap.utils.toArray<HTMLElement>('.flick-site section h2').forEach((heading) => {
          gsap.fromTo(
            heading,
            { y: 42, opacity: 0, filter: 'blur(7px)' },
            {
              y: 0,
              opacity: 1,
              filter: 'blur(0px)',
              duration: 0.8,
              ease: 'power3.out',
              clearProps: 'transform,opacity,filter',
              scrollTrigger: {
                trigger: heading,
                start: 'top 86%',
                once: true,
              },
            }
          )
        })

        gsap.utils
          .toArray<HTMLElement>(
            '.principle-card, .workflow-step-card, .bento-card, .retail-card, .pricing-card'
          )
          .forEach((card, idx) => {
            gsap.fromTo(
              card,
              { y: 58, rotateX: 10, scale: 0.94, opacity: 0, filter: 'blur(6px)' },
              {
                y: 0,
                rotateX: 0,
                scale: 1,
                opacity: 1,
                filter: 'blur(0px)',
                duration: 0.85,
                delay: (idx % 4) * 0.06,
                ease: 'power3.out',
                clearProps: 'transform,opacity,filter',
                scrollTrigger: {
                  trigger: card,
                  start: 'top 88%',
                  once: true,
                },
              }
            )
          })

        gsap.fromTo(
          '.site-cta-surface',
          { y: 56, scale: 0.94, opacity: 0 },
          {
            y: 0,
            scale: 1,
            opacity: 1,
            duration: 0.85,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
            scrollTrigger: {
              trigger: '#cta',
              start: 'top 84%',
              once: true,
            },
          }
        )

        gsap.fromTo(
          '.architecture-band .architecture-item',
          { y: 20, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.5,
            stagger: 0.06,
            ease: 'power2.out',
            clearProps: 'transform,opacity',
            scrollTrigger: {
              trigger: '.architecture-band',
              start: 'top 90%',
              once: true,
            },
          }
        )
      }

      if (typeof document !== 'undefined' && 'fonts' in document) {
        document.fonts.ready.then(() => ScrollTrigger.refresh())
      }
      setTimeout(() => ScrollTrigger.refresh(), 350)
    }, rootRef)

    return () => ctx.revert()
  }, [])

  useLayoutEffect(() => {
    if (previousActiveStepRef.current === activeStep) {
      return
    }

    previousActiveStepRef.current = activeStep
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return
    }

    const stateContent = rootRef.current?.querySelector<HTMLElement>('.workflow-state-content')
    if (!stateContent) {
      return
    }

    const transition = gsap.fromTo(
      stateContent,
      { y: 22, rotateX: 5, opacity: 0.45, filter: 'blur(5px)' },
      {
        y: 0,
        rotateX: 0,
        opacity: 1,
        filter: 'blur(0px)',
        duration: 0.65,
        ease: 'power3.out',
        clearProps: 'transform,opacity,filter',
      }
    )

    return () => {
      transition.kill()
    }
  }, [activeStep])

  const pageBg = isDark ? 'bg-[#0B0D14] text-slate-100' : 'bg-[#F5F7FA] text-slate-900'
  const cardBg = isDark
    ? 'border-white/10 bg-[#11141C] text-slate-100'
    : 'border-slate-200 bg-white text-slate-900'
  const innerBg = isDark
    ? 'border-white/10 bg-[#151922]'
    : 'border-slate-200 bg-slate-50'
  const innerTileBg = isDark
    ? 'border-white/10 bg-[#1A1E28]'
    : 'border-slate-200 bg-white'
  const headingCls = isDark ? 'text-white' : 'text-slate-950'
  const subTextCls = isDark ? 'text-slate-400' : 'text-slate-600'
  const kickerCls = isDark ? 'text-sky-200' : 'text-sky-800'

  return (
    <div
      ref={rootRef}
      data-theme={isDark ? 'dark' : 'light'}
      className={`flick-site relative min-h-screen overflow-x-clip transition-colors duration-300 ${pageBg}`}
    >
      {/* Top Scroll Progress Bar */}
      <div className="site-progress-track fixed inset-x-0 top-0 z-[60] h-[2px]">
        <div className="scroll-progress-bar h-full origin-left scale-x-0" />
      </div>

      {/* Navbar */}
      <header
        className="site-header sticky top-0 z-50 border-b backdrop-blur-md transition-colors duration-300"
      >
        <div className="site-header-inner relative mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:gap-4 sm:px-6">
          <a
            href="#"
            className={`site-brand flex shrink-0 items-center gap-2 whitespace-nowrap text-base font-semibold sm:gap-2.5 sm:text-lg ${headingCls}`}
          >
            <img
              src={flickLogo}
              alt=""
              className="site-logo h-8 w-8 shrink-0 rounded-md object-cover"
            />
            <span>Flick POS</span>
          </a>

          <nav
            id="primary-navigation"
            aria-label="Main navigation"
            className={`site-nav ${mobileMenuOpen ? 'is-open' : ''}`}
          >
            <a href="#preview" onClick={() => setMobileMenuOpen(false)}>
              Interactive UI
            </a>
            <a href="#workflow" onClick={() => setMobileMenuOpen(false)}>
              How It Works
            </a>
            <a href="#capabilities" onClick={() => setMobileMenuOpen(false)}>
              Capabilities
            </a>
            <a href="#pricing" onClick={() => setMobileMenuOpen(false)}>
              Pricing
            </a>
            <a href="#faq" onClick={() => setMobileMenuOpen(false)}>
              FAQ
            </a>
            <a
              href="#cta"
              className="mobile-demo-link"
              onClick={() => setMobileMenuOpen(false)}
            >
              Book a demo
            </a>
          </nav>

          <div className="flex shrink-0 items-center gap-2 whitespace-nowrap sm:gap-2.5">
            <button
              type="button"
              onClick={() => setIsDark((current) => !current)}
              aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
              aria-pressed={isDark}
              className="site-theme-toggle"
            >
              {isDark ? 'Dark mode' : 'Light mode'}
            </button>

            <a
              href="#cta"
              className="site-demo-link"
            >
              Book a demo
            </a>

            <button
              type="button"
              className="site-menu-toggle"
              aria-controls="primary-navigation"
              aria-expanded={mobileMenuOpen}
              aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
              onClick={() => setMobileMenuOpen((open) => !open)}
            >
              <span />
              <span />
            </button>
          </div>
        </div>
      </header>

      <section className="hero-sticky-stage hero-section relative">
        <div className="hero-sticky-content hero-layout mx-auto grid w-full max-w-6xl items-center">
          <div className="hero-copy-layer">
            <div className="hero-copy">
              <p className="hero-kicker hero-anim">Made for the rhythm of Indian retail</p>
              <h1 className="hero-title hero-anim">
                A smoother day. <span>At the counter.</span>
              </h1>
              <p className="hero-description hero-anim">
                Billing, stock and digital Khata in one simple place. Keep serving customers—even
                when the internet steps away.
              </p>

              <div className="hero-actions hero-anim">
                <a href="#preview" className="hero-primary-action">
                  Explore the POS <span aria-hidden="true">↗</span>
                </a>
                <a href="#pricing" className="hero-secondary-action">
                  See pricing
                </a>
              </div>

              <div className="hero-proof-row hero-anim" aria-label="Flick POS features">
                <span>Offline-ready</span>
                <span>Inventory</span>
                <span>Digital Khata</span>
              </div>
            </div>
          </div>

          <div className="hero-visual hero-anim">
            <div className="hero-image-frame">
              <img
                src={posDashboardBg}
                alt="Flick POS dashboard showing a modern retail checkout"
                width="1365"
                height="768"
                fetchPriority="high"
                className="hero-bg-layer"
              />
            </div>

            <div className="hero-summary-card">
              <div className="hero-summary-top">
                <span className="hero-summary-dot" />
                <span>Counter preview</span>
                <span className="hero-summary-demo">DEMO</span>
              </div>
              <div className="hero-summary-main">
                <div>
                  <p>Current bill</p>
                  <strong>₹{billTotal.toLocaleString('en-IN')}</strong>
                </div>
                <span className="hero-summary-arrow" aria-hidden="true">↗</span>
              </div>
              <p className="hero-summary-foot">{cart.length} products · ready to checkout</p>
            </div>

            <div className="hero-orbit-label" aria-hidden="true">
              <span>01</span> / RETAIL, SIMPLIFIED
            </div>
          </div>
        </div>
      </section>

      {/* 3D Scroll-Scrubbed Interactive POS Simulator */}
      <section id="preview" className="relative z-20 -mt-36 mx-auto max-w-6xl px-6 pb-20">
        <div className="hero-device-wrap [perspective:1400px]">
          <div
            className={`hero-device-frame mx-auto max-w-5xl rounded-2xl border p-3 sm:p-5 ${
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
                  type="button"
                  aria-pressed={isOffline}
                  onClick={() => setIsOffline((offline) => !offline)}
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
                  {isOffline ? '● Offline queue active' : '● Online sync live'}
                </button>
              </div>

              <div
                className={`simulator-tabs flex rounded-lg border p-1 text-xs ${
                  isDark ? 'border-cyan-300/20 bg-[#050B16]' : 'border-slate-200 bg-slate-100'
                }`}
              >
                {(['checkout', 'khata', 'inventory', 'analytics'] as PreviewTab[]).map((tab) => (
                  <button
                    key={tab}
                    onClick={() => setActiveTab(tab)}
                    aria-pressed={activeTab === tab}
                    className={`simulator-tab rounded-md px-3.5 py-1.5 font-semibold transition ${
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
                        Active bill · CameraX + ML Kit
                      </span>
                      <button
                        onClick={handleSimulateScan}
                        className={`simulator-action rounded-md px-3 py-1 text-xs font-semibold transition ${
                          isDark
                            ? 'bg-cyan-400 text-slate-950 hover:bg-cyan-300'
                            : 'bg-slate-950 text-white hover:bg-sky-600'
                        }`}
                      >
                        Add scanned item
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
                          onClick={() => setPartialUdhaar((partial) => !partial)}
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
                        className={`simulator-complete rounded-lg py-2.5 text-center text-xs font-bold shadow-md ${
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
                      <p className={`text-xs font-medium ${subTextCls}`}>Firestore Sync Status</p>
                      <p className={`font-mono-num mt-1 text-3xl font-bold ${kickerCls}`}>
                        {isOffline ? 'Queued' : 'Ready'}
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Platform architecture */}
      <div
        className={`architecture-band border-y py-5 ${
          isDark ? 'border-cyan-300/15 bg-[#081121]' : 'border-slate-200 bg-white'
        }`}
      >
        <div className="architecture-list mx-auto max-w-6xl px-6">
          {[
            'Room SQLite v7',
            'Cloud Firestore Multi-Tenant',
            'Google ML Kit Barcode',
            'CameraX Vision',
            'Partial Udhaar Ledger',
            'Total vs Cash-in-Hand',
            'Biometric Admin Lock',
            'Jetpack Compose Haze UI',
          ].map((tech) => (
            <span key={tech} className="architecture-item">
              {tech}
            </span>
          ))}
        </div>
      </div>

      <section className="mx-auto max-w-6xl px-6 py-16">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { value: 'Offline', label: 'Bills save on-device before syncing' },
            { value: 'CameraX', label: 'Barcode scanning on Android' },
            { value: 'Khata', label: 'Paid and due amounts stay separate' },
            { value: 'Firestore', label: 'Cloud sync resumes when connected' },
          ].map((item) => (
            <div key={item.value} className={`principle-card rounded-2xl border p-6 ${cardBg}`}>
              <p className={`font-mono-num text-xl font-semibold ${headingCls}`}>{item.value}</p>
              <p className={`mt-2 text-sm ${subTextCls}`}>{item.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Sticky Scroll Storytelling Workflow */}
      <section id="workflow" className="mx-auto max-w-6xl px-6 py-20">
        <div className="mb-14 max-w-2xl">
          <p className={`text-xs font-semibold ${kickerCls}`}>How it works</p>
          <h2 className={`mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl ${headingCls}`}>
            From barcode scan to synced ledger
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
                  aria-pressed={isActive}
                  data-active={isActive}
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
                    <span className={`font-mono-num text-xs font-medium ${kickerCls}`}>
                        Step {step.num} · {step.tag}
                    </span>
                    <span
                      className={`h-2.5 w-2.5 rounded-full transition-colors ${
                        isActive
                          ? isDark
                            ? 'bg-sky-200'
                            : 'bg-sky-700'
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
              className={`workflow-module-panel overflow-hidden rounded-2xl border p-6 ${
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
                <span className={`font-mono-num text-xs font-medium ${subTextCls}`}>
                Flick POS · Module {WORKFLOW_STEPS[activeStep].num}/04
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

              <div className={`workflow-state-content mt-6 min-h-[260px] rounded-xl border p-6 ${innerBg}`}>
                {activeStep === 0 && (
                  <div className="space-y-4">
                    <div
                      className={`relative flex h-24 items-center justify-center overflow-hidden rounded-xl border ${
                        isDark ? 'border-cyan-400/30 bg-[#09162B]' : 'border-sky-200 bg-white'
                      }`}
                    >
                      <div
                        className={`absolute inset-x-4 top-0 h-px ${isDark ? 'bg-sky-200' : 'bg-sky-700'}`}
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
                      Matches Staff Sales History, Counter Analytics &amp; Admin Analytics.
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
          <p className={`text-xs font-semibold ${kickerCls}`}>Capabilities</p>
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
                Room SQLite stores transactions on-device and syncs them to your Firestore workspace
                when the connection is available.
              </p>
            </div>
            <div className={`mt-5 space-y-2 rounded-xl border p-3.5 font-mono-num text-xs ${innerBg}`}>
              <div className="flex items-center justify-between">
                <span className={subTextCls}>Room SQLite Write (Bill #1048)</span>
                <span className={`font-semibold ${isDark ? 'text-emerald-300' : 'text-emerald-700'}`}>Local write</span>
              </div>
              <div className="flex items-center justify-between">
                <span className={subTextCls}>Cloud Firestore Reconcile</span>
                <span className={`font-semibold ${kickerCls}`}>On reconnect</span>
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
                ML Kit scan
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
              <h3 className={`mt-4 text-lg font-bold ${headingCls}`}>Edge-to-edge retail screens</h3>
              <p className={`mt-2 text-sm ${subTextCls}`}>
                Built with Jetpack Compose, Haze surfaces and gesture-based navigation.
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

      {/* Store formats */}
      <section
        className={`retail-band border-y py-20 ${
          isDark ? 'border-cyan-300/15 bg-[#071122]' : 'border-slate-200 bg-white'
        }`}
      >
        <div className="mx-auto max-w-6xl px-6">
          <div className="mb-12 flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div className="max-w-2xl">
              <p className={`text-xs font-semibold ${kickerCls}`}>
                Store formats
              </p>
              <h2 className={`mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl ${headingCls}`}>
                Billing and stock tools for the way local retail works.
              </h2>
            </div>
          </div>

          <div className="retail-grid grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                title: 'Kirana & Supermarkets',
                desc: 'Fast rush-hour scanning, loose-item billing, and neighborhood monthly Khata settlements.',
                stat: 'Daily billing',
              },
              {
                title: 'Pharmacies & Wellness',
                desc: 'Batch-level SKU lookup, low-stock alerts, and instant customer credit history.',
                stat: 'Stock control',
              },
              {
                title: 'Hardware & Electronics',
                desc: 'High-ticket Partial Udhaar tracking with paid vs due breakdown on every invoice.',
                stat: 'Customer credit',
              },
              {
                title: 'Multi-Outlet Franchises',
                desc: 'Centralized Admin Analytics with Staff Sales History and multi-tenant Firestore sync.',
                stat: 'Multiple outlets',
              },
            ].map((ind) => (
              <div key={ind.title} className={`retail-card rounded-2xl border p-6 ${innerBg}`}>
                <p className={`text-xs font-medium ${kickerCls}`}>{ind.stat}</p>
                <h3 className={`mt-2.5 text-base font-bold ${headingCls}`}>{ind.title}</h3>
                <p className={`mt-2 text-sm leading-relaxed ${subTextCls}`}>{ind.desc}</p>
              </div>
            ))}
          </div>

        </div>
      </section>

      {/* SaaS pricing */}
      <section id="pricing" className="mx-auto max-w-6xl px-6 py-20 [perspective:1200px]">
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className={`text-xs font-semibold ${kickerCls}`}>Pricing</p>
            <h2 className={`mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl ${headingCls}`}>
              Predictable pricing per store counter.
            </h2>
          </div>
        </div>

        <div className="pricing-grid mt-10 grid gap-6 md:grid-cols-3">
          {[
            {
              name: 'Starter Store',
              price: '₹99',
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
              price: '₹399',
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
              className={`pricing-card ${plan.featured ? 'plan-card-featured' : ''} flex flex-col justify-between rounded-2xl border p-8 transition ${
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

      {/* Contact */}
      <section id="cta" className="mx-auto max-w-6xl px-6 pb-20 pt-6">
        <div className="site-cta-surface relative overflow-hidden rounded-2xl border p-10 text-center md:p-16">
          <div className="relative z-10">
            <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
              See Flick POS at your counter.
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-sm sm:text-base">
              Experience offline-first billing, automated Khata tracking, and real-time multi-store
              Cloud Firestore sync with Flick POS.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-4">
              <a
                href="mailto:hello@flickpos.in"
                className="site-cta-primary rounded-lg px-7 py-3 text-sm font-semibold"
              >
                Request Live Demo
              </a>
              <a
                href="#preview"
                className="site-cta-secondary rounded-lg border px-7 py-3 text-sm font-medium"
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
                src={flickLogo}
                alt="Flick POS"
                className={`h-7 w-7 shrink-0 rounded-md border object-cover ${
                  isDark ? 'border-cyan-400/40' : 'border-sky-200'
                }`}
              />
              Flick POS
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
          <p className="font-mono-num">Billing · Inventory · Khata</p>
        </div>
      </footer>
    </div>
  )
}
