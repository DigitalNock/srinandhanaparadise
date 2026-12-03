import { useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import { Check } from 'lucide-react'

gsap.registerPlugin(ScrollTrigger, useGSAP)

const headline = 'A thoughtfully designed community surrounded by greenery'.split(' ')

const features = [
  'Well-planned balconies and expansive windows',
  'Elegant façades with landscaped edges',
  'Spacious covered car parking',
  'Homes with no common wall',
  '100% Vastu-compliant layouts',
  'E-Khatha, BMRDA approved, CC & OC project',
]

export default function About() {
  const root = useRef()
  const video = useRef()

  // video par click karne se awaaz on/off
  const toggleSound = () => {
    const v = video.current
    if (!v) return
    v.muted = !v.muted
    if (v.paused) v.play().catch(() => {})
  }

  useGSAP(
    () => {
      // headline: word by word
      gsap.fromTo(
        '.word',
        { opacity: 0.12, y: 12 },
        {
          opacity: 1,
          y: 0,
          stagger: 0.12,
          ease: 'none',
          scrollTrigger: { trigger: '.about-head', start: 'top 80%', end: 'bottom 50%', scrub: true },
        }
      )

      // video card: clip reveal
      gsap.fromTo(
        '.img-main',
        { clipPath: 'inset(100% 0% 0% 0%)' },
        {
          clipPath: 'inset(0% 0% 0% 0%)',
          duration: 1.4,
          ease: 'power4.inOut',
          scrollTrigger: { trigger: '.img-main', start: 'top 80%' },
        }
      )

      // parallax inside the video
      gsap.fromTo(
        '.about-video',
        { yPercent: -8, scale: 1.18 },
        {
          yPercent: 8,
          ease: 'none',
          scrollTrigger: { trigger: '.img-main', start: 'top bottom', end: 'bottom top', scrub: true },
        }
      )

      // video sirf screen par ho tab chale (battery + data bachane ke liye).
      // Pehle awaaz ke saath chalane ki koshish karte hain. Browser roke to muted chalti hai
      // aur visitor ke pehle click / key press / touch par awaaz on ho jati hai.
      const unlock = (e) => {
        // video par click ho to toggleSound khud sambhal leta hai
        if (video.current && !video.current.contains(e.target)) video.current.muted = false
      }
      const events = ['pointerdown', 'keydown', 'touchend']
      let armed = false
      const arm = () => {
        if (armed) return
        armed = true
        events.forEach((e) => window.addEventListener(e, unlock, { once: true }))
      }

      ScrollTrigger.create({
        trigger: '.img-main',
        start: 'top bottom',
        end: 'bottom top',
        onToggle: (self) => {
          const v = video.current
          if (!v) return
          if (!self.isActive) return v.pause()
          v.muted = false
          v.play().catch(() => {
            v.muted = true
            v.play().catch(() => {})
            arm()
          })
        },
      })

      const cleanup = () => events.forEach((e) => window.removeEventListener(e, unlock))

      // badge pop
      gsap.from('.about-badge', {
        scale: 0,
        rotate: -90,
        duration: 1,
        ease: 'back.out(1.7)',
        scrollTrigger: { trigger: '.img-main', start: 'top 60%' },
      })

      // para + features
      gsap.from('.about-para', {
        y: 40,
        opacity: 0,
        duration: 1,
        ease: 'power3.out',
        scrollTrigger: { trigger: '.about-para', start: 'top 85%' },
      })
      gsap.from('.feat', {
        x: 40,
        opacity: 0,
        stagger: 0.1,
        duration: 0.8,
        ease: 'power3.out',
        scrollTrigger: { trigger: '.feat-list', start: 'top 85%' },
      })

      // big background word
      gsap.to('.bg-word', {
        xPercent: -25,
        ease: 'none',
        scrollTrigger: { trigger: root.current, start: 'top bottom', end: 'bottom top', scrub: true },
      })

      return cleanup
    },
    { scope: root }
  )

  return (
    <section id="about" ref={root} className="relative overflow-hidden bg-cream py-28 md:py-40">
      {/* huge moving background word */}
      <div className="pointer-events-none absolute left-0 top-10 select-none whitespace-nowrap">
        <span className="bg-word block font-display text-[16rem] leading-none text-deep/[0.04] md:text-[24rem]">
          PARADISE · PARADISE · PARADISE
        </span>
      </div>

      <div className="relative mx-auto grid max-w-7xl items-center gap-16 px-6 lg:grid-cols-2">
        {/* ---------- Video ---------- */}
        <div className="relative">
          <div className="img-main relative aspect-[4/5] overflow-hidden rounded-[2rem] bg-gradient-to-br from-deep to-leaf shadow-2xl shadow-deep/20">
<video
  ref={video}
  className="about-video absolute inset-0 h-full w-full cursor-pointer object-cover"
  style={{ objectPosition: '50% 45%' }}
  src={`${import.meta.env.BASE_URL}about.mp4`}
  autoPlay
  muted
  loop
  playsInline
  preload="metadata"
  aria-label="Sri Nandana Paradise walkthrough"
  onClick={toggleSound}
  onError={(e) => (e.currentTarget.style.display = 'none')}
/>
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-transparent" />
            <span className="absolute bottom-4 left-4 rounded-full bg-black/40 px-3 py-1 text-[10px] uppercase tracking-widest text-white/80 backdrop-blur">
              Sri Nandana Paradise
            </span>
          </div>

          {/* badge */}
          <div className="about-badge absolute -left-6 top-10 hidden h-28 w-28 items-center justify-center rounded-full bg-gold text-center text-deep shadow-xl md:flex">
            <span className="font-display text-sm leading-tight">
              RERA
              <br />
              Approved
              <br />
              <span className="text-xs">★★★</span>
            </span>
          </div>
        </div>

        {/* ---------- Text ---------- */}
        <div>
          <p className="mb-5 text-xs uppercase tracking-[0.4em] text-leaf">About Us</p>

          <h2 className="about-head font-display text-4xl leading-[1.1] text-deep md:text-6xl">
            {headline.map((w, i) => (
              <span key={i} className="word mr-3 inline-block">
                {w}
              </span>
            ))}
          </h2>

          <p className="about-para mt-8 max-w-xl text-lg leading-relaxed text-deep/70">
            Sri Nandana Paradise is a welcoming residential community where contemporary architecture meets
            open green surroundings. With elegant apartment façades, landscaped edges and a well-planned
            entrance, it brings comfort, privacy and pride from the moment you arrive.
          </p>

          <ul className="feat-list mt-10 grid gap-4 sm:grid-cols-2">
            {features.map((f) => (
              <li key={f} className="feat flex items-start gap-3 text-deep/80">
                <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-leaf text-white">
                  <Check size={14} />
                </span>
                {f}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}
