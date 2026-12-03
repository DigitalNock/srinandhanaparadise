import { useRef, useState } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'

const ICON_SRC = `${import.meta.env.BASE_URL}logo-icon.png` // public/logo-icon.png
const word = 'PARADISE'.split('')

export default function Preloader({ onDone }) {
  const root = useRef()
  const countRef = useRef()
  const [iconFailed, setIconFailed] = useState(false)

  useGSAP(
    () => {
      document.body.style.overflow = 'hidden'
      const counter = { v: 0 }

      const tl = gsap.timeline({
        onComplete: () => {
          document.body.style.overflow = ''
          gsap.set(root.current, { display: 'none' })
          onDone?.()
        },
      })

      // icon: neeche se upar reveal hota hai, phir halka glow pulse
      tl.fromTo(
        '.pre-icon',
        { clipPath: 'inset(100% 0% 0% 0%)' },
        { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.5, ease: 'power3.inOut' },
        0.1
      )
        .from('.pre-icon-img', { scale: 1.25, yPercent: 8, duration: 1.6, ease: 'power3.out' }, 0.1)
        .fromTo('.pre-glow', { opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1, duration: 1.4, ease: 'power2.out' }, 0.3)
        .to('.pre-icon-wrap', { scale: 1.06, duration: 0.5, yoyo: true, repeat: 1, ease: 'sine.inOut' }, 1.9)
        // counter + bar
        .to(
          counter,
          {
            v: 100,
            duration: 2.4,
            ease: 'power1.inOut',
            onUpdate: () => {
              if (countRef.current)
                countRef.current.textContent = String(Math.round(counter.v)).padStart(3, '0')
            },
          },
          0
        )
        .to('.bar', { scaleX: 1, duration: 2.4, ease: 'power1.inOut' }, 0)
        // text
        .from('.pre-letter', { yPercent: 120, opacity: 0, stagger: 0.06, duration: 0.8, ease: 'power4.out' }, 0.6)
        .from('.pre-brand', { opacity: 0, letterSpacing: '0.8em', duration: 1, ease: 'power2.out' }, 0.5)
        .from('.pre-sub', { opacity: 0, y: 15, duration: 0.8 }, 1.4)
        // content out
        .to('.pre-content', { yPercent: -25, opacity: 0, duration: 0.6, ease: 'power3.in' }, 2.8)
        // split curtain
        .to('.panel-top', { yPercent: -100, duration: 1, ease: 'power4.inOut' }, 3.1)
        .to('.panel-bottom', { yPercent: 100, duration: 1, ease: 'power4.inOut' }, 3.1)
    },
    { scope: root }
  )

  return (
    <div ref={root} className="fixed inset-0 z-100 overflow-hidden">
      {/* Curtain panels */}
      <div className="panel-top absolute inset-x-0 top-0 h-1/2 bg-deep" />
      <div className="panel-bottom absolute inset-x-0 bottom-0 h-1/2 bg-deep" />

      {/* Content */}
      <div className="pre-content relative z-10 flex h-full flex-col items-center justify-center text-white">
        {/* Logo icon */}
        <div className="pre-icon-wrap relative mb-6">
          <div className="pre-glow pointer-events-none absolute left-1/2 top-1/2 h-48 w-48 -translate-x-1/2 -translate-y-1/2 rounded-full bg-leaf/30 blur-3xl md:h-64 md:w-64" />
          {iconFailed ? (
            <div className="pre-icon relative flex h-28 w-24 items-center justify-center font-display text-7xl text-gold md:h-40 md:w-32">
              P
            </div>
          ) : (
            <div className="pre-icon relative">
              <img
                src={ICON_SRC}
                alt="Sri Nandana Paradise"
                draggable={false}
                onError={() => setIconFailed(true)}
                className="pre-icon-img block h-28 w-auto select-none md:h-40"
              />
            </div>
          )}
        </div>

        <p className="pre-brand text-xs uppercase tracking-[0.5em] text-gold md:text-sm">Sri Nandana</p>

        <h1 className="mt-2 flex font-display text-5xl tracking-[0.15em] md:text-8xl">
          {word.map((ch, i) => (
            <span key={i} className="inline-block overflow-hidden">
              <span className="pre-letter inline-block">{ch}</span>
            </span>
          ))}
        </h1>

        <p className="pre-sub mt-4 text-sm tracking-widest text-white/70">Designed For Modern Family Living</p>

        {/* Counter + bar */}
        <div className="absolute bottom-10 left-1/2 w-64 -translate-x-1/2 md:w-80">
          <div className="mb-2 flex items-end justify-between">
            <span className="text-[10px] uppercase tracking-[0.3em] text-white/50">Loading</span>
            <span ref={countRef} className="font-display text-3xl leading-none text-gold">
              000
            </span>
          </div>
          <div className="h-0.5 w-full bg-white/15">
            <div className="bar h-full origin-left scale-x-0 bg-linear-to-r from-leaf to-gold" />
          </div>
        </div>
      </div>
    </div>
  )
}
