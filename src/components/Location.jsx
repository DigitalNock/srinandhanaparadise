import { useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import { MapPin, Navigation, Clock } from 'lucide-react'
import { project, places, cats, filters } from '../data/location'

gsap.registerPlugin(ScrollTrigger, useGSAP)

const SIZE = 600
const C = SIZE / 2
const MAX_KM = 12
const MAX_R = 270
const rOf = (km) => 30 + (km / MAX_KM) * (MAX_R - 30)
const RINGS = [2, 5, 10]

const plot = places.map((p) => {
  const r = rOf(p.km)
  const a = ((p.angle - 90) * Math.PI) / 180
  return { ...p, r, x: C + r * Math.cos(a), y: C + r * Math.sin(a) }
})

export default function Location() {
  const root = useRef()
  const [filter, setFilter] = useState('All')
  const [hover, setHover] = useState(null)

  useGSAP(
    () => {
      gsap.from('.lc-head > *', {
        y: 50, opacity: 0, stagger: 0.12, duration: 1, ease: 'power3.out',
        scrollTrigger: { trigger: '.lc-head', start: 'top 80%' },
      })

      const tl = gsap.timeline({ scrollTrigger: { trigger: '.lc-radar', start: 'top 75%', once: true } })
      tl.from('.lc-ring', { opacity: 0, scale: 0.6, transformOrigin: '50% 50%', stagger: 0.15, duration: 0.9, ease: 'power3.out' })
        .fromTo('.lc-line', { strokeDashoffset: (i, el) => el.getTotalLength() }, { strokeDashoffset: 0, stagger: 0.1, duration: 0.9, ease: 'power2.out' }, 0.4)
        .from('.lc-dot', { attr: { r: 0 }, stagger: 0.1, duration: 0.5, ease: 'back.out(2)' }, 0.8)

      gsap.from('.lc-row', {
        x: 50, opacity: 0, stagger: 0.07, duration: 0.7, ease: 'power3.out',
        scrollTrigger: { trigger: '.lc-list', start: 'top 85%' },
      })
      gsap.from('.lc-map', {
        y: 70, opacity: 0, duration: 1, ease: 'power3.out',
        scrollTrigger: { trigger: '.lc-map', start: 'top 88%' },
      })
      gsap.to('.lc-bgword', {
        xPercent: -30, ease: 'none',
        scrollTrigger: { trigger: root.current, start: 'top bottom', end: 'bottom top', scrub: true },
      })

      // project pin pulse
      gsap.fromTo('.lc-pulse', { attr: { r: 14 }, opacity: 0.7 }, { attr: { r: 50 }, opacity: 0, duration: 2, repeat: -1, ease: 'power1.out' })
    },
    { scope: root }
  )

  const visible = (p) => filter === 'All' || p.cat === filter
  const list = plot.filter(visible).sort((a, b) => a.km - b.km)
  const hovered = plot.find((p) => p.id === hover)
  const mapSrc = `https://www.google.com/maps?q=${encodeURIComponent(project.mapQuery)}&output=embed`
  const dirHref = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(project.mapQuery)}`

  return (
    <section id="location" ref={root} className="relative overflow-hidden bg-deep py-28 text-white md:py-36">
      <div className="pointer-events-none absolute left-0 top-10 select-none whitespace-nowrap">
        <span className="lc-bgword block font-display text-[18rem] leading-none text-white/3">
          LOCATION · LOCATION · LOCATION
        </span>
      </div>
      <div className="pointer-events-none absolute -right-40 top-1/3 h-96 w-96 rounded-full bg-leaf/20 blur-3xl" />

      <div className="relative mx-auto max-w-7xl px-6">
        <div className="lc-head mb-14 max-w-3xl">
          <p className="mb-4 text-xs uppercase tracking-[0.4em] text-gold">Location</p>
          <h2 className="font-display text-5xl leading-[1.05] md:text-7xl">
            Everything you need, <span className="text-gold">within reach.</span>
          </h2>
          <p className="mt-5 flex items-start gap-2 text-white/70">
            <MapPin size={18} className="mt-1 shrink-0 text-gold" />
            {project.address}
          </p>
        </div>

        <div className="grid items-center gap-10 lg:grid-cols-[1.1fr_1fr] lg:gap-14">
          {/* ---------- radar ---------- */}
          <div className="lc-radar mx-auto w-full max-w-150">
            <svg viewBox={`0 0 ${SIZE} ${SIZE}`} className="w-full overflow-visible">
              {RINGS.map((km) => (
                <g key={km} className="lc-ring">
                  <circle cx={C} cy={C} r={rOf(km)} fill="none" stroke="rgba(255,255,255,0.14)" strokeDasharray="4 6" />
                  <text x={C + rOf(km) * 0.707 + 6} y={C - rOf(km) * 0.707} fontSize="11" fill="rgba(255,255,255,0.4)">
                    {km} km
                  </text>
                </g>
              ))}

              {plot.map((p) => {
                const on = visible(p)
                const hot = hover === p.id
                return (
                  <g key={p.id} style={{ opacity: on ? 1 : 0.1, transition: 'opacity .4s' }}>
                    <line
                      className="lc-line"
                      x1={C} y1={C} x2={p.x} y2={p.y}
                      stroke="#d4a437"
                      strokeWidth={hot ? 2.5 : 1}
                      strokeOpacity={hot ? 1 : 0.4}
                      style={{ transition: 'stroke-width .3s, stroke-opacity .3s' }}
                    />
                    <circle
                      className="lc-dot"
                      cx={p.x} cy={p.y} r={hot ? 11 : 7}
                      fill={hot ? '#d4a437' : '#0e3b4a'}
                      stroke="#d4a437" strokeWidth="2.5"
                      style={{ cursor: 'pointer', transition: 'fill .3s' }}
                      onMouseEnter={() => on && setHover(p.id)}
                      onMouseLeave={() => setHover(null)}
                    />
                  </g>
                )
              })}

              {/* project pin */}
              <circle className="lc-pulse" cx={C} cy={C} r="14" fill="#d4a437" />
              <circle cx={C} cy={C} r="16" fill="#d4a437" />
              <circle cx={C} cy={C} r="6" fill="#0e3b4a" />
              <text x={C} y={C + 38} textAnchor="middle" fontSize="13" fontWeight="600" fill="#fff">
                {project.name}
              </text>

              {hovered && (
                <g pointerEvents="none">
                  <text
                    x={hovered.x} y={hovered.y - 20} textAnchor="middle" fontSize="14" fontWeight="600" fill="#fff"
                    stroke="#0e3b4a" strokeWidth="5" paintOrder="stroke"
                  >
                    {hovered.name} · {hovered.km} km
                  </text>
                </g>
              )}
            </svg>
            <p className="mt-2 text-center text-[11px] text-white/40">Schematic map, not to scale.</p>
          </div>

          {/* ---------- list ---------- */}
          <div>
            <div className="mb-6 flex flex-wrap gap-2">
              {filters.map((f) => (
                <button
                  key={f}
                  onClick={() => setFilter(f)}
                  className={`rounded-full border px-4 py-1.5 text-xs uppercase tracking-widest transition-all ${
                    filter === f
                      ? 'border-gold bg-gold text-deep'
                      : 'border-white/20 text-white/70 hover:border-white/50 hover:text-white'
                  }`}
                >
                  {f}
                </button>
              ))}
            </div>

            <ul className="lc-list divide-y divide-white/10 border-y border-white/10">
              {list.map((p) => {
                const Icon = cats[p.cat].icon
                return (
                  <li
                    key={p.id}
                    className="lc-row group flex items-center gap-4 py-4 transition-colors hover:bg-white/4"
                    onMouseEnter={() => setHover(p.id)}
                    onMouseLeave={() => setHover(null)}
                  >
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gold/15 text-gold transition-all duration-500 group-hover:rotate-6 group-hover:bg-gold group-hover:text-deep">
                      <Icon size={20} />
                    </span>
                    <div className="flex-1">
                      <p className="font-display text-xl">{p.name}</p>
                      <p className="flex items-center gap-1.5 text-xs text-white/50">
                        <Clock size={12} /> ~{p.mins} min drive
                      </p>
                    </div>
                    <span className="font-display text-3xl text-gold">
                      {p.km}
                      <span className="ml-1 text-sm text-white/50">km</span>
                    </span>
                  </li>
                )
              })}
            </ul>
          </div>
        </div>

        {/* ---------- real map ---------- */}
        <div className="lc-map group relative mt-20 overflow-hidden rounded-4xl border border-white/10">
          <iframe
            title="Project location map"
            src={mapSrc}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            className="h-95 w-full border-0 grayscale transition duration-700 group-hover:grayscale-0 md:h-115"
          />
          <a
            href={dirHref}
            target="_blank"
            rel="noreferrer"
            className="absolute bottom-5 right-5 inline-flex items-center gap-2 rounded-full bg-gold px-6 py-3 text-sm font-semibold text-deep shadow-xl transition hover:scale-105"
          >
            <Navigation size={16} /> Get Directions
          </a>
        </div>

        <p className="mt-6 text-xs text-white/40">
          Distances and travel times are approximate and may vary with traffic.
        </p>
      </div>
    </section>
  )
}