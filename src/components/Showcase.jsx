import { useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'

gsap.registerPlugin(ScrollTrigger, useGSAP)

/* ============================================================
   SHOWCASE CONTENT  -  images aur text yahin se edit karein
   Images public/ folder mein rakhein: public/top-view.png, public/elevation.jpg
   ============================================================ */
const SHOWCASE = {
  topView: {
    src: `${import.meta.env.BASE_URL}top-view.png`,
    alt: 'Aerial night view of Sri Nandana Paradise',
    eyebrow: 'Aerial view',
    title: 'Greenery all around, light all through the evening',
    text: 'Landscaped edges, covered parking and a well-planned entrance, set among trees.',
  },
}
/* ============================================================ */

export default function Showcase() {
  const root = useRef()

  useGSAP(
    () => {
      // parallax: har image apne frame ke andar dheere upar-neeche chalti hai
      gsap.utils.toArray('.px-img').forEach((img) => {
        gsap.fromTo(
          img,
          { yPercent: -10 },
          {
            yPercent: 10,
            ease: 'none',
            scrollTrigger: { trigger: img.parentElement, start: 'top bottom', end: 'bottom top', scrub: true },
          }
        )
      })


      // elevation card: clip reveal
      gsap.fromTo(
        '.px-card',
        { clipPath: 'inset(100% 0% 0% 0%)' },
        {
          clipPath: 'inset(0% 0% 0% 0%)',
          duration: 1.4,
          ease: 'power4.inOut',
          scrollTrigger: { trigger: '.px-card', start: 'top 80%' },
        }
      )
    },
    { scope: root }
  )

  const { topView, elevation } = SHOWCASE

  return (
    <div ref={root}>
      {/* ---------- 1. Full-width aerial parallax ---------- */}
      <section className="relative h-[85vh] min-h-[520px] overflow-hidden bg-deep">
        <img
          src={topView.src}
          alt={topView.alt}
          draggable={false}
          className="px-img absolute inset-x-0 -top-[15%] h-[130%] w-full select-none object-cover"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />

        <div className="absolute inset-0 mx-auto flex max-w-7xl items-end px-6 pb-16 md:pb-24">
          <div className="px-text max-w-2xl text-white">
            <p className="mb-4 text-xs uppercase tracking-[0.4em] text-gold">{topView.eyebrow}</p>
            <h2 className="font-display text-4xl leading-[1.1] md:text-6xl">{topView.title}</h2>
            <p className="mt-5 max-w-md text-white/75">{topView.text}</p>
          </div>
        </div>
      </section>

    </div>
  )
}
