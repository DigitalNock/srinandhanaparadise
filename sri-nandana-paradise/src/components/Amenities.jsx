import { useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import * as Tooltip from '@radix-ui/react-tooltip'
import { ArrowRight, MoveRight } from 'lucide-react'
import { amenities } from '../data/amenities'

gsap.registerPlugin(ScrollTrigger, useGSAP)

// avoids jumpy re-measuring on mobile when the browser address bar shows/hides
ScrollTrigger.config({ ignoreMobileResize: true })

const pad = (n) => String(n).padStart(2, '0')

export default function Amenities() {
  const root = useRef()
  const bar = useRef()
  const stRef = useRef(null)
  const activeRef = useRef(0)
  const [active, setActive] = useState(0)

  useGSAP(
    () => {
      const track = root.current.querySelector('.track')
      const cards = gsap.utils.toArray('.am-card')
      const dist = () => track.scrollWidth - window.innerWidth

      // card centres are measured once per refresh, not on every scroll frame
      let centers = []
      const measure = () => {
        centers = cards.map((c) => c.offsetLeft + c.offsetWidth / 2)
      }

      // smoothing amount for everything tied to the scrollbar (higher = silkier)
      const SMOOTH = 1.2

      const tween = gsap.to(track, {
        x: () => -dist(),
        ease: 'none',
        force3D: true,
        scrollTrigger: {
          trigger: '.am-pin',
          start: 'top top',
          end: () => '+=' + dist(),
          pin: true,
          scrub: SMOOTH,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onRefresh: measure,
          onUpdate: (self) => {
            if (bar.current) bar.current.style.transform = `scaleX(${self.progress})`

            const center = self.progress * dist() + window.innerWidth / 2
            let best = 0
            let min = Infinity
            for (let i = 0; i < centers.length; i++) {
              const d = Math.abs(centers[i] - center)
              if (d < min) {
                min = d
                best = i
              }
            }
            // only re-render React when the active card actually changes
            if (best !== activeRef.current) {
              activeRef.current = best
              setActive(best)
            }
          },
        },
      })
      stRef.current = tween.scrollTrigger

      // moving background word
      gsap.to('.am-bgword', {
        xPercent: -35,
        ease: 'none',
        force3D: true,
        scrollTrigger: { trigger: '.am-pin', start: 'top top', end: () => '+=' + dist(), scrub: SMOOTH },
      })

      // per card: image parallax + body reveal (follows the horizontal tween)
      cards.forEach((card) => {
        gsap.fromTo(
          card.querySelector('.am-img'),
          { xPercent: 0 },
          {
            xPercent: -23,
            ease: 'none',
            force3D: true,
            scrollTrigger: {
              trigger: card,
              containerAnimation: tween,
              start: 'left right',
              end: 'right left',
              scrub: true,
            },
          }
        )
        gsap.from(card.querySelector('.am-body'), {
          y: 50,
          opacity: 0,
          duration: 0.8,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: card,
            containerAnimation: tween,
            start: 'left 80%',
            toggleActions: 'play none none reverse',
          },
        })
        gsap.from(card.querySelector('.am-num'), {
          scale: 0.6,
          opacity: 0,
          duration: 0.9,
          ease: 'back.out(1.6)',
          scrollTrigger: {
            trigger: card,
            containerAnimation: tween,
            start: 'left 85%',
            toggleActions: 'play none none reverse',
          },
        })
      })

      // intro
      gsap.from('.am-intro > *', {
        y: 50,
        opacity: 0,
        stagger: 0.12,
        duration: 1,
        ease: 'power3.out',
        scrollTrigger: { trigger: '.am-pin', start: 'top 70%' },
      })
    },
    { scope: root }
  )

  const jumpTo = (i) => {
    const st = stRef.current
    const track = root.current.querySelector('.track')
    const card = root.current.querySelectorAll('.am-card')[i]
    if (!st || !card) return
    const dist = track.scrollWidth - window.innerWidth
    const target = Math.min(dist, Math.max(0, card.offsetLeft + card.offsetWidth / 2 - window.innerWidth / 2))
    const y = st.start + (target / dist) * (st.end - st.start)

    // use Lenis if the site exposes it, otherwise native smooth scroll
    if (window.lenis?.scrollTo) window.lenis.scrollTo(y, { duration: 1.4 })
    else window.scrollTo({ top: y, behavior: 'smooth' })
  }

  return (
    <section id="amenities" ref={root} className="bg-cream text-deep">
      <div className="am-pin relative h-screen overflow-hidden">
        {/* background word */}
        <div className="pointer-events-none absolute left-0 top-1/2 -translate-y-1/2 select-none whitespace-nowrap">
          <span className="am-bgword block font-display text-[22rem] leading-none text-deep/4.5 will-change-transform">
            AMENITIES · AMENITIES · AMENITIES
          </span>
        </div>

        {/* track */}
        <div className="track relative flex h-full w-max items-center gap-6 pl-6 pr-[10vw] pt-16 will-change-transform md:gap-10 md:pl-[max(1.5rem,calc((100vw-80rem)/2+1.5rem))]">
          {/* Intro panel */}
          <div className="am-intro w-[85vw] shrink-0 md:w-130">
            <p className="mb-4 text-xs uppercase tracking-[0.4em] text-leaf">Amenities</p>
            <h2 className="font-display text-5xl leading-[1.02] md:text-7xl">
              A resort <span className="text-leaf">at your</span> doorstep.
            </h2>
            <p className="mt-6 max-w-md text-deep/70">
              Pool, gardens, play areas and quiet corners, all planned within {amenities.length} thoughtfully
              designed spaces on the ground level.
            </p>
            <div className="mt-8 flex items-center gap-3 text-xs uppercase tracking-[0.3em] text-deep/60">
              Scroll to explore
              <MoveRight className="animate-pulse" size={18} />
            </div>
          </div>

          {/* Cards */}
          {amenities.map((a, i) => {
            const Icon = a.icon
            return (
              <article
                key={a.title}
                className="am-card group relative h-[62vh] w-[78vw] shrink-0 overflow-hidden rounded-4xl shadow-2xl shadow-deep/20 md:w-100"
                style={{ background: `linear-gradient(145deg, ${a.colors[0]}, ${a.colors[1]})` }}
              >
                {/* image: the wrapper does the hover zoom, the img does the scroll parallax.
                    (They used to share one element, so the CSS transition fought GSAP and made scrolling jerky.) */}
                <div className="absolute inset-0 transition-transform duration-700 group-hover:scale-105">
                  <img
                    src={a.img}
                    alt={a.title}
                    loading="lazy"
                    draggable={false}
                    className="am-img absolute inset-y-0 left-0 h-full w-[130%] max-w-none object-cover will-change-transform"
                    onError={(e) => (e.currentTarget.style.display = 'none')}
                  />
                </div>
                <div className="absolute inset-0 bg-linear-to-t from-black/75 via-black/15 to-black/10" />

                {/* big outline number */}
                <span
                  className="am-num absolute left-6 top-4 font-display text-8xl leading-none text-transparent md:text-9xl"
                  style={{ WebkitTextStroke: '1.5px rgba(255,255,255,0.75)' }}
                >
                  {pad(i + 1)}
                </span>

                <span className="absolute right-5 top-6 rounded-full border border-white/40 bg-white/10 px-3 py-1 text-[10px] uppercase tracking-widest text-white backdrop-blur">
                  {a.tag}
                </span>

                {/* body */}
                <div className="am-body absolute inset-x-0 bottom-0 p-6 text-white">
                  <span className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-white/15 backdrop-blur transition-all duration-500 group-hover:rotate-12 group-hover:bg-gold group-hover:text-deep">
                    <Icon size={26} />
                  </span>
                  <h3 className="font-display text-4xl leading-none">{a.title}</h3>
                  <p className="mt-3 text-sm text-white/80">{a.text}</p>
                </div>
              </article>
            )
          })}

          {/* Outro panel */}
          <div className="w-[85vw] shrink-0 md:w-120">
            <p className="mb-4 text-xs uppercase tracking-[0.4em] text-leaf">And so much more</p>
            <h3 className="font-display text-5xl leading-[1.05] md:text-6xl">
              Move closer to your <span className="text-leaf">dream.</span>
            </h3>
            <button
              onClick={() => document.getElementById('floor-plans')?.scrollIntoView({ behavior: 'smooth' })}
              className="group mt-8 inline-flex items-center gap-2 rounded-full bg-deep px-7 py-3.5 font-semibold text-white transition hover:scale-105"
            >
              See Floor Plans
              <ArrowRight size={18} className="transition group-hover:translate-x-1" />
            </button>
          </div>
        </div>

        {/* bottom controls */}
        <div className="absolute inset-x-0 bottom-6 z-10 mx-auto flex max-w-7xl items-center gap-6 px-6">
          <span className="font-display text-2xl tabular-nums">
            {pad(active + 1)}
            <span className="text-deep/40"> / {pad(amenities.length)}</span>
          </span>

          <div className="relative h-0.75 flex-1 overflow-hidden rounded-full bg-deep/15">
            <div ref={bar} className="h-full origin-left scale-x-0 bg-linear-to-r from-leaf to-gold will-change-transform" />
          </div>

          <Tooltip.Provider delayDuration={80}>
            <div className="hidden items-center gap-1.5 md:flex">
              {amenities.map((a, i) => (
                <Tooltip.Root key={a.title}>
                  <Tooltip.Trigger asChild>
                    <button
                      onClick={() => jumpTo(i)}
                      aria-label={`Go to ${a.title}`}
                      className={`h-2.5 rounded-full transition-all duration-300 ${
                        i === active ? 'w-7 bg-leaf' : 'w-2.5 bg-deep/25 hover:bg-deep/60'
                      }`}
                    />
                  </Tooltip.Trigger>
                  <Tooltip.Portal>
                    <Tooltip.Content
                      side="top"
                      sideOffset={8}
                      className="z-70 rounded-lg bg-deep px-3 py-1.5 text-xs text-white shadow-lg"
                    >
                      {a.title}
                      <Tooltip.Arrow className="fill-deep" />
                    </Tooltip.Content>
                  </Tooltip.Portal>
                </Tooltip.Root>
              ))}
            </div>
          </Tooltip.Provider>
        </div>
      </div>
    </section>
  )
}
