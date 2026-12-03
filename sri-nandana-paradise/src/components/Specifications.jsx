import { useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import { specs as SPECS } from '../data/specs'

gsap.registerPlugin(ScrollTrigger, useGSAP)

export default function Specifications() {
  const root = useRef()
  const [active, setActive] = useState(0)

  useGSAP(
    () => {
      const mm = gsap.matchMedia()

      // Desktop: pin the section and slide the row of cards sideways as you scroll.
      // Mobile / reduced motion: the cards simply stack vertically (no pinning).
      mm.add('(min-width: 1024px) and (prefers-reduced-motion: no-preference)', () => {
        const track = root.current.querySelector('.sp-track')
        const distance = () => Math.max(0, track.scrollWidth - window.innerWidth)

        gsap.to(track, {
          x: () => -distance(),
          ease: 'none',
          scrollTrigger: {
            trigger: '.sp-pin',
            start: 'top top',
            end: () => `+=${distance()}`,
            pin: true,
            scrub: 0.6,
            anticipatePin: 1,
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              gsap.set('.sp-bar', { scaleX: self.progress })
              setActive(Math.round(self.progress * (SPECS.length - 1)))
            },
          },
        })
      })

      return () => mm.revert()
    },
    { scope: root }
  )

  return (
    <section id="specifications" ref={root} className="relative bg-deep text-white">
      <div className="sp-pin relative overflow-hidden py-20 lg:flex lg:h-screen lg:items-center lg:py-0">
        <div className="sp-track flex flex-col gap-5 px-6 lg:w-max lg:flex-row lg:items-center lg:gap-8 lg:px-[8vw]">
          {/* intro panel */}
          <div className="shrink-0 lg:w-120 lg:pr-12">
            <h2 className="font-display text-5xl leading-[1.05] md:text-7xl">
              Built with care, down to the detail.
            </h2>
            <p className="mt-6 max-w-md text-lg text-white/65">
              Everything that goes into a Sri Nandana Paradise home, from the frame to the lift.
            </p>
            <p className="mt-10 hidden text-sm text-gold lg:block">Keep scrolling to move across</p>
          </div>

          {/* spec cards */}
          {SPECS.map((s, i) => {
            const Icon = s.icon
            return (
              <article
                key={s.id}
                className="shrink-0 rounded-3xl bg-cream p-8 text-deep lg:flex lg:h-104 lg:w-96 lg:flex-col lg:even:translate-y-10 lg:odd:-translate-y-6"
              >
                <span className="flex h-16 w-16 items-center justify-center rounded-full bg-gold text-deep">
                  <Icon size={28} />
                </span>

                <h3 className="mt-6 font-display text-3xl leading-tight md:text-4xl">{s.title}</h3>

                <ul className="mt-5 space-y-3 border-t border-deep/15 pt-5">
                  {s.points.map((p) => (
                    <li key={p} className="flex items-start gap-3 leading-relaxed text-deep/80">
                      <span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-leaf" />
                      {p}
                    </li>
                  ))}
                </ul>
              </article>
            )
          })}

        </div>

        {/* progress (desktop only) */}
        <div className="absolute inset-x-[8vw] bottom-10 hidden items-center gap-4 lg:flex">
          <div className="h-px flex-1 bg-white/20">
            <div className="sp-bar h-full origin-left scale-x-0 bg-gold" />
          </div>
          <span className="w-14 text-right text-sm tabular-nums text-white/60">
            {active + 1} / {SPECS.length}
          </span>
        </div>
      </div>
    </section>
  )
}
