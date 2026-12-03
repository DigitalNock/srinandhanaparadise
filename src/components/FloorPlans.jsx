import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import * as Tabs from '@radix-ui/react-tabs'
import * as Dialog from '@radix-ui/react-dialog'
import {
  ArrowRight, ArrowUp, BedDouble, ChevronLeft, ChevronRight, Crosshair,
  Maximize2, RotateCcw, X, ZoomIn, ZoomOut,
} from 'lucide-react'
import { wings, MAX_AREA, PLAN_RATIO, planViews, facts, badges, RERA } from '../data/floorplans'

gsap.registerPlugin(ScrollTrigger, useGSAP)

// Vite base path (e.g. /demos/sri-nandana-paradise/) for files in public/
const B = import.meta.env.BASE_URL

const pad = (n) => String(n).padStart(2, '0')
const ANGLE = { North: 0, East: 90, South: 180, West: 270 }
const clamp = (v, a, b) => Math.min(b, Math.max(a, v))

// Exact CSS for specific unit thumbnails: { unitNo: { size, pos } }
// Browser DevTools me element.style se jo background-size / background-position mile, wahi yaha daalein.
const THUMB_CSS = {
  8: { size: '76% auto', pos: '46.8889% 95.0296%' },
}

// Makes sure every image path from the data file works under the Vite base path
const resolveSrc = (src) => {
  if (!src) return src
  if (/^(https?:|data:|blob:)/.test(src)) return src
  if (src.startsWith(B)) return src
  return `${B}${src.replace(/^\/+/, '')}`
}

const steps = [
  ['01', 'Pick a plan'],
  ['02', 'Tap a home on the plan'],
  ['03', 'Zoom in, see rooms & 3D'],
  ['04', 'Enquire'],
]

/* ---------------- small pieces ---------------- */

function Chip({ active, onClick, children }) {
  return (
    <button
      onClick={onClick}
      className={`rounded-full border px-4 py-1.5 text-xs uppercase tracking-widest transition-all ${
        active ? 'border-gold bg-gold text-deep' : 'border-white/20 text-white/70 hover:border-white/50 hover:text-white'
      }`}
    >
      {children}
    </button>
  )
}

// key plan: click a block to switch (numbers only, no wing names)
function WingLocator({ active, onPick }) {
  return (
    <svg viewBox="0 0 80 112" className="h-24 w-18">
      {[3, 2, 1].map((n, i) => {
        const on = active === `wing-${n}`
        return (
          <g key={n} onClick={() => onPick(`wing-${n}`)} style={{ cursor: 'pointer' }}>
            <rect x="8" y={6 + i * 36} width="64" height="28" rx="6"
              style={{ fill: on ? '#d4a437' : 'rgba(255,255,255,0.1)', transition: 'fill .4s' }} />
            <text x="40" y={25 + i * 36} textAnchor="middle" fontSize="11"
              style={{ fill: on ? '#0e3b4a' : 'rgba(255,255,255,0.5)', fontWeight: 600 }}>
              {n}
            </text>
          </g>
        )
      })}
    </svg>
  )
}

function Compass({ facing }) {
  const needle = useRef()
  useGSAP(() => {
    gsap.fromTo(needle.current, { rotation: -140, svgOrigin: '60 60' },
      { rotation: ANGLE[facing], svgOrigin: '60 60', duration: 1.6, ease: 'elastic.out(1, 0.5)' })
  }, { dependencies: [facing] })
  return (
    <svg viewBox="0 0 120 120" className="h-28 w-28">
      <circle cx="60" cy="60" r="54" fill="none" stroke="rgba(255,255,255,0.2)" strokeWidth="2" />
      <circle cx="60" cy="60" r="44" fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="1" />
      {[['N', 60, 15], ['E', 108, 64], ['S', 60, 112], ['W', 12, 64]].map(([l, x, y]) => (
        <text key={l} x={x} y={y} textAnchor="middle" fontSize="10" fill="rgba(255,255,255,0.7)">{l}</text>
      ))}
      <g ref={needle}>
        <polygon points="60,20 67,60 53,60" fill="#d4a437" />
        <polygon points="60,100 67,60 53,60" fill="rgba(255,255,255,0.25)" />
      </g>
      <circle cx="60" cy="60" r="4" fill="#0e3b4a" stroke="#d4a437" strokeWidth="2" />
    </svg>
  )
}

function AreaCounter({ value }) {
  const ref = useRef()
  useGSAP(() => {
    const o = { v: 0 }
    gsap.to(o, { v: value, duration: 1.1, ease: 'power2.out',
      onUpdate: () => ref.current && (ref.current.textContent = Math.round(o.v)) })
  }, { dependencies: [value] })
  return <span ref={ref}>0</span>
}

/* live crop of the brochure plan, centred on the unit */
function Thumb({ unit }) {
  const k = 2.8 // zoom
  const H = k / PLAN_RATIO // image height in card-width units
  const ch = 0.5 // card thumb is 2:1

  const ax = Number.isFinite(unit.at?.[0]) ? clamp(unit.at[0], 0, 1) : 0.5
  const ay = Number.isFinite(unit.at?.[1]) ? clamp(unit.at[1], 0, 1) : 0.5
  const px = clamp(((0.5 - ax * k) / (1 - k)) * 100, 0, 100)
  const py = clamp(((ch / 2 - ay * H) / (ch - H)) * 100, 0, 100)

  // exact CSS override for this unit (if any)
  const css = THUMB_CSS[unit.no]

  return (
    <div className="relative aspect-2/1 overflow-hidden rounded-2xl bg-cream">
      <div
        className="absolute inset-0 transition-transform duration-700 group-hover:scale-110"
        style={{
          backgroundImage: `url(${B}images/plans/${unit.wing}.webp)`,
          backgroundSize: css?.size ?? `${k * 100}% auto`,
          backgroundPosition: css?.pos ?? `${px}% ${py}%`,
          backgroundRepeat: 'no-repeat',
        }}
      />
    </div>
  )
}

/* ---------------- plan with hotspots ---------------- */

function WingMap({ wing, match, onOpen }) {
  const ref = useRef()
  useGSAP(() => {
    gsap.from('.wm-img', { opacity: 0, scale: 1.04, duration: 0.9, ease: 'power3.out' })
    gsap.from('.hotspot', { scale: 0, stagger: 0.09, delay: 0.3, duration: 0.6, ease: 'back.out(2.4)' })
  }, { scope: ref })

  return (
    <div ref={ref} className="mx-auto mb-12 max-w-4xl">
      <p className="mb-3 text-center text-xs uppercase tracking-[0.3em] text-white/50">
        Typical floor plan — tap a number
      </p>
      <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-[#eef1f5] shadow-2xl">
        <img src={`${B}images/plans/${wing.id}.webp`} alt="Typical floor plan" className="wm-img block w-full" draggable={false} />
        {wing.units.map((u) => {
          const ok = match(u)
          return (
            <button
              key={u.no}
              disabled={!ok}
              onClick={() => onOpen(u)}
              aria-label={`Open unit ${u.no}`}
              style={{ left: `${u.at[0] * 100}%`, top: `${u.at[1] * 100}%` }}
              className={`hotspot group absolute -translate-x-1/2 -translate-y-1/2 transition-opacity ${ok ? '' : 'pointer-events-none opacity-20'}`}
            >
              <span className="absolute inset-0 animate-ping rounded-full bg-gold/60" />
              <span className="relative flex h-8 w-8 items-center justify-center rounded-full border-2 border-white bg-deep text-[11px] font-bold text-gold shadow-lg transition group-hover:scale-125 group-hover:bg-gold group-hover:text-deep md:h-11 md:w-11 md:text-sm">
                {pad(u.no)}
              </span>
              <span className="pointer-events-none absolute left-1/2 top-full z-10 mt-2 -translate-x-1/2 whitespace-nowrap rounded-full bg-deep px-3 py-1 text-[11px] text-white opacity-0 shadow-xl transition group-hover:opacity-100">
                {u.area} sq.ft · {u.type} · {u.facing}
              </span>
            </button>
          )
        })}
      </div>
    </div>
  )
}

/* ---------------- plan viewer (focus + zoom + pan, plan / 3D) ---------------- */

function PlanViewer({ unit }) {
  const box = useRef()
  const drag = useRef(null)
  const [vi, setVi] = useState(0)
  const [scale, setScale] = useState(1)
  const [pos, setPos] = useState({ x: 0, y: 0 })
  const [moving, setMoving] = useState(false)
  const [bad, setBad] = useState({}) // views whose image failed to load

  // Resolve paths under the Vite base. If an image fails, fall back to a zoomed
  // crop of the typical floor plan (same image the unit cards already use).
  const views = planViews(unit).map((x) =>
    bad[x.src]
      ? {
          ...x,
          raw: x.src,
          src: `${B}images/plans/${unit.wing}.webp`,
          ratio: PLAN_RATIO,
          at: unit.at,
          zoom: 2.8,
          fallback: true,
        }
      : { ...x, raw: x.src, src: resolveSrc(x.src) }
  )
  const v = views[vi] || views[0]
  const ratio = v?.ratio || PLAN_RATIO
  const vat = v?.at || unit.at
  const vzoom = v?.zoom || 2.5

  const focus = () => {
    const el = box.current
    if (!el) return
    const w = el.clientWidth
    const h = el.clientHeight
    if (!w || !h) return
    const ih = Math.min(w / ratio, h)
    const iw = ih * ratio
    setScale(vzoom)
    setPos({ x: -vzoom * (vat[0] - 0.5) * iw, y: -vzoom * (vat[1] - 0.5) * ih })
  }
  const full = () => { setScale(1); setPos({ x: 0, y: 0 }) }
  const zoomTo = (n) => {
    const s = clamp(n, 1, 5)
    setScale(s)
    if (s === 1) setPos({ x: 0, y: 0 })
  }

  // re-focus when the view changes, the dialog finishes opening, or the box resizes
  useEffect(() => {
    const t = setTimeout(focus, 120)
    const t2 = setTimeout(focus, 500)
    return () => { clearTimeout(t); clearTimeout(t2) }
  }, [vi, unit.no, v?.src])

  const down = (e) => {
    drag.current = { sx: e.clientX, sy: e.clientY, ox: pos.x, oy: pos.y }
    setMoving(true)
    e.currentTarget.setPointerCapture(e.pointerId)
  }
  const move = (e) => {
    if (!drag.current || scale === 1) return
    setPos({ x: drag.current.ox + e.clientX - drag.current.sx, y: drag.current.oy + e.clientY - drag.current.sy })
  }
  const up = () => { drag.current = null; setMoving(false) }

  if (!v) return null

  return (
    <div
      ref={box}
      className="relative h-full min-h-[40vh] select-none overflow-hidden bg-cream"
      style={{ cursor: scale > 1 ? 'grab' : 'zoom-in', touchAction: 'none' }}
      onPointerDown={down}
      onPointerMove={move}
      onPointerUp={up}
      onWheel={(e) => zoomTo(scale - e.deltaY * 0.002)}
      onDoubleClick={() => (scale > 1.05 ? full() : focus())}
    >
      <img
        key={v.src}
        src={v.src}
        alt={`Unit ${unit.no} ${v.label}`}
        draggable={false}
        onLoad={focus}
        onError={() => setBad((b) => (b[v.raw] ? b : { ...b, [v.raw]: true }))}
        className="absolute inset-0 h-full w-full object-contain"
        style={{
          transform: `translate(${pos.x}px, ${pos.y}px) scale(${scale})`,
          transition: moving ? 'none' : 'transform .7s cubic-bezier(.2,.8,.2,1)',
        }}
      />

      {v.fallback && (
        <span className="absolute bottom-16 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-deep/85 px-3 py-1 text-[10px] uppercase tracking-widest text-white/80">
          Detailed image not found · showing floor plan
        </span>
      )}

      {/* view switch */}
      <div className="absolute left-4 top-4 flex gap-1 rounded-full bg-deep/85 p-1 text-[10px] uppercase tracking-widest text-white/80 backdrop-blur">
        {views.map((x, i) => (
          <button key={x.key} onClick={() => setVi(i)}
            className={`rounded-full px-3 py-1 transition ${i === vi ? 'bg-gold text-deep' : 'hover:bg-white/15'}`}>
            {x.label}
          </button>
        ))}
      </div>

      {/* toolbar */}
      <div className="absolute bottom-4 left-1/2 flex -translate-x-1/2 items-center gap-1 rounded-full bg-deep/90 p-1.5 text-white shadow-xl backdrop-blur">
        <button onClick={() => zoomTo(scale - 0.5)} aria-label="Zoom out" className="rounded-full p-2 hover:bg-white/15"><ZoomOut size={18} /></button>
        <span className="w-12 text-center text-xs tabular-nums">{Math.round(scale * 100)}%</span>
        <button onClick={() => zoomTo(scale + 0.5)} aria-label="Zoom in" className="rounded-full p-2 hover:bg-white/15"><ZoomIn size={18} /></button>
        <button onClick={focus} aria-label="Focus this unit" title="Focus this unit" className="rounded-full p-2 hover:bg-white/15"><Crosshair size={17} /></button>
        <button onClick={full} aria-label="Full floor" title="Full floor" className="rounded-full p-2 hover:bg-white/15"><RotateCcw size={16} /></button>
      </div>
      <span className="absolute right-4 top-4 hidden rounded-full bg-deep/80 px-3 py-1 text-[10px] uppercase tracking-widest text-white/80 md:block">
        Scroll to zoom · drag to move
      </span>
    </div>
  )
}

/* ---------------- dialog ---------------- */

function PlanDialog({ unit, onClose, onNavigate }) {
  const last = useRef(unit)
  if (unit) last.current = unit
  const u = last.current
  if (!u) return null

  const wing = wings.find((w) => w.id === u.wing)
  const i = wing.units.findIndex((x) => x.no === u.no)
  const prev = wing.units[i - 1]
  const next = wing.units[i + 1]

  const enquire = () => {
    onClose()
    setTimeout(() => document.getElementById('enquiry')?.scrollIntoView({ behavior: 'smooth' }), 400)
  }

  return (
    <Dialog.Root open={!!unit} onOpenChange={(o) => !o && onClose()}>
      <Dialog.Portal>
        <Dialog.Overlay className="dlg-overlay fixed inset-0 z-80 bg-black/70 backdrop-blur-sm" />
        <Dialog.Content
          data-lenis-prevent
          className="dlg-content fixed left-1/2 top-1/2 z-90 grid h-[90vh] w-[94vw] max-w-6xl grid-rows-[40vh_1fr] overflow-hidden rounded-4xl border border-white/10 bg-[#0a2d38] text-white shadow-2xl outline-none md:grid-cols-[1.5fr_1fr] md:grid-rows-1"
        >
          <PlanViewer key={`${u.wing}-${u.no}`} unit={u} />

          <div data-lenis-prevent className="relative overflow-y-auto p-7 md:p-9">
            <Dialog.Close asChild>
              <button aria-label="Close" className="absolute right-4 top-4 rounded-full border border-white/20 p-2 hover:bg-white/10"><X size={18} /></button>
            </Dialog.Close>

            <p className="text-xs uppercase tracking-[0.35em] text-gold">Typical floor</p>
            <Dialog.Title className="mt-2 font-display text-6xl leading-none">Unit {pad(u.no)}</Dialog.Title>
            <Dialog.Description className="mt-3 text-white/60">{u.type} · {u.facing} facing</Dialog.Description>

            <div className="mt-6 flex items-end gap-2">
              <span className="font-display text-7xl leading-none text-gold"><AreaCounter value={u.area} /></span>
              <span className="mb-2 text-white/60">sq.ft</span>
            </div>
            <div className="mt-3 h-0.75 w-full overflow-hidden rounded-full bg-white/10">
              <div key={u.no} className="h-full origin-left animate-[grow_1.2s_ease-out_forwards] bg-linear-to-r from-leaf to-gold"
                style={{ width: `${(u.area / MAX_AREA) * 100}%` }} />
            </div>

            <div className="mt-8 flex items-center gap-5 rounded-2xl border border-white/10 bg-white/4 p-4">
              <Compass facing={u.facing} />
              <div>
                <p className="text-xs uppercase tracking-widest text-white/50">Main door faces</p>
                <p className="font-display text-4xl text-gold">{u.facing}</p>
                <p className="mt-1 flex items-center gap-1.5 text-sm text-white/70"><BedDouble size={16} /> {u.beds} bedrooms</p>
              </div>
            </div>

            <div className="mt-8">
              <p className="mb-3 text-xs uppercase tracking-widest text-white/50">Room sizes (ft)</p>
              <ul className="divide-y divide-white/10 text-sm">
                {u.rooms.map(([room, size]) => (
                  <li key={room} className="flex justify-between py-2">
                    <span className="text-white/70">{room}</span>
                    <span className="tabular-nums">{size}</span>
                  </li>
                ))}
              </ul>
            </div>

            <button onClick={enquire}
              className="group mt-8 flex w-full items-center justify-center gap-2 rounded-full bg-gold py-3.5 font-semibold text-deep transition hover:scale-[1.02]">
              Enquire about this unit
              <ArrowRight size={18} className="transition group-hover:translate-x-1" />
            </button>

            <div className="mt-4 flex gap-3">
              <button disabled={!prev} onClick={() => onNavigate(prev)}
                className="flex flex-1 items-center justify-center gap-1 rounded-full border border-white/20 py-2.5 text-sm transition enabled:hover:bg-white/10 disabled:opacity-30">
                <ChevronLeft size={16} /> {prev ? `Unit ${pad(prev.no)}` : 'Prev'}
              </button>
              <button disabled={!next} onClick={() => onNavigate(next)}
                className="flex flex-1 items-center justify-center gap-1 rounded-full border border-white/20 py-2.5 text-sm transition enabled:hover:bg-white/10 disabled:opacity-30">
                {next ? `Unit ${pad(next.no)}` : 'Next'} <ChevronRight size={16} />
              </button>
            </div>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}

/* ---------------- unit grid ---------------- */

function UnitGrid({ wing, match, onOpen }) {
  const ref = useRef()

  useGSAP(() => {
    gsap.from('.unit', { y: 60, opacity: 0, rotateX: -25, transformPerspective: 800, stagger: 0.07, duration: 0.8, ease: 'power3.out' })
    gsap.fromTo('.area-fill', { scaleX: 0 }, { scaleX: 1, duration: 1.2, stagger: 0.07, delay: 0.3, ease: 'power3.out' })
  }, { scope: ref })

  const onMove = (e) => {
    const el = e.currentTarget
    const r = el.getBoundingClientRect()
    const x = (e.clientX - r.left) / r.width - 0.5
    const y = (e.clientY - r.top) / r.height - 0.5
    gsap.to(el, { rotateY: x * 12, rotateX: -y * 12, transformPerspective: 700, duration: 0.4, ease: 'power2.out' })
    el.style.setProperty('--mx', `${(x + 0.5) * 100}%`)
    el.style.setProperty('--my', `${(y + 0.5) * 100}%`)
  }
  const onLeave = (e) => gsap.to(e.currentTarget, { rotateY: 0, rotateX: 0, duration: 0.8, ease: 'elastic.out(1, 0.5)' })

  return (
    <div ref={ref} className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {wing.units.map((u) => {
        const ok = match(u)
        const is2 = u.type === '2 BHK'
        return (
          <div key={u.no} className="unit">
            <button
              onClick={() => onOpen(u)}
              disabled={!ok}
              onMouseMove={onMove}
              onMouseLeave={onLeave}
              className={`group relative w-full overflow-hidden rounded-3xl border p-4 text-left transition-[opacity,filter,border-color] duration-500 transform-3d ${
                ok ? 'border-white/15 bg-linear-to-br from-white/9 to-white/2 hover:border-gold/60'
                   : 'pointer-events-none border-white/5 bg-white/2 opacity-25 grayscale'
              }`}
            >
              <div className="pointer-events-none absolute inset-0 z-10 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                style={{ background: 'radial-gradient(260px circle at var(--mx,50%) var(--my,50%), rgba(212,164,55,0.15), transparent 70%)' }} />

              <div className="relative">
                <Thumb unit={u} />
                <span className={`absolute left-3 top-3 rounded-full px-3 py-1 text-[11px] font-semibold uppercase tracking-widest ${is2 ? 'bg-gold text-deep' : 'bg-leaf text-white'}`}>
                  {u.type}
                </span>
                <Maximize2 size={16} className="absolute right-3 top-3 text-deep/60 transition group-hover:text-deep" />
              </div>

              <div className="relative mt-4 flex items-end justify-between px-2">
                <span className="font-display text-6xl leading-none text-transparent" style={{ WebkitTextStroke: '1.5px #d4a437' }}>{pad(u.no)}</span>
                <p className="font-display text-3xl">{u.area}<span className="ml-1 font-body text-sm text-white/50">sq.ft</span></p>
              </div>
              <div className="relative mx-2 mt-3 h-0.75 rounded-full bg-white/10">
                <div className="area-fill h-full origin-left rounded-full bg-linear-to-r from-leaf to-gold" style={{ width: `${(u.area / MAX_AREA) * 100}%` }} />
              </div>

              <div className="relative mt-4 flex items-center justify-between px-2 pb-1 text-sm text-white/70">
                <span className="flex items-center gap-2">
                  <span className="flex h-8 w-8 items-center justify-center rounded-full border border-white/20">
                    <ArrowUp size={15} className="text-gold" style={{ transform: `rotate(${ANGLE[u.facing]}deg)` }} />
                  </span>
                  {u.facing} facing
                </span>
                <span className="flex items-center gap-1.5"><BedDouble size={16} /> {u.beds}</span>
              </div>
            </button>
          </div>
        )
      })}
    </div>
  )
}

/* ---------------- section ---------------- */

export default function FloorPlans() {
  const root = useRef()
  const [wingId, setWingId] = useState('wing-1')
  const [bhk, setBhk] = useState('all')
  const [facing, setFacing] = useState('all')
  const [selected, setSelected] = useState(null)

  useGSAP(() => {
    gsap.from('.fp-head > *', { y: 50, opacity: 0, stagger: 0.12, duration: 1, ease: 'power3.out',
      scrollTrigger: { trigger: '.fp-head', start: 'top 80%' } })
    gsap.from('.fp-fact', { y: 30, opacity: 0, stagger: 0.08, duration: 0.8, ease: 'power3.out',
      scrollTrigger: { trigger: '.fp-facts', start: 'top 88%' } })
    gsap.from('.fp-step', { x: -30, opacity: 0, stagger: 0.12, duration: 0.8, ease: 'power3.out',
      scrollTrigger: { trigger: '.fp-steps', start: 'top 90%' } })
    gsap.from('.fp-controls', { y: 30, opacity: 0, duration: 0.9, ease: 'power3.out',
      scrollTrigger: { trigger: '.fp-controls', start: 'top 90%' } })
    gsap.to('.fp-bgword', { xPercent: -30, ease: 'none',
      scrollTrigger: { trigger: root.current, start: 'top bottom', end: 'bottom top', scrub: true } })
  }, { scope: root })

  const wing = wings.find((w) => w.id === wingId)
  const n2 = wing.units.filter((u) => u.type === '2 BHK').length
  const n3 = wing.units.length - n2
  const areas = wing.units.map((u) => u.area)
  const match = (u) => (bhk === 'all' || u.type === bhk) && (facing === 'all' || u.facing === facing)

  return (
    <section
      id="floor-plans"
      ref={root}
      className="relative overflow-hidden bg-deep py-28 text-white md:py-36"
      style={{
        backgroundImage: 'linear-gradient(rgba(255,255,255,0.035) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.035) 1px, transparent 1px)',
        backgroundSize: '48px 48px',
      }}
    >
      <div className="pointer-events-none absolute left-0 top-16 select-none whitespace-nowrap">
        <span className="fp-bgword block font-display text-[18rem] leading-none text-white/3">
          FLOOR PLANS · FLOOR PLANS · FLOOR PLANS
        </span>
      </div>

      <div className="relative mx-auto max-w-7xl px-6">
        <div className="fp-head mb-10 max-w-3xl">
          <p className="mb-4 text-xs uppercase tracking-[0.4em] text-gold">Floor plans</p>
          <h2 className="font-display text-5xl leading-[1.05] md:text-7xl">
            Designed for modern <span className="text-gold">family living.</span>
          </h2>
          <p className="mt-5 max-w-xl text-white/70">
            2 &amp; 3 BHK homes with well-planned balconies and expansive windows. Choose a plan, tap a home on the real layout and zoom into every room.
          </p>
        </div>

        {/* brochure facts */}
        <div className="fp-facts mb-6 grid grid-cols-3 gap-3 md:grid-cols-6">
          {facts.map(([n, l]) => (
            <div key={l} className="fp-fact rounded-2xl border border-white/10 bg-white/4 px-4 py-4 text-center">
              <p className="font-display text-3xl text-gold md:text-4xl">{n}</p>
              <p className="mt-1 text-[11px] uppercase tracking-widest text-white/50">{l}</p>
            </div>
          ))}
        </div>
        <div className="mb-12 flex flex-wrap gap-2">
          {badges.map((b) => (
            <span key={b} className="rounded-full border border-gold/40 px-4 py-1.5 text-xs uppercase tracking-widest text-gold/90">{b}</span>
          ))}
        </div>

        {/* flow */}
        <ol className="fp-steps mb-12 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map(([n, t]) => (
            <li key={n} className="fp-step flex items-center gap-4 border-l border-gold/40 pl-4">
              <span className="font-display text-4xl text-transparent" style={{ WebkitTextStroke: '1px #d4a437' }}>{n}</span>
              <span className="text-sm text-white/80">{t}</span>
            </li>
          ))}
        </ol>

        <Tabs.Root value={wingId} onValueChange={setWingId}>
          <div className="fp-controls mb-10 flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex items-center gap-5">
              <WingLocator active={wingId} onPick={setWingId} />
              <Tabs.List aria-label="Select plan" className="flex gap-2 rounded-full border border-white/15 bg-white/5 p-1.5">
                {wings.map((w, idx) => (
                  <Tabs.Trigger key={w.id} value={w.id}
                    className="rounded-full px-5 py-2.5 text-sm font-semibold tracking-wide text-white/70 transition-all hover:text-white data-[state=active]:bg-gold data-[state=active]:text-deep md:px-7">
                    {pad(idx + 1)}
                  </Tabs.Trigger>
                ))}
              </Tabs.List>
            </div>

            <div className="flex flex-wrap gap-x-8 gap-y-3">
              <div className="flex flex-wrap items-center gap-2">
                {['all', '2 BHK', '3 BHK'].map((v) => (
                  <Chip key={v} active={bhk === v} onClick={() => setBhk(v)}>{v === 'all' ? 'All sizes' : v}</Chip>
                ))}
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {['all', 'North', 'East', 'West'].map((v) => (
                  <Chip key={v} active={facing === v} onClick={() => setFacing(v)}>{v === 'all' ? 'Any facing' : v}</Chip>
                ))}
              </div>
            </div>
          </div>

          <p className="mb-6 text-sm text-white/60">
            <span className="text-white">{wing.units.length} homes</span> · {n2} × 2 BHK · {n3} × 3 BHK ·{' '}
            {Math.min(...areas)} to {Math.max(...areas)} sq.ft
          </p>

          {wings.map((w) => (
            <Tabs.Content key={w.id} value={w.id} className="outline-none">
              <WingMap wing={w} match={match} onOpen={setSelected} />
              <UnitGrid wing={w} match={match} onOpen={setSelected} />
            </Tabs.Content>
          ))}
        </Tabs.Root>

      </div>

      <PlanDialog unit={selected} onClose={() => setSelected(null)} onNavigate={setSelected} />
    </section>
  )
}