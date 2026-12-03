import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import * as Dialog from '@radix-ui/react-dialog'
import { Menu, X, Phone } from 'lucide-react'
import { project } from '../data/project'

const LOGO_SRC = `${import.meta.env.BASE_URL}logo.png` // public/logo.png
// Logo cream plate par (navbar dark teal hai, isliye dark green logo plate par saaf dikhta hai)
function Logo({ className = 'h-10' }) {
  const [failed, setFailed] = useState(false)
  if (failed) {
    return (
      <span className="font-display text-2xl leading-none text-white">
        Sri Nandana <span className="text-gold">Paradise</span>
      </span>
    )
  }
  return (
    <span className="inline-flex items-center rounded-2xl bg-cream px-3 py-1.5 shadow-lg shadow-black/20">
      <img
        src={LOGO_SRC}
        alt={project.name}
        draggable={false}
        onError={() => setFailed(true)}
        className={`block w-auto select-none transition-all duration-500 ${className}`}
      />
    </span>
  )
}

const links = [
  { id: 'home', label: 'Home' },
  { id: 'about', label: 'About' },
  { id: 'amenities', label: 'Amenities' },
  { id: 'floor-plans', label: 'Floor Plans' },
  { id: 'gallery', label: 'Gallery' },
  { id: 'specifications', label: 'Specs' },
  { id: 'location', label: 'Location' },
]

const goTo = (id) => {
  document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })
}

export default function Navbar() {
  const root = useRef()
  const bar = useRef()
  const progress = useRef()
  const cta = useRef()
  const [scrolled, setScrolled] = useState(false)
  const [hidden, setHidden] = useState(false)
  const [active, setActive] = useState('home')
  const [open, setOpen] = useState(false)

  // Entrance animation
  useGSAP(
    () => {
      gsap.from('.nav-item', {
        y: -30,
        opacity: 0,
        stagger: 0.08,
        duration: 0.8,
        ease: 'power3.out',
        delay: 0.3,
      })
    },
    { scope: root }
  )

  // Scroll: glass, hide/show, progress line
  useEffect(() => {
    let lastY = window.scrollY
    const onScroll = () => {
      const y = window.scrollY
      setScrolled(y > 40)
      setHidden(y > lastY && y > 200)
      lastY = y
      const max = document.documentElement.scrollHeight - window.innerHeight
      if (progress.current) progress.current.style.transform = `scaleX(${max > 0 ? y / max : 0})`
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // Active section highlight
  useEffect(() => {
    const obs = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: '-50% 0px -50% 0px' }
    )
    links.forEach((l) => {
      const el = document.getElementById(l.id)
      if (el) obs.observe(el)
    })
    return () => obs.disconnect()
  }, [])

  // Mobile menu stagger
  useEffect(() => {
    if (!open) return
    requestAnimationFrame(() => {
      gsap.from('.m-link', { y: 60, opacity: 0, stagger: 0.07, duration: 0.7, ease: 'power4.out' })
    })
  }, [open])

  // Magnetic CTA
  const onMove = (e) => {
    const r = cta.current.getBoundingClientRect()
    const x = (e.clientX - (r.left + r.width / 2)) * 0.3
    const y = (e.clientY - (r.top + r.height / 2)) * 0.3
    gsap.to(cta.current, { x, y, duration: 0.3 })
  }
  const onLeave = () => gsap.to(cta.current, { x: 0, y: 0, duration: 0.8, ease: 'elastic.out(1, 0.4)' })

  return (
    <header ref={root}>
      <nav
        ref={bar}
        className={`fixed inset-x-0 top-0 z-50 transition-all duration-500 ${
          hidden ? '-translate-y-full' : 'translate-y-0'
        } ${
          scrolled
            ? 'bg-deep/80 py-2.5 shadow-lg shadow-black/20 backdrop-blur-xl'
            : 'bg-transparent py-5'
        }`}
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6">
          {/* Logo (cream plate, dark teal navbar par saaf dikhta hai) */}
          <button
            onClick={() => goTo('home')}
            aria-label={`${project.name}, go to top`}
            className="nav-item text-left"
          >
            <Logo className={scrolled ? 'h-8 md:h-9' : 'h-9 md:h-12'} />
          </button>

          {/* Desktop links */}
          <ul className="hidden items-center gap-8 lg:flex">
            {links.map((l) => (
              <li key={l.id} className="nav-item">
                <button
                  onClick={() => goTo(l.id)}
                  className={`group relative py-2 text-sm tracking-wide transition-colors ${
                    active === l.id ? 'text-gold' : 'text-white/80 hover:text-white'
                  }`}
                >
                  {l.label}
                  <span
                    className={`absolute -bottom-0.5 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full bg-gold transition-all duration-300 ${
                      active === l.id ? 'scale-100 opacity-100' : 'scale-0 opacity-0 group-hover:scale-100 group-hover:opacity-100'
                    }`}
                  />
                </button>
              </li>
            ))}
          </ul>

          {/* CTA + mobile toggle */}
          <div className="flex items-center gap-3">
            <button
              ref={cta}
              onMouseMove={onMove}
              onMouseLeave={onLeave}
              onClick={() => goTo('enquiry')}
              className="nav-item group relative hidden overflow-hidden rounded-full border border-gold px-6 py-2.5 text-sm font-semibold text-gold md:block"
            >
              <span className="absolute inset-0 -translate-x-full bg-gold transition-transform duration-500 group-hover:translate-x-0" />
              <span className="relative transition-colors duration-500 group-hover:text-deep">
                Book Site Visit
              </span>
            </button>

            <Dialog.Root open={open} onOpenChange={setOpen}>
              <Dialog.Trigger asChild>
                <button
                  aria-label="Open menu"
                  className="nav-item rounded-full border border-white/30 p-2.5 text-white lg:hidden"
                >
                  <Menu size={20} />
                </button>
              </Dialog.Trigger>

              <Dialog.Portal>
                <Dialog.Content className="fixed inset-0 z-[60] flex flex-col bg-deep px-8 py-6 text-white outline-none">
                  <Dialog.Title className="sr-only">Menu</Dialog.Title>
                  <Dialog.Description className="sr-only">Site navigation</Dialog.Description>

                  <div className="flex items-center justify-between">
                    <Logo className="h-9" />
                    <Dialog.Close asChild>
                      <button aria-label="Close menu" className="rounded-full border border-white/30 p-2.5">
                        <X size={20} />
                      </button>
                    </Dialog.Close>
                  </div>

                  <ul className="mt-12 flex flex-1 flex-col gap-2">
                    {links.map((l, i) => (
                      <li key={l.id} className="m-link overflow-hidden">
                        <button
                          onClick={() => {
                            setOpen(false)
                            setTimeout(() => goTo(l.id), 300)
                          }}
                          className="flex w-full items-baseline gap-4 border-b border-white/10 py-3 text-left font-display text-4xl hover:text-gold"
                        >
                          <span className="text-sm text-gold">0{i + 1}</span>
                          {l.label}
                        </button>
                      </li>
                    ))}
                  </ul>

                  <a
                    href={`tel:${project.phone.replace(/\s/g, '')}`}
                    className="m-link mt-6 flex items-center justify-center gap-2 rounded-full bg-gold py-4 font-semibold text-deep"
                  >
                    <Phone size={18} /> {project.phone}
                  </a>
                </Dialog.Content>
              </Dialog.Portal>
            </Dialog.Root>
          </div>
        </div>

        {/* Scroll progress line */}
        <div
          ref={progress}
          className="absolute bottom-0 left-0 h-[2px] w-full origin-left scale-x-0 bg-gradient-to-r from-leaf via-gold to-gold"
        />
      </nav>
    </header>
  )
}
