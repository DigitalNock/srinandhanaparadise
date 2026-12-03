import { useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import {
  Home,
  Building2,
  Landmark,
  FileCheck2,
  SplitSquareHorizontal,
  BadgeCheck,
  Compass,
  Trees,
  FileText,
} from 'lucide-react'

gsap.registerPlugin(ScrollTrigger, useGSAP)

// All content below is taken from the Sri Nandana Paradise brochure.
const stats = [
  { to: 56, suffix: '%', label: 'Open Space', ring: true },
  { to: 100, suffix: '%', label: 'Vastu', ring: true },
  { to: 3, suffix: '', label: 'Standard Lifts' },
  { to: 25, suffix: '', label: 'Units per Floor' },
]

const badges = [
  { icon: Home, title: '3 BHK', text: '1500 to 1650 Sq.ft' },
  { icon: Building2, title: '2 BHK', text: '1205 to 1240 Sq.ft' },
  { icon: Landmark, title: 'BMRDA', text: 'Approved' },
  { icon: FileCheck2, title: 'CC & OC', text: 'Project' },
  { icon: SplitSquareHorizontal, title: 'No Common Wall' },
  { icon: BadgeCheck, title: 'RERA Approved', text: 'PRM/KA/RERA/1251/308/PR/301026/009059' },
  { icon: Compass, title: '100% Vastu' },
  { icon: Trees, title: '56% Open Space', text: 'Surrounded by greenery' },
  { icon: FileText, title: 'E-Khatha', text: 'Flats' },
]

const R = 52
const C = 2 * Math.PI * R

export default function Highlights() {
  const root = useRef()

  useGSAP(
    () => {
      // section heading
      gsap.from('.hl-head > *', {
        y: 50,
        opacity: 0,
        stagger: 0.12,
        duration: 1,
        ease: 'power3.out',
        scrollTrigger: { trigger: '.hl-head', start: 'top 80%' },
      })

      // counters + rings
      gsap.utils.toArray('.stat').forEach((card) => {
        const num = card.querySelector('.count')
        const ring = card.querySelector('.ring')
        const to = +num.dataset.to
        const obj = { v: 0 }

        gsap.from(card, {
          y: 60,
          opacity: 0,
          duration: 0.9,
          ease: 'power3.out',
          scrollTrigger: { trigger: card, start: 'top 90%', once: true },
        })

        gsap.to(obj, {
          v: to,
          duration: 2.2,
          ease: 'power2.out',
          scrollTrigger: { trigger: card, start: 'top 90%', once: true },
          onUpdate: () => (num.textContent = Math.round(obj.v)),
        })

        if (ring) {
          gsap.fromTo(
            ring,
            { strokeDashoffset: C },
            {
              strokeDashoffset: C * (1 - to / 100),
              duration: 2.2,
              ease: 'power2.out',
              scrollTrigger: { trigger: card, start: 'top 90%', once: true },
            }
          )
        }
      })

      // badges
      gsap.from('.badge-card', {
        y: 70,
        opacity: 0,
        scale: 0.92,
        stagger: { each: 0.08, from: 'start' },
        duration: 0.8,
        ease: 'back.out(1.4)',
        scrollTrigger: { trigger: '.badge-grid', start: 'top 85%' },
      })
    },
    { scope: root }
  )

  // 3D tilt
  const onMove = (e) => {
    const el = e.currentTarget
    const r = el.getBoundingClientRect()
    const x = (e.clientX - r.left) / r.width - 0.5
    const y = (e.clientY - r.top) / r.height - 0.5
    gsap.to(el, { rotateY: x * 14, rotateX: -y * 14, transformPerspective: 700, duration: 0.4, ease: 'power2.out' })
    el.style.setProperty('--mx', `${(x + 0.5) * 100}%`)
    el.style.setProperty('--my', `${(y + 0.5) * 100}%`)
  }
  const onLeave = (e) =>
    gsap.to(e.currentTarget, { rotateY: 0, rotateX: 0, duration: 0.8, ease: 'elastic.out(1, 0.5)' })

  return (
    <section id="highlights" ref={root} className="relative overflow-hidden bg-deep py-28 text-white md:py-36">
      {/* glow blobs */}
      <div className="pointer-events-none absolute -left-40 top-20 h-96 w-96 rounded-full bg-leaf/20 blur-3xl" />
      <div className="pointer-events-none absolute -right-40 bottom-20 h-96 w-96 rounded-full bg-gold/10 blur-3xl" />

      <div className="relative mx-auto max-w-7xl px-6">
        {/* heading */}
        <div className="hl-head mb-16 max-w-2xl">
          <p className="mb-4 text-xs uppercase tracking-[0.4em] text-gold">Project highlights</p>
          <h2 className="font-display text-5xl leading-[1.05] md:text-7xl">
            Designed for Modern <span className="text-gold">Family Living</span>
          </h2>
        </div>

        {/* counters */}
        <div className="grid grid-cols-2 gap-6 lg:grid-cols-4">
          {stats.map((s) => (
            <div
              key={s.label}
              className="stat flex flex-col items-center rounded-3xl border border-white/10 bg-white/4 p-6 text-center backdrop-blur"
            >
              <div className="relative flex h-32 w-32 items-center justify-center">
                <svg className="absolute inset-0 -rotate-90" viewBox="0 0 120 120">
                  <circle cx="60" cy="60" r={R} fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="4" />
                  {s.ring && (
                    <circle
                      className="ring"
                      cx="60"
                      cy="60"
                      r={R}
                      fill="none"
                      stroke="#d4a437"
                      strokeWidth="4"
                      strokeLinecap="round"
                      strokeDasharray={C}
                      strokeDashoffset={C}
                    />
                  )}
                </svg>
                <span className="font-display text-5xl text-gold">
                  <span className="count" data-to={s.to}>
                    0
                  </span>
                  {s.suffix}
                </span>
              </div>
              <p className="mt-4 text-sm uppercase tracking-widest text-white/70">{s.label}</p>
            </div>
          ))}
        </div>

        {/* badges */}
        <div className="badge-grid mt-20 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {badges.map(({ icon: Icon, title, text }) => (
            <div
              key={title}
              onMouseMove={onMove}
              onMouseLeave={onLeave}
              className="badge-card group relative overflow-hidden rounded-3xl border border-white/10 bg-linear-to-br from-white/8 to-white/2 p-7 transform-3d"
            >
              {/* spotlight follows the mouse */}
              <div
                className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                style={{
                  background:
                    'radial-gradient(260px circle at var(--mx,50%) var(--my,50%), rgba(212,164,55,0.22), transparent 70%)',
                }}
              />
              <div className="relative flex items-center gap-5">
                <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gold/15 text-gold transition-all duration-500 group-hover:rotate-6 group-hover:bg-gold group-hover:text-deep">
                  <Icon size={26} />
                </span>
                <div className="min-w-0">
                  <h3 className="font-display text-2xl">{title}</h3>
                  {text && <p className="wrap-break-word text-sm text-white/60">{text}</p>}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
