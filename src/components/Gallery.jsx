import { useCallback, useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import * as Dialog from '@radix-ui/react-dialog'
import { ChevronLeft, ChevronRight, Expand, Moon, Sun, X } from 'lucide-react'
import { gallery, categories } from '../data/gallery'

gsap.registerPlugin(ScrollTrigger, useGSAP)

// Vite base path (e.g. /demos/sri-nandana-paradise/) for files in public/
const B = import.meta.env.BASE_URL

// Jab bhi public/images me koi image replace karein, ye number badha dein
const V = '2'

const IMG = {
  day: `${B}images/elevation-day.webp?v=${V}`,
  night: `${B}images/elevation-night.webp?v=${V}`,
  aerial: `${B}images/aerial.webp?v=${V}`,
}
const pad = (n) => String(n).padStart(2, '0')
const clamp = (v, a, b) => Math.min(b, Math.max(a, v))

/* ---------------- 1. Day <-> Night slider ---------------- */

function DayNight() {
  const box = useRef()
  const input = useRef()
  const tl = useRef()
  const dragging = useRef(false)

  const setPos = (v) => {
    box.current?.style.setProperty('--pos', `${v}%`)
    if (input.current) input.current.value = v
  }

  // small auto demo when it scrolls into view
  useGSAP(
    () => {
      const o = { v: 50 }
      const upd = () => setPos(o.v)
      setPos(50)
      tl.current = gsap
        .timeline({ scrollTrigger: { trigger: box.current, start: 'top 70%', once: true } })
        .to(o, { v: 15, duration: 1.3, ease: 'power2.inOut', onUpdate: upd })
        .to(o, { v: 85, duration: 1.8, ease: 'power2.inOut', onUpdate: upd })
        .to(o, { v: 50, duration: 1.2, ease: 'power2.inOut', onUpdate: upd })
    },
    { scope: box }
  )

  const fromX = (x) => {
    const r = box.current.getBoundingClientRect()
    setPos(clamp(((x - r.left) / r.width) * 100, 0, 100))
  }
  const down = (e) => {
    tl.current?.kill()
    dragging.current = true
    e.currentTarget.setPointerCapture(e.pointerId)
    fromX(e.clientX)
  }
  const move = (e) => dragging.current && fromX(e.clientX)
  const up = () => (dragging.current = false)

  return (
    <div
      ref={box}
      style={{ '--pos': '50%', touchAction: 'pan-y' }}
      onPointerDown={down}
      onPointerMove={move}
      onPointerUp={up}
      onPointerCancel={up}
      className="relative aspect-4/3 w-full cursor-ew-resize select-none overflow-hidden rounded-4xl bg-deep/10 shadow-2xl shadow-deep/25 focus-within:ring-4 focus-within:ring-gold/50 md:aspect-[2.1/1]"
    >
      {/* DAY (left side) */}
      <img
        src={IMG.day}
        alt="Sri Nandana Paradise by day"
        draggable={false}
        className="absolute inset-0 h-full w-full object-cover"
      />
      {/* NIGHT (right side, revealed by the slider) */}
      <img
        src={IMG.night}
        alt="Sri Nandana Paradise by night"
        draggable={false}
        className="absolute inset-0 h-full w-full object-cover"
        style={{ clipPath: 'inset(0 0 0 var(--pos))' }}
      />

      {/* keyboard control */}
      <input
        ref={input}
        type="range"
        min="0"
        max="100"
        step="1"
        defaultValue="50"
        aria-label="Compare day and night view"
        onChange={(e) => {
          tl.current?.kill()
          setPos(+e.target.value)
        }}
        className="sr-only"
      />

      {/* divider + knob */}
      <div className="pointer-events-none absolute inset-y-0 w-0.5 bg-white/90" style={{ left: 'var(--pos)' }}>
        <span className="absolute left-1/2 top-1/2 flex h-14 w-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-gold text-deep shadow-xl">
          <ChevronLeft size={18} />
          <ChevronRight size={18} />
        </span>
      </div>

      <span className="pointer-events-none absolute left-4 top-4 flex items-center gap-2 rounded-full bg-white/80 px-4 py-1.5 text-xs font-semibold uppercase tracking-widest text-deep backdrop-blur">
        <Sun size={14} /> Day
      </span>
      <span className="pointer-events-none absolute right-4 top-4 flex items-center gap-2 rounded-full bg-deep/80 px-4 py-1.5 text-xs font-semibold uppercase tracking-widest text-white backdrop-blur">
        <Moon size={14} /> Night
      </span>
      <span className="pointer-events-none absolute bottom-4 left-1/2 -translate-x-1/2 rounded-full bg-black/40 px-4 py-1.5 text-[10px] uppercase tracking-[0.3em] text-white/90 backdrop-blur">
        Drag to compare
      </span>
    </div>
  )
}

/* ---------------- 4. Lightbox ---------------- */

function Lightbox({ items, index, setIndex }) {
  const open = index !== null
  const last = useRef(0)
  if (open) last.current = Math.min(index, items.length - 1)
  const i = last.current
  const it = items[i]
  const touch = useRef(null)

  const go = useCallback(
    (d) => setIndex((n) => (n === null ? n : (n + d + items.length) % items.length)),
    [items.length, setIndex]
  )

  useEffect(() => {
    if (!open) return
    const h = (e) => {
      if (e.key === 'ArrowRight') go(1)
      if (e.key === 'ArrowLeft') go(-1)
    }
    window.addEventListener('keydown', h)
    return () => window.removeEventListener('keydown', h)
  }, [open, go])

  if (!it) return null

  return (
    <Dialog.Root open={open} onOpenChange={(o) => !o && setIndex(null)}>
      <Dialog.Portal>
        <Dialog.Overlay data-lenis-prevent className="dlg-overlay fixed inset-0 z-80 bg-black/90 backdrop-blur-md" />
        <Dialog.Content
          data-lenis-prevent
          onPointerDown={(e) => (touch.current = e.clientX)}
          onPointerUp={(e) => {
            if (touch.current === null) return
            const dx = e.clientX - touch.current
            if (Math.abs(dx) > 70) go(dx < 0 ? 1 : -1)
            touch.current = null
          }}
          className="lb-content fixed inset-0 z-90 flex flex-col text-white outline-none"
        >
          <Dialog.Title className="sr-only">{it.title}</Dialog.Title>
          <Dialog.Description className="sr-only">Photo {i + 1} of {items.length}</Dialog.Description>

          {/* top bar */}
          <div className="flex items-center justify-between p-5">
            <span className="font-display text-2xl tabular-nums">
              {pad(i + 1)} <span className="text-white/40">/ {pad(items.length)}</span>
            </span>
            <Dialog.Close asChild>
              <button aria-label="Close" className="rounded-full border border-white/30 p-2.5 hover:bg-white/10">
                <X size={20} />
              </button>
            </Dialog.Close>
          </div>

          {/* image */}
          <div className="relative flex min-h-0 flex-1 items-center justify-center px-4 md:px-20">
            <button aria-label="Previous" onClick={() => go(-1)} className="absolute left-3 z-10 rounded-full border border-white/30 bg-black/30 p-3 backdrop-blur hover:bg-white/15 md:left-6">
              <ChevronLeft size={22} />
            </button>

            <img
              key={it.id}
              src={it.src}
              alt={it.title}
              draggable={false}
              className="lb-img max-h-full max-w-full rounded-2xl object-contain shadow-2xl"
            />

            <button aria-label="Next" onClick={() => go(1)} className="absolute right-3 z-10 rounded-full border border-white/30 bg-black/30 p-3 backdrop-blur hover:bg-white/15 md:right-6">
              <ChevronRight size={22} />
            </button>
          </div>

          {/* caption + thumbs */}
          <div className="p-5 text-center">
            <p className="text-xs uppercase tracking-[0.35em] text-gold">{it.cat}</p>
            <p className="mt-1 font-display text-3xl">{it.title}</p>
            <div className="mx-auto mt-4 flex max-w-full justify-center gap-2 overflow-x-auto pb-1">
              {items.map((t, n) => (
                <button
                  key={t.id}
                  onClick={() => setIndex(n)}
                  aria-label={t.title}
                  className={`h-12 w-16 shrink-0 overflow-hidden rounded-lg border-2 transition ${
                    n === i ? 'scale-110 border-gold' : 'border-transparent opacity-50 hover:opacity-100'
                  }`}
                >
                  <img src={t.src} alt="" className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
            <p className="mt-3 text-[11px] text-white/40">Sri Nandana Paradise</p>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}

/* ---------------- Section ---------------- */

export default function Gallery() {
  const root = useRef()
  const [filter, setFilter] = useState('All')
  const [lb, setLb] = useState(null)

  const items = filter === 'All' ? gallery : gallery.filter((g) => g.cat === filter)

  // header + expanding photo
  useGSAP(
    () => {
      gsap.from('.gl-head > *', {
        y: 50,
        opacity: 0,
        stagger: 0.12,
        duration: 1,
        ease: 'power3.out',
        scrollTrigger: { trigger: '.gl-head', start: 'top 80%' },
      })
      gsap.to('.gl-bgword', {
        xPercent: -30,
        ease: 'none',
        scrollTrigger: { trigger: '.gl-top', start: 'top bottom', end: 'bottom top', scrub: true },
      })

      const tl = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: {
          trigger: '.exp',
          start: 'top top',
          end: '+=130%',
          pin: true,
          scrub: 0.6,
          anticipatePin: 1,
          invalidateOnRefresh: true,
        },
      })
      tl.fromTo(
        '.exp-frame',
        { clipPath: 'inset(20% 32% 20% 32% round 36px)' },
        { clipPath: 'inset(0% 0% 0% 0% round 0px)', duration: 1 }
      )
        .fromTo('.exp-img', { scale: 1.5 }, { scale: 1, duration: 1 }, 0)
        .to('.exp-big', { scale: 1.5, opacity: 0, duration: 0.8 }, 0)
        .to('.exp-hint', { opacity: 0, duration: 0.2 }, 0)
        .fromTo('.exp-text', { y: 60, opacity: 0 }, { y: 0, opacity: 1, duration: 0.4 }, 0.7)
        .to({}, { duration: 0.25 })
    },
    { scope: root }
  )

  // masonry: re-runs when the filter changes
  useGSAP(
    () => {
      gsap.set('.g-item', { opacity: 0, y: 90 })
      ScrollTrigger.batch('.g-item', {
        start: 'top 92%',
        once: true,
        onEnter: (batch) =>
          gsap.to(batch, { opacity: 1, y: 0, stagger: 0.12, duration: 0.9, ease: 'power3.out', overwrite: true }),
      })
      gsap.utils.toArray('.g-item').forEach((el) => {
        gsap.fromTo(
          el.querySelector('.g-img'),
          { yPercent: -8, scale: 1.18 },
          {
            yPercent: 8,
            ease: 'none',
            scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true },
          }
        )
      })
      ScrollTrigger.refresh()
    },
    { scope: root, dependencies: [filter], revertOnUpdate: true }
  )

  return (
    <section id="gallery" ref={root} className="bg-cream text-deep">
      {/* header */}
      <div className="gl-top relative overflow-hidden pb-14 pt-28 md:pt-36">
        <div className="pointer-events-none absolute left-0 top-10 select-none whitespace-nowrap">
          <span className="gl-bgword block font-display text-[18rem] leading-none text-deep/4">
            GALLERY · GALLERY · GALLERY
          </span>
        </div>
        <div className="gl-head relative mx-auto max-w-7xl px-6">
          <p className="mb-4 text-xs uppercase tracking-[0.4em] text-leaf">Gallery</p>
          <h2 className="max-w-3xl font-display text-5xl leading-[1.05] md:text-7xl">
            Experience Life at  <span className="text-leaf">Sri Nandana Paradise.</span>
          </h2>
          <p className="mt-5 max-w-xl text-deep/70">
Experience the beauty of every moment, from refreshing sunlit mornings to peaceful evenings. Discover a lifestyle where comfort, nature, and happiness come together.          </p>
        </div>
      </div>

      {/* 1. day / night */}
      <div className="mx-auto max-w-6xl px-6 pb-24">
        <DayNight />
      </div>

      {/* 2. expanding photo */}
      <div className="exp relative h-screen overflow-hidden bg-deep">
        <div className="exp-big pointer-events-none absolute inset-0 flex select-none items-center justify-center">
          <span className="font-display text-[22vw] leading-none text-white/10">GREENERY</span>
        </div>

        <div className="exp-frame absolute inset-0">
          <img
            src={IMG.aerial}
            alt="Aerial view of the community"
            className="exp-img h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-linear-to-t from-black/70 via-black/10 to-transparent" />
        </div>

        <div className="exp-hint absolute bottom-10 left-1/2 -translate-x-1/2 text-xs uppercase tracking-[0.35em] text-white/60">
          Keep scrolling
        </div>

        <div className="exp-text absolute inset-x-0 bottom-0 mx-auto max-w-7xl px-6 pb-14 text-white">
          <p className="mb-3 text-xs uppercase tracking-[0.4em] text-gold">The community</p>
          <h3 className="max-w-3xl font-display text-4xl leading-tight md:text-6xl">
            A thoughtfully designed community surrounded by greenery.
          </h3>
        </div>
      </div>

      {/* 3. masonry */}
      <div className="mx-auto max-w-7xl px-6 py-24 md:py-32">
        <div className="mb-10 flex flex-wrap items-center gap-2">
          {categories.map((c) => (
            <button
              key={c}
              onClick={() => setFilter(c)}
              className={`rounded-full border px-5 py-2 text-xs uppercase tracking-widest transition-all ${
                filter === c
                  ? 'border-deep bg-deep text-white'
                  : 'border-deep/20 text-deep/70 hover:border-deep/60 hover:text-deep'
              }`}
            >
              {c}
            </button>
          ))}
          <span className="ml-auto text-sm text-deep/50">{items.length} photos</span>
        </div>

        <div key={filter} className="columns-1 gap-5 sm:columns-2 lg:columns-3">
          {items.map((it, n) => (
            <figure key={it.id} className="g-item mb-5 break-inside-avoid">
              <button
                onClick={() => setLb(n)}
                className={`group relative block w-full overflow-hidden rounded-3xl bg-deep/10 ${it.ratio}`}
              >
                <img
                  src={it.src}
                  alt={it.title}
                  loading="lazy"
                  draggable={false}
                  className="g-img absolute inset-0 h-full w-full object-cover transition-[scale] duration-700 group-hover:scale-110"
                  style={{ objectPosition: it.pos }}
                />
                <div className="absolute inset-0 bg-linear-to-t from-black/70 via-transparent to-transparent opacity-80 transition-opacity group-hover:opacity-100" />

                <span className="absolute left-4 top-4 rounded-full bg-white/15 px-3 py-1 text-[10px] uppercase tracking-widest text-white backdrop-blur">
                  {it.cat}
                </span>
                <span className="absolute right-4 top-4 flex h-10 w-10 scale-50 items-center justify-center rounded-full bg-gold text-deep opacity-0 transition-all duration-500 group-hover:scale-100 group-hover:opacity-100">
                  <Expand size={16} />
                </span>

                <figcaption className="absolute inset-x-0 bottom-0 translate-y-2 p-5 text-left text-white transition-transform duration-500 group-hover:translate-y-0">
                  <span className="font-display text-2xl leading-tight">{it.title}</span>
                </figcaption>
              </button>
            </figure>
          ))}
        </div>

        <p className="mt-6 text-xs text-deep/40">Sri Nandana Paradise</p>
      </div>

      <Lightbox items={items} index={lb} setIndex={setLb} />
    </section>
  )
}
