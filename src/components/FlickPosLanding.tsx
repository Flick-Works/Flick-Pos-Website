import { useLayoutEffect, useRef, useState } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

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

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      // 1. Top scroll progress bar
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

      // 2. Hero staggered entrance
      gsap.from('.hero-anim', {
        y: 28,
        opacity: 0,
        duration: 0.85,
        stagger: 0.1,
        ease: 'power3.out',
        clearProps: 'transform',
      })

      // 3. 3D perspective hero mockup flatten on scroll
      gsap.fromTo(
        '.hero-device-frame',
        { rotateX: 11, scale: 0.94, y: 24 },
        {
          rotateX: 0,
          scale: 1,
          y: 0,
          ease: 'none',
          scrollTrigger: {
            trigger: '.hero-device-wrap',
            start: 'top 85%',
            end: 'top 25%',
            scrub: 0.8,
          },
        }
      )

      // 4. Stat counters count-up on scroll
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
            start: 'top 88%',
            once: true,
          },
          onUpdate: () => {
            el.textContent = `${prefix}${obj.val.toFixed(decimals)}${suffix}`
          },
        })
      })

      // 5. Sticky workflow step triggers
      gsap.utils.toArray<HTMLElement>('.workflow-step-card').forEach((card, idx) => {
        ScrollTrigger.create({
          trigger: card,
          start: 'top 55%',
          end: 'bottom 45%',
          onEnter: () => setActiveStep(idx),
          onEnterBack: () => setActiveStep(idx),
        })
      })

      // 6. Bento cards stagger reveal
      gsap.from('.bento-card', {
        y: 32,
        opacity: 0,
        duration: 0.7,
        stagger: 0.08,
        ease: 'power3.out',
        clearProps: 'all',
        scrollTrigger: {
          trigger: '.bento-grid',
          start: 'top 95%',
          once: true,
        },
      })

      // 7. Pricing cards reveal
      gsap.from('.pricing-card', {
        y: 28,
        opacity: 0,
        duration: 0.65,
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

  return (
    <div ref={rootRef} className="relative min-h-screen bg-[#FAFAFB] text-slate-900">
      {/* Top Scroll Progress Bar */}
      <div className="fixed inset-x-0 top-0 z-[60] h-[3px] bg-slate-200/50">
        <div className="scroll-progress-bar h-full origin-left scale-x-0 bg-gradient-to-r from-indigo-600 via-sky-500 to-emerald-500" />
      </div>

      {/* Daylight Ambient Mesh */}
      <div className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[760px] bg-dot-grid [mask-image:radial-gradient(ellipse_75%_65%_at_50%_15%,#000_55%,transparent_100%)]" />
      <div className="pointer-events-none absolute left-1/2 top-[-120px] -z-10 h-[440px] w-[860px] -translate-x-1/2 rounded-3xl bg-gradient-to-tr from-indigo-200/45 via-sky-100/50 to-emerald-100/45 blur-3xl" />

      {/* Navbar */}
      <header className="sticky top-0 z-50 border-b border-slate-200/80 bg-white/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-6 py-3.5">
          <a href="#" className="flex shrink-0 items-center gap-2.5 whitespace-nowrap text-lg font-bold tracking-tight text-slate-950">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-indigo-500 text-sm font-extrabold text-white shadow-md shadow-indigo-500/25">
              F
            </span>
            <span>Flick POS</span>
            <span className="rounded-md border border-indigo-200 bg-indigo-50 px-2 py-0.5 text-[10px] font-semibold text-indigo-700">
              v5.5
            </span>
          </a>

          <nav className="hidden items-center gap-7 whitespace-nowrap text-sm font-medium text-slate-600 lg:flex">
            <a href="#preview" className="transition hover:text-slate-950">Interactive UI</a>
            <a href="#workflow" className="transition hover:text-slate-950">How It Works</a>
            <a href="#capabilities" className="transition hover:text-slate-950">Capabilities</a>
            <a href="#pricing" className="transition hover:text-slate-950">Pricing</a>
            <a href="#faq" className="transition hover:text-slate-950">FAQ</a>
          </nav>

          <div className="flex shrink-0 items-center gap-3 whitespace-nowrap">
            <a
              href="#pricing"
              className="hidden text-sm font-semibold text-slate-700 transition hover:text-slate-950 sm:inline-block"
            >
              View Plans
            </a>
            <a
              href="#cta"
              className="rounded-lg bg-slate-950 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-600"
            >
              Book Live Demo
            </a>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="mx-auto max-w-6xl px-6 pb-14 pt-16 text-center md:pt-24">
        <div className="hero-anim mb-6 inline-flex items-center gap-2 rounded-md border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-700 shadow-sm">
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-sm bg-emerald-400 opacity-75" />
            <span className="relative inline-flex h-2 w-2 rounded-sm bg-emerald-500" />
          </span>
          Flick POS v5.5 • Offline-First Multi-Tenant Retail OS
        </div>

        <h1 className="hero-anim mx-auto max-w-4xl text-4xl font-extrabold tracking-tight text-slate-950 sm:text-6xl sm:leading-[1.06]">
          Bill every counter at{' '}
          <span className="bg-gradient-to-r from-indigo-600 via-sky-600 to-emerald-600 bg-clip-text text-transparent">
            zero-latency speed.
          </span>
        </h1>

        <p className="hero-anim mx-auto mt-6 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg">
          The modern Point-of-Sale, inventory, and digital Khata platform engineered for Indian
          retail and franchises. Works seamlessly offline on Room SQLite and syncs in real time with
          Cloud Firestore.
        </p>

        <div className="hero-anim mt-8 flex flex-wrap items-center justify-center gap-3.5">
          <a
            href="#pricing"
            className="rounded-lg bg-indigo-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-600/25 transition hover:-translate-y-0.5 hover:bg-indigo-700"
          >
            Start 14-Day Free Trial
          </a>
          <a
            href="#preview"
            className="rounded-lg border border-slate-300 bg-white px-6 py-3 text-sm font-semibold text-slate-800 shadow-sm transition hover:border-slate-400 hover:bg-slate-50"
          >
            Try Interactive Simulator ↓
          </a>
        </div>

        {/* 3D Scroll-Scrubbed Interactive Day-Mode POS Simulator */}
        <div id="preview" className="hero-device-wrap mt-14 [perspective:1200px]">
          <div className="hero-device-frame mx-auto max-w-5xl rounded-3xl border border-slate-200/90 bg-white p-3 shadow-[0_28px_80px_-20px_rgba(15,23,42,0.14)] sm:p-5">
            {/* Simulator Top Chrome */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-1.5">
                  <span className="h-3 w-3 rounded-sm bg-rose-400" />
                  <span className="h-3 w-3 rounded-sm bg-amber-400" />
                  <span className="h-3 w-3 rounded-sm bg-emerald-400" />
                </div>
                <span className="text-xs font-semibold text-slate-500">
                  Counter #01 • {isOffline ? 'Offline Mode (Room SQLite)' : 'Cloud Synced (Firestore)'}
                </span>
                <button
                  onClick={() => setIsOffline(!isOffline)}
                  className={`rounded-md border px-2.5 py-0.5 text-[11px] font-semibold transition ${
                    isOffline
                      ? 'border-amber-200 bg-amber-50 text-amber-700'
                      : 'border-emerald-200 bg-emerald-50 text-emerald-700'
                  }`}
                >
                  {isOffline ? '● Offline Queue Active' : '● Online Sync Live'} (Toggle)
                </button>
              </div>

              <div className="flex rounded-lg border border-slate-200 bg-slate-100/80 p-1 text-xs">
                {(['checkout', 'khata', 'inventory', 'analytics'] as PreviewTab[]).map((tab) => (
                  <button
                    key={tab}
                    onClick={() => setActiveTab(tab)}
                    className={`rounded-md px-3.5 py-1.5 font-semibold transition ${
                      activeTab === tab
                        ? 'bg-white text-slate-950 shadow-sm'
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
                  <div className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4 md:col-span-2">
                    <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                        Active Bill • CameraX ML Kit Ready
                      </span>
                      <button
                        onClick={handleSimulateScan}
                        className="rounded-md bg-slate-950 px-3 py-1 text-xs font-semibold text-white transition hover:bg-indigo-600"
                      >
                        + Simulate Barcode Scan
                      </button>
                    </div>

                    <div className="divide-y divide-slate-200/70 rounded-xl border border-slate-200/80 bg-white px-4">
                      {cart.map((item) => (
                        <div key={item.id} className="flex items-center justify-between py-3 text-sm">
                          <div>
                            <p className="font-semibold text-slate-900">{item.name}</p>
                            <p className="font-mono-num text-xs text-slate-500">
                              SKU {item.sku} • Qty {item.qty} × ₹{item.price}
                            </p>
                          </div>
                          <span className="font-mono-num font-bold text-slate-900">
                            ₹{item.qty * item.price}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Split Payment Card */}
                  <div className="flex flex-col justify-between rounded-2xl border border-indigo-200/80 bg-gradient-to-b from-indigo-50/70 to-white p-5">
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold uppercase tracking-wider text-indigo-700">
                          Split Payment
                        </span>
                        <button
                          onClick={() => setPartialUdhaar(!partialUdhaar)}
                          className={`rounded-md px-2.5 py-0.5 text-[11px] font-semibold transition ${
                            partialUdhaar
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-emerald-100 text-emerald-800'
                          }`}
                        >
                          {partialUdhaar ? 'Partial Udhaar On' : 'Full Cash'}
                        </button>
                      </div>

                      <div className="mt-4 space-y-2.5 text-sm">
                        <div className="flex justify-between text-slate-600">
                          <span>Bill Total</span>
                          <span className="font-mono-num font-bold text-slate-950">₹{billTotal}</span>
                        </div>
                        <div className="flex justify-between text-emerald-700">
                          <span>Paid (Cash-in-Hand)</span>
                          <span className="font-mono-num font-bold">₹{paidAmount}</span>
                        </div>
                        <div className="flex justify-between border-t border-indigo-100 pt-2.5 text-amber-700">
                          <span>Posted to Khata</span>
                          <span className="font-mono-num font-bold">₹{dueAmount}</span>
                        </div>
                      </div>
                    </div>

                    <div className="mt-6">
                      <div className="rounded-lg bg-indigo-600 py-2.5 text-center text-xs font-semibold text-white shadow-md shadow-indigo-600/20">
                        {isOffline ? 'Save Offline to Room SQLite' : 'Complete & Sync Bill'}
                      </div>
                      <p className="mt-2 text-center text-[11px] text-slate-500">
                        {dueAmount > 0
                          ? `Only ₹${dueAmount} dueAmount posts to Khata`
                          : 'Zero balance due • Full cash settled'}
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'khata' && (
                <div className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4">
                  <div className="mb-3 flex items-center justify-between">
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                      Digital Khata &amp; Udhaar Auto-Posting
                    </span>
                    <span className="rounded-md bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-800">
                      3 Active Credit Accounts
                    </span>
                  </div>
                  <div className="grid gap-3 sm:grid-cols-3">
                    {[
                      { name: 'Ramesh Kirana', due: '₹1,420', note: 'Partial Udhaar • Bill #1042' },
                      { name: 'Suresh Traders', due: '₹3,850', note: 'Due in 5 days • Verified' },
                      { name: 'Meena General', due: `₹${dueAmount || 207}`, note: 'Live from Counter #01' },
                    ].map((entry) => (
                      <div key={entry.name} className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
                        <p className="font-semibold text-slate-900">{entry.name}</p>
                        <p className="font-mono-num mt-1 text-2xl font-bold text-amber-600">{entry.due}</p>
                        <p className="mt-1 text-xs text-slate-500">{entry.note}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {activeTab === 'inventory' && (
                <div className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4">
                  <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                      Live Stock &amp; Low-Inventory Alerts
                    </span>
                    <span className="rounded-md bg-rose-100 px-2.5 py-0.5 text-xs font-semibold text-rose-800">
                      2 SKUs Below Reorder Point
                    </span>
                  </div>
                  <div className="grid gap-3 sm:grid-cols-3">
                    {[
                      { name: 'Tata Sampann Toor Dal', stock: '42 units', status: 'In Stock', tone: 'text-emerald-700 bg-emerald-50 border-emerald-200' },
                      { name: 'Fortune Sunlite Oil 1L', stock: '6 units', status: 'Low Stock', tone: 'text-amber-700 bg-amber-50 border-amber-200' },
                      { name: 'Amul Gold Milk 500ml', stock: '3 units', status: 'Restock Now', tone: 'text-rose-700 bg-rose-50 border-rose-200' },
                    ].map((sku) => (
                      <div key={sku.name} className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
                        <div className="flex items-center justify-between gap-2">
                          <span className={`rounded-md border px-2 py-0.5 text-[10px] font-semibold ${sku.tone}`}>
                            {sku.status}
                          </span>
                          <span className="font-mono-num text-xs font-bold text-slate-700">{sku.stock}</span>
                        </div>
                        <p className="mt-2.5 text-sm font-semibold text-slate-900">{sku.name}</p>
                        <p className="mt-1 text-xs text-slate-500">Synced with Room SQLite</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {activeTab === 'analytics' && (
                <div className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4">
                  <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                      Counter Analytics • Today
                    </span>
                    <button
                      onClick={() => setCashOnly(!cashOnly)}
                      className="rounded-md border border-indigo-200 bg-indigo-50 px-3.5 py-1 text-xs font-semibold text-indigo-700 transition hover:bg-indigo-100"
                    >
                      Toggle: {cashOnly ? 'Cash-in-Hand Only' : 'Total Billed Revenue'}
                    </button>
                  </div>
                  <div className="grid gap-3 sm:grid-cols-3">
                    <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
                      <p className="text-xs font-medium text-slate-500">
                        {cashOnly ? 'Cash-in-Hand Collected' : 'Total Billed Revenue'}
                      </p>
                      <p className="font-mono-num mt-1 text-3xl font-bold text-slate-950">
                        {cashOnly ? '₹18,450' : '₹24,920'}
                      </p>
                    </div>
                    <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
                      <p className="text-xs font-medium text-slate-500">Bills Processed</p>
                      <p className="font-mono-num mt-1 text-3xl font-bold text-emerald-600">142</p>
                    </div>
                    <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
                      <p className="text-xs font-medium text-slate-500">Firestore Sync Health</p>
                      <p className="font-mono-num mt-1 text-3xl font-bold text-indigo-600">100%</p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Architecture Stack Marquee */}
      <div className="overflow-hidden border-y border-slate-200/80 bg-white py-5">
        <div className="animate-marquee items-center gap-12 text-xs font-bold uppercase tracking-[0.2em] text-slate-400">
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
              <span className="h-1.5 w-1.5 rounded-sm bg-indigo-400" />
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
            <div
              key={stat.label}
              className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs"
            >
              <div
                className="stat-counter font-mono-num text-4xl font-extrabold tracking-tight text-slate-950"
                data-target={stat.target}
                data-decimals={stat.decimals}
                data-prefix={stat.prefix || ''}
                data-suffix={stat.suffix || ''}
              >
                {stat.prefix || ''}0{stat.suffix || ''}
              </div>
              <p className="mt-2 text-sm text-slate-600">{stat.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Sticky Scroll Storytelling Workflow */}
      <section id="workflow" className="mx-auto max-w-6xl px-6 py-20">
        <div className="mb-14 max-w-2xl">
          <p className="text-xs font-bold uppercase tracking-widest text-indigo-600">Scroll Workflow</p>
          <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-950 sm:text-4xl">
            From barcode scan to synced ledger—animated by your store flow.
          </h2>
        </div>

        <div className="grid items-start gap-12 lg:grid-cols-12">
          {/* Left Narrative Steps */}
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
                      ? 'border-indigo-500 bg-white shadow-xl shadow-indigo-500/10'
                      : 'border-slate-200/80 bg-white/60 opacity-70 hover:opacity-100'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono-num text-xs font-bold text-indigo-600">
                      STEP {step.num} • {step.tag}
                    </span>
                    <span
                      className={`h-2.5 w-2.5 rounded-sm transition ${
                        isActive ? 'bg-indigo-600 ring-4 ring-indigo-100' : 'bg-slate-300'
                      }`}
                    />
                  </div>
                  <h3 className="mt-3 text-xl font-bold text-slate-950">{step.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">{step.desc}</p>
                </button>
              )
            })}
          </div>

          {/* Right Sticky Morphing Device Card */}
          <div className="lg:sticky lg:top-28 lg:col-span-6">
            <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl shadow-slate-900/10">
              <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                <span className="font-mono-num text-xs font-semibold text-slate-500">
                  FLICK POS LIVE MODULE • {WORKFLOW_STEPS[activeStep].num}/04
                </span>
                <span className="rounded-md bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
                  {WORKFLOW_STEPS[activeStep].tag}
                </span>
              </div>

              <div className="mt-6 min-h-[260px] rounded-2xl border border-slate-200/80 bg-slate-50 p-6">
                {activeStep === 0 && (
                  <div className="space-y-4">
                    <div className="relative flex h-24 items-center justify-center overflow-hidden rounded-xl border border-indigo-200 bg-white">
                      <div className="animate-scan-beam absolute inset-x-4 top-0 h-0.5 bg-gradient-to-r from-transparent via-indigo-600 to-transparent" />
                      <div className="flex gap-1">
                        {[3, 1, 2, 4, 1, 3, 2, 1, 4, 2, 1, 3, 2].map((w, i) => (
                          <div key={i} className="h-12 bg-slate-900" style={{ width: `${w * 3}px` }} />
                        ))}
                      </div>
                    </div>
                    <div className="flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-800">
                      <span>✓ Detected: 89010588 • Tata Toor Dal 1kg</span>
                      <span>+1 Added</span>
                    </div>
                  </div>
                )}

                {activeStep === 1 && (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs font-semibold text-amber-800">
                      <span>Network Status: Offline</span>
                      <span>Local SQLite Active</span>
                    </div>
                    <div className="space-y-2 rounded-xl border border-slate-200 bg-white p-4 text-xs">
                      <div className="flex justify-between font-semibold text-slate-900">
                        <span>Bill #1048 (Saved Locally)</span>
                        <span className="text-emerald-600">Queued for Sync</span>
                      </div>
                      <div className="h-2 overflow-hidden rounded-sm bg-slate-100">
                        <div className="h-full w-full rounded-sm bg-emerald-500" />
                      </div>
                      <p className="text-slate-500">Auto-pushes to Cloud Firestore on reconnect.</p>
                    </div>
                  </div>
                )}

                {activeStep === 2 && (
                  <div className="space-y-3">
                    <div className="rounded-xl border border-slate-200 bg-white p-4">
                      <p className="text-xs font-semibold text-slate-500">Split Checkout Breakdown</p>
                      <div className="mt-3 flex h-4 overflow-hidden rounded-sm bg-slate-100">
                        <div className="w-[65%] bg-emerald-500" />
                        <div className="w-[35%] bg-amber-500" />
                      </div>
                      <div className="mt-3 flex justify-between text-xs font-semibold">
                        <span className="text-emerald-700">Paid Cash: ₹650</span>
                        <span className="text-amber-700">Udhaar Due: ₹350 → Khata</span>
                      </div>
                    </div>
                    <div className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-xs text-slate-600">
                      Ledger Note: <span className="font-semibold text-slate-900">Bill ₹1,000 | Paid ₹650 | Due ₹350</span>
                    </div>
                  </div>
                )}

                {activeStep === 3 && (
                  <div className="space-y-3">
                    <div className="grid grid-cols-2 gap-3">
                      <div className="rounded-xl border border-slate-200 bg-white p-4">
                        <p className="text-[11px] font-medium text-slate-500">Total Billed</p>
                        <p className="font-mono-num mt-1 text-2xl font-extrabold text-slate-950">₹24,920</p>
                      </div>
                      <div className="rounded-xl border border-indigo-200 bg-indigo-50/70 p-4">
                        <p className="text-[11px] font-medium text-indigo-700">Cash-in-Hand</p>
                        <p className="font-mono-num mt-1 text-2xl font-extrabold text-indigo-900">₹18,450</p>
                      </div>
                    </div>
                    <div className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-xs font-medium text-slate-600">
                      Matches Staff Sales History, Counter Analytics &amp; Admin Analytics in v5.5.
                    </div>
                  </div>
                )}
              </div>

              <div className="mt-5 flex items-center justify-between">
                <div>
                  <p className="font-mono-num text-2xl font-extrabold text-slate-950">
                    {WORKFLOW_STEPS[activeStep].metric}
                  </p>
                  <p className="text-xs text-slate-500">{WORKFLOW_STEPS[activeStep].metricLabel}</p>
                </div>
                <a
                  href="#pricing"
                  className="rounded-lg bg-slate-950 px-4 py-2 text-xs font-semibold text-white transition hover:bg-indigo-600"
                >
                  Deploy on Your Counter
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Capabilities Bento Grid */}
      <section id="capabilities" className="mx-auto max-w-6xl px-6 py-20">
        <div className="mb-12 max-w-2xl">
          <p className="text-xs font-bold uppercase tracking-widest text-indigo-600">Capabilities</p>
          <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-950 sm:text-4xl">
            Enterprise retail control, built into a crisp mobile POS.
          </h2>
        </div>

        <div className="bento-grid grid gap-5 md:grid-cols-6">
          <div className="bento-card flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-7 shadow-xs md:col-span-3">
            <div>
              <span className="inline-block rounded-md bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
                Room SQLite + Firestore
              </span>
              <h3 className="mt-4 text-xl font-bold text-slate-950">Offline-First Architecture</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                Local database schema v7 ensures every transaction writes instantly on-device and syncs
                seamlessly to your multi-tenant Firestore workspace.
              </p>
            </div>
            <div className="mt-5 space-y-2 rounded-xl border border-slate-200/80 bg-slate-50 p-3.5 font-mono-num text-xs">
              <div className="flex items-center justify-between">
                <span className="text-slate-600">Room SQLite Write (Bill #1048)</span>
                <span className="font-semibold text-emerald-700">0.4 ms</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-600">Cloud Firestore Reconcile</span>
                <span className="font-semibold text-indigo-700">Auto-Synced</span>
              </div>
            </div>
          </div>

          <div className="bento-card flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-7 shadow-xs md:col-span-3">
            <div>
              <span className="inline-block rounded-md bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-700">
                Digital Khata Ledger
              </span>
              <h3 className="mt-4 text-xl font-bold text-slate-950">Partial Udhaar &amp; Auto-Posting</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                Accept mixed Cash + Credit bills without manual math. Paid and due amounts are tracked
                independently with clear transaction notes.
              </p>
            </div>
            <div className="mt-5 rounded-xl border border-slate-200/80 bg-slate-50 p-3.5">
              <div className="flex h-2.5 overflow-hidden rounded-sm bg-slate-200">
                <div className="w-[65%] bg-emerald-500" />
                <div className="w-[35%] bg-amber-500" />
              </div>
              <div className="mt-2.5 flex justify-between font-mono-num text-[11px] font-semibold">
                <span className="text-emerald-700">Paid: ₹650 (Cash-in-Hand)</span>
                <span className="text-amber-700">Due: ₹350 → Khata</span>
              </div>
            </div>
          </div>

          <div className="bento-card flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-7 shadow-xs md:col-span-2">
            <div>
              <span className="inline-block rounded-md bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                ML Kit Vision
              </span>
              <h3 className="mt-4 text-lg font-bold text-slate-950">CameraX Barcode Scan</h3>
              <p className="mt-2 text-sm text-slate-600">
                Zero external scanners needed. Instant SKU recognition directly from your device camera.
              </p>
            </div>
            <div className="mt-5 flex items-center justify-between rounded-xl border border-slate-200/80 bg-slate-50 px-3.5 py-2.5">
              <div className="flex gap-0.5">
                {[2, 1, 3, 1, 2, 1, 3, 2, 1, 2].map((w, i) => (
                  <div key={i} className="h-6 bg-slate-800" style={{ width: `${w * 2}px` }} />
                ))}
              </div>
              <span className="font-mono-num text-[11px] font-semibold text-emerald-700">120ms scan</span>
            </div>
          </div>

          <div className="bento-card flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-7 shadow-xs md:col-span-2">
            <div>
              <span className="inline-block rounded-md bg-sky-50 px-3 py-1 text-xs font-semibold text-sky-700">
                Biometric Security
              </span>
              <h3 className="mt-4 text-lg font-bold text-slate-950">Role-Based Admin Locks</h3>
              <p className="mt-2 text-sm text-slate-600">
                Protect sensitive analytics, inventory edits, and staff payouts with Android Biometric auth.
              </p>
            </div>
            <div className="mt-5 flex items-center justify-between rounded-xl border border-slate-200/80 bg-slate-50 px-3.5 py-2.5 font-mono-num text-[11px]">
              <span className="font-semibold text-slate-700">Admin Vault</span>
              <span className="rounded-sm bg-sky-100 px-2 py-0.5 font-semibold text-sky-800">Biometric Locked</span>
            </div>
          </div>

          <div className="bento-card flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-7 shadow-xs md:col-span-2">
            <div>
              <span className="inline-block rounded-md bg-purple-50 px-3 py-1 text-xs font-semibold text-purple-700">
                Gestural UI
              </span>
              <h3 className="mt-4 text-lg font-bold text-slate-950">24 Edge-to-Edge Screens</h3>
              <p className="mt-2 text-sm text-slate-600">
                Built with Jetpack Compose + Haze glassmorphism and GPU-accelerated navigation controls.
              </p>
            </div>
            <div className="mt-5 grid grid-cols-3 gap-1.5 font-mono-num text-[10px] font-semibold text-slate-600">
              {['POS', 'Khata', 'Stock', 'Staff', 'Charts', 'Admin'].map((screen) => (
                <span key={screen} className="rounded-sm border border-slate-200 bg-slate-50 py-1 text-center">
                  {screen}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Store Formats & Social Proof */}
      <section className="border-y border-slate-200/80 bg-white py-20">
        <div className="mx-auto max-w-6xl px-6">
          <div className="mb-12 flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div className="max-w-2xl">
              <p className="text-xs font-bold uppercase tracking-widest text-indigo-600">
                Built For Indian Retail
              </p>
              <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-950 sm:text-4xl">
                Trusted across supermarkets, pharmacies &amp; multi-store franchises.
              </h2>
            </div>
            <p className="font-mono-num text-xs font-semibold text-slate-500">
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
              <div key={ind.title} className="rounded-2xl border border-slate-200 bg-[#FAFAFB] p-6">
                <p className="font-mono-num text-xs font-bold text-indigo-600">{ind.stat}</p>
                <h3 className="mt-2.5 text-base font-bold text-slate-950">{ind.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{ind.desc}</p>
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
                role: 'Multi-Counter Supermarket · Pune',
                impact: '42% faster closing',
              },
              {
                quote:
                  'We replaced bulky barcode guns with Flick POS on Android tablets. ML Kit scanning + Khata auto-posting saved hours every week.',
                name: 'Vikram Patel',
                role: 'Franchise Owner · Ahmedabad',
                impact: '₹0 hardware cost',
              },
              {
                quote:
                  'Offline-first Room storage with automatic Firestore sync means our rural and urban outlets run on the exact same system.',
                name: 'Ananya Deshmukh',
                role: 'Operations Lead · Nagpur',
                impact: '100% uptime',
              },
            ].map((t) => (
              <div
                key={t.name}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-xs"
              >
                <div>
                  <span className="inline-block rounded-md bg-emerald-50 px-2.5 py-0.5 font-mono-num text-[11px] font-semibold text-emerald-700">
                    {t.impact}
                  </span>
                  <p className="mt-3 text-sm leading-relaxed text-slate-700">“{t.quote}”</p>
                </div>
                <div className="mt-5 border-t border-slate-100 pt-4">
                  <p className="text-sm font-bold text-slate-950">{t.name}</p>
                  <p className="text-xs text-slate-500">{t.role}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Day-Mode SaaS Pricing */}
      <section id="pricing" className="mx-auto max-w-6xl px-6 py-20">
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-indigo-600">SaaS Pricing</p>
            <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-950 sm:text-4xl">
              Predictable pricing per store counter.
            </h2>
          </div>
          <button
            onClick={() => setQuarterly(!quarterly)}
            className="flex items-center gap-2.5 rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 shadow-xs transition hover:border-slate-300"
          >
            <span>{quarterly ? 'Quarterly Billing (Save 20%)' : 'Monthly Billing'}</span>
            <span className="rounded-md bg-indigo-600 px-2.5 py-0.5 text-[10px] text-white">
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
              className={`pricing-card flex flex-col justify-between rounded-3xl border p-8 transition ${
                plan.featured
                  ? 'border-indigo-600 bg-white shadow-2xl shadow-indigo-600/10 ring-1 ring-indigo-600'
                  : 'border-slate-200 bg-white shadow-xs'
              }`}
            >
              <div>
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-bold text-slate-950">{plan.name}</h3>
                  {plan.featured && (
                    <span className="rounded-md bg-indigo-600 px-3 py-0.5 text-[11px] font-semibold text-white">
                      Most Popular
                    </span>
                  )}
                </div>
                <div className="mt-5 flex items-baseline gap-1">
                  <span className="font-mono-num text-4xl font-extrabold text-slate-950">
                    {plan.price}
                  </span>
                  <span className="text-sm font-medium text-slate-500">{plan.unit}</span>
                </div>
                <p className="mt-2.5 text-sm text-slate-600">{plan.desc}</p>
                <ul className="mt-6 space-y-3 text-sm text-slate-700">
                  {plan.features.map((feat) => (
                    <li key={feat} className="flex items-center gap-2.5">
                      <span className="flex h-5 w-5 items-center justify-center rounded-sm bg-emerald-100 text-xs font-bold text-emerald-700">
                        ✓
                      </span>
                      {feat}
                    </li>
                  ))}
                </ul>
              </div>
              <a
                href="#cta"
                className={`mt-8 block rounded-lg py-3 text-center text-sm font-semibold transition ${
                  plan.featured
                    ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/20 hover:bg-indigo-700'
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
          <p className="text-xs font-bold uppercase tracking-widest text-indigo-600">FAQ</p>
          <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-950">
            Frequently Asked Questions
          </h2>
        </div>

        <div className="mt-10 space-y-3">
          {FAQS.map((item, idx) => (
            <div key={item.q} className="rounded-2xl border border-slate-200 bg-white shadow-xs">
              <button
                onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                className="flex w-full items-center justify-between px-6 py-4 text-left text-sm font-bold text-slate-900"
              >
                {item.q}
                <span className="ml-4 text-lg font-medium text-indigo-600">
                  {openFaq === idx ? '−' : '+'}
                </span>
              </button>
              {openFaq === idx && (
                <p className="border-t border-slate-100 px-6 py-4 text-sm leading-relaxed text-slate-600">
                  {item.a}
                </p>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Final CTA */}
      <section id="cta" className="mx-auto max-w-6xl px-6 pb-20 pt-6">
        <div className="relative overflow-hidden rounded-3xl border border-indigo-200/80 bg-gradient-to-br from-indigo-600 via-indigo-700 to-slate-900 p-10 text-center text-white shadow-2xl shadow-indigo-600/20 md:p-16">
          <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
            Upgrade your retail counter today.
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-sm text-indigo-100 sm:text-base">
            Experience offline-first billing, automated Khata tracking, and real-time multi-store
            Cloud Firestore sync with Flick POS v5.5.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-4">
            <a
              href="mailto:hello@flickpos.in"
              className="rounded-lg bg-white px-7 py-3 text-sm font-bold text-slate-950 shadow-lg transition hover:bg-indigo-50"
            >
              Request Live Demo
            </a>
            <a
              href="#preview"
              className="rounded-lg border border-white/30 bg-white/10 px-7 py-3 text-sm font-semibold text-white backdrop-blur transition hover:bg-white/20"
            >
              Back to Simulator
            </a>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white py-14">
        <div className="mx-auto grid max-w-6xl gap-10 px-6 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <div className="flex items-center gap-2 text-base font-bold text-slate-950">
              <span className="flex h-7 w-7 items-center justify-center rounded-md bg-indigo-600 text-xs font-bold text-white">
                F
              </span>
              Flick POS v5.5
            </div>
            <p className="mt-3 text-xs leading-relaxed text-slate-500">
              Offline-first multi-tenant Point-of-Sale, inventory management, and digital Khata
              software engineered for modern retail &amp; franchises.
            </p>
          </div>

          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900">Product</h4>
            <ul className="mt-3 space-y-2 text-xs text-slate-600">
              <li><a href="#preview" className="hover:text-slate-950">Interactive Simulator</a></li>
              <li><a href="#workflow" className="hover:text-slate-950">Scroll Workflow</a></li>
              <li><a href="#capabilities" className="hover:text-slate-950">Capabilities</a></li>
              <li><a href="#pricing" className="hover:text-slate-950">SaaS Pricing</a></li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900">Architecture</h4>
            <ul className="mt-3 space-y-2 font-mono-num text-xs text-slate-600">
              <li>Room SQLite (Schema v7)</li>
              <li>Cloud Firestore Sync</li>
              <li>CameraX + Google ML Kit</li>
              <li>Android 7.0+ (API 24–37)</li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900">Contact</h4>
            <ul className="mt-3 space-y-2 text-xs text-slate-600">
              <li><a href="mailto:hello@flickpos.in" className="hover:text-slate-950">hello@flickpos.in</a></li>
              <li><a href="#faq" className="hover:text-slate-950">Technical FAQ</a></li>
              <li><a href="#cta" className="hover:text-slate-950">Request Live Demo</a></li>
            </ul>
          </div>
        </div>

        <div className="mx-auto mt-10 flex max-w-6xl flex-col items-center justify-between gap-3 border-t border-slate-100 px-6 pt-6 text-xs text-slate-500 sm:flex-row">
          <p>© {new Date().getFullYear()} Flick Works. All rights reserved.</p>
          <p className="font-mono-num">Production Release v5.5 • Built for Retail</p>
        </div>
      </footer>
    </div>
  )
}
