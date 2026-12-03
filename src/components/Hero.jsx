import { useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import { ArrowRight } from 'lucide-react'
import HeroScene from './HeroScene'
import { project } from '../data/project'

gsap.registerPlugin(ScrollTrigger, useGSAP)

const goTo = (id) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })

export default function Hero() {
  const root = useRef()
  const progress = useRef(0)
  const counter = useRef()
  const [idx, setIdx] = useState(0)

  useGSAP(
    () => {
      gsap.set('.ch2, .ch3, .ch4', { autoAlpha: 0, y: 60 })

      // intro (after preloader)
      gsap.from('.intro', {
        yPercent: 110,
        opacity: 0,
        stagger: 0.12,
        duration: 1.1,
        ease: 'power4.out',
        delay: 3.4,
      })
      gsap.from('.fade-in', { opacity: 0, y: 20, stagger: 0.1, duration: 1, delay: 4, ease: 'power2.out' })

      const count = { v: 0 }
      const tl = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: {
          trigger: root.current,
          start: 'top top',
          end: 'bottom bottom',
          scrub: 0.8,
          onUpdate: (s) => {
            progress.current = s.progress
            const p = s.progress
            setIdx(p < 0.22 ? 0 : p < 0.47 ? 1 : p < 0.72 ? 2 : 3)
          },
        },
      })

      tl.to('.scroll-hint', { opacity: 0, duration: 0.2 }, 0.1)
        .to('.ch1', { autoAlpha: 0, y: -60, duration: 0.5 }, 0.7)
        .to('.ch2', { autoAlpha: 1, y: 0, duration: 0.5 }, 1.0)
        .to('.ch2', { autoAlpha: 0, y: -60, duration: 0.5 }, 1.7)
        .to('.ch3', { autoAlpha: 1, y: 0, duration: 0.5 }, 2.0)
        .to(
          count,
          {
            v: 56,
            duration: 0.7,
            onUpdate: () => {
              if (counter.current) counter.current.textContent = Math.round(count.v)
            },
          },
          2.0
        )
        .to('.ch3', { autoAlpha: 0, y: -60, duration: 0.5 }, 2.7)
        .to('.bg-dusk', { opacity: 1, duration: 1 }, 2.7)
        .to('.ch4', { autoAlpha: 1, y: 0, duration: 0.5 }, 3.0)
        .to({}, { duration: 0.5 }, 3.5) // padding so the timeline ends at 4
    },
    { scope: root }
  )

  const marquee = [...project.badges, ...project.badges]

  return (
    <section id="home" ref={root} className="relative h-[500vh] bg-deep">
      <div className="sticky top-0 h-screen overflow-hidden text-white">
        {/* backgrounds */}
        <div className="absolute inset-0 bg-gradient-to-b from-[#0b2f3b] via-deep to-[#164f55]" />
        <div className="bg-dusk absolute inset-0 bg-gradient-to-b from-[#1a1f45] via-[#6b3f55] to-[#e08a4a] opacity-0" />

        {/* 3D */}
        <HeroScene progress={progress} />

        {/* soft vignette so text stays readable */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-deep/80 via-deep/20 to-transparent" />

        {/* ---------- Chapters ---------- */}
        <div className="relative z-10 mx-auto h-full max-w-7xl px-6">
          {/* Chapter 1 */}
          <div className="ch1 absolute inset-x-6 top-1/2 max-w-2xl -translate-y-1/2">
            <p className="fade-in mb-4 text-xs uppercase tracking-[0.4em] text-gold">{project.by} presents</p>
            <h1 className="font-display text-6xl leading-[0.95] md:text-8xl">
              <span className="block overflow-hidden">
                <span className="intro block">Designed for</span>
              </span>
              <span className="block overflow-hidden">
                <span className="intro block text-gold">Modern</span>
              </span>
              <span className="block overflow-hidden">
                <span className="intro block">Family Living</span>
              </span>
            </h1>
            <p className="fade-in mt-6 max-w-md text-white/75">
              2 &amp; 3 BHK luxury apartments near Electronic City Phase-2, Bengaluru.
            </p>
          </div>

          {/* Chapter 2 */}
          <div className="ch2 absolute inset-x-6 top-1/2 max-w-2xl -translate-y-1/2">
            <p className="mb-3 text-xs uppercase tracking-[0.4em] text-gold">Homes</p>
            <h2 className="font-display text-6xl leading-none md:text-8xl">
              2 &amp; 3 <span className="text-gold">BHK</span>
            </h2>
            <p className="mt-4 max-w-md text-white/75">
              Well-planned balconies, expansive windows and a sense of openness in every room.
            </p>
            <div className="mt-8 grid max-w-lg grid-cols-3 gap-3">
              {[
                ['2 BHK', '1205 – 1240', 'sq.ft'],
                ['3 BHK', '1500 – 1650', 'sq.ft'],
                ['No', 'Common', 'Wall'],
              ].map(([a, b, c]) => (
                <div key={a} className="rounded-2xl border border-white/15 bg-white/5 p-4 backdrop-blur-md">
                  <p className="text-xs text-gold">{a}</p>
                  <p className="font-display text-xl md:text-2xl">{b}</p>
                  <p className="text-xs text-white/60">{c}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Chapter 3 */}
          <div className="ch3 absolute inset-x-6 top-1/2 max-w-2xl -translate-y-1/2">
            <p className="mb-3 text-xs uppercase tracking-[0.4em] text-gold">Surrounded by greenery</p>
            <div className="flex items-end gap-2">
              <span ref={counter} className="font-display text-[8rem] leading-none text-gold md:text-[11rem]">
                0
              </span>
              <span className="mb-4 font-display text-5xl md:mb-8 md:text-7xl">%</span>
            </div>
            <h2 className="font-display text-4xl md:text-6xl">Open Space</h2>
            <p className="mt-4 max-w-md text-white/75">
              Jogging track, zen garden, herbal garden, pool and play areas, with 100% Vastu-compliant homes.
            </p>
          </div>

          {/* Chapter 4 */}
          <div className="ch4 absolute inset-x-6 top-1/2 max-w-2xl -translate-y-1/2">
            <p className="mb-3 text-xs uppercase tracking-[0.4em] text-gold">Andapura · Electronic City Ph-2</p>
            <h2 className="font-display text-6xl leading-[0.95] md:text-8xl">
              Move closer
              <br />
              to your <span className="text-gold">dream.</span>
            </h2>
            <div className="mt-8 flex flex-wrap gap-4">
              <button
                onClick={() => goTo('enquiry')}
                className="group flex items-center gap-2 rounded-full bg-gold px-7 py-3.5 font-semibold text-deep transition hover:scale-105"
              >
                Book Site Visit
                <ArrowRight size={18} className="transition group-hover:translate-x-1" />
              </button>
              <button
                onClick={() => goTo('floor-plans')}
                className="rounded-full border border-white/40 px-7 py-3.5 transition hover:bg-white/10"
              >
                View Floor Plans
              </button>
            </div>
          </div>
        </div>

        {/* side chapter indicator */}
        <div className="absolute right-5 top-1/2 z-10 hidden -translate-y-1/2 flex-col items-center gap-3 md:flex">
          <span className="font-display text-xl text-gold">0{idx + 1}</span>
          {[0, 1, 2, 3].map((i) => (
            <span
              key={i}
              className={`w-[2px] rounded-full transition-all duration-500 ${
                i === idx ? 'h-10 bg-gold' : 'h-4 bg-white/30'
              }`}
            />
          ))}
          <span className="text-xs text-white/50">04</span>
        </div>

        {/* scroll hint */}
        <div className="scroll-hint absolute bottom-24 left-6 z-10 flex items-center gap-3 text-xs uppercase tracking-[0.3em] text-white/70 md:left-[max(1.5rem,calc((100vw-80rem)/2+1.5rem))]">
          <span className="relative h-10 w-0.5 overflow-hidden bg-white/20">
            <span className="absolute inset-x-0 top-0 h-4 animate-[scrollLine_1.6s_ease-in-out_infinite] bg-gold" />
          </span>
          Scroll
        </div>

        {/* marquee */}
        <div className="absolute inset-x-0 bottom-0 z-10 overflow-hidden border-t border-white/15 bg-deep/60 py-3 backdrop-blur-md">
          <div className="flex w-max animate-[marquee_28s_linear_infinite] gap-10 whitespace-nowrap text-sm uppercase tracking-[0.25em] text-white/80">
            {marquee.map((b, i) => (
              <span key={i} className="flex items-center gap-10">
                {b.label}
                <span className="text-gold">✦</span>
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}