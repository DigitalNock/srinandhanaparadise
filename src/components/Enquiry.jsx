import { useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import { ArrowRight, Check, Loader2, MessageCircle, Phone, Mail, Clock, AlertCircle } from 'lucide-react'
import { contact, bhkOptions } from '../data/contact'

gsap.registerPlugin(ScrollTrigger, useGSAP)

// Vite base path (e.g. /demos/sri-nandana-paradise/) for files in public/
const B = import.meta.env.BASE_URL

/* ============================================================
   ENQUIRY IMAGE (heading ke baad) - server ki public/ folder se
   Pehli image jo mil jaye wahi dikhegi. Apni image yahan rakho:
     public/images/enquiry.webp   <- apni alag image (optional)
     public/images/elevation-day.webp   <- gallery wali image (already hai)
   ============================================================ */
const ENQUIRY_IMAGES = [
  `${B}images/enquiry.webp`,
  `${B}images/elevation-day.webp`,
]
const ENQUIRY_ALT = 'Sri Nandana Paradise apartment elevation'

const digits = (v) => String(v ?? "").replace(/\D/g, "");
const telHref = `tel:+${digits(contact.whatsapp)}`

const cleanPhone = (v) => {
  let d = digits(v)
  if (d.length > 10 && d.startsWith('91')) d = d.slice(2)
  if (d.length > 10 && d.startsWith('0')) d = d.slice(1)
  return d.slice(0, 10)
}

const validate = (v) => {
  const e = {}
  if (v.name.trim().length < 2) e.name = 'Please enter your name'
  if (!/^[6-9]\d{9}$/.test(v.phone)) e.phone = 'Enter a valid 10 digit mobile number'
  if (v.email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.email)) e.email = 'Enter a valid email address'
  return e
}

/* ---------------- small pieces ---------------- */

function Field({ id, label, type = 'text', value, onChange, onBlur, error, inputMode, autoComplete, optional }) {
  return (
    <div data-field={id}>
      <div className="relative">
        <input
          id={id}
          name={id}
          type={type}
          value={value}
          onChange={onChange}
          onBlur={onBlur}
          inputMode={inputMode}
          autoComplete={autoComplete}
          placeholder=" "
          aria-invalid={!!error}
          aria-describedby={error ? `${id}-err` : undefined}
          /* text-base = 16px, so iPhone Safari does not zoom on focus */
          className={`peer w-full rounded-2xl border bg-white/[0.05] px-4 pb-2.5 pt-6 text-base text-white outline-none transition-colors focus:bg-white/[0.08] sm:px-5 ${
            error ? 'border-red-400/70' : 'border-white/15 focus:border-gold'
          }`}
        />
        <label
          htmlFor={id}
          className="pointer-events-none absolute left-4 top-4 max-w-[calc(100%-2rem)] truncate text-white/50 transition-all duration-300 sm:left-5
                     peer-focus:top-2 peer-focus:text-[10px] peer-focus:uppercase peer-focus:tracking-widest peer-focus:text-gold
                     peer-[:not(:placeholder-shown)]:top-2 peer-[:not(:placeholder-shown)]:text-[10px] peer-[:not(:placeholder-shown)]:uppercase peer-[:not(:placeholder-shown)]:tracking-widest"
        >
          {label}
          {optional && <span className="normal-case tracking-normal"> (optional)</span>}
        </label>
      </div>
      {error && (
        <p id={`${id}-err`} role="alert" className="mt-1.5 flex items-center gap-1.5 text-xs text-red-300">
          <AlertCircle size={13} className="shrink-0" /> {error}
        </p>
      )}
    </div>
  )
}

function ChipGroup({ label, options, value, onChange }) {
  return (
    <div>
      <p className="mb-2.5 text-[11px] uppercase tracking-[0.25em] text-white/50">{label}</p>
      <div role="radiogroup" aria-label={label} className="flex flex-wrap gap-2">
        {options.map((o) => {
          const on = value === o
          return (
            <button
              key={o}
              type="button"
              role="radio"
              aria-checked={on}
              onClick={() => onChange(on ? '' : o)}
              className={`flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-[11px] uppercase tracking-widest transition-all sm:px-4 sm:text-xs ${
                on
                  ? 'border-gold bg-gold text-deep'
                  : 'border-white/20 text-white/70 hover:border-white/50 hover:text-white'
              }`}
            >
              {on && <Check size={13} />}
              {o}
            </button>
          )
        })}
      </div>
    </div>
  )
}

function ContactCard({ href, icon: Icon, title, text, external }) {
  return (
    <a
      href={href}
      target={external ? '_blank' : undefined}
      rel={external ? 'noreferrer' : undefined}
      className="en-card group flex items-center gap-4 rounded-3xl border border-deep/10 bg-white p-4 shadow-lg shadow-deep/5 transition hover:-translate-y-1 hover:border-leaf/50 hover:shadow-xl sm:gap-5 sm:p-5"
    >
      <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-leaf/10 text-leaf transition-all duration-500 group-hover:rotate-6 group-hover:bg-leaf group-hover:text-white sm:h-14 sm:w-14">
        <Icon size={22} />
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-[11px] uppercase tracking-[0.25em] text-deep/50">{title}</p>
        <p className="break-words font-display text-lg leading-snug sm:text-2xl">{text}</p>
      </div>
      <ArrowRight className="shrink-0 text-deep/30 transition group-hover:translate-x-1 group-hover:text-leaf" size={20} />
    </a>
  )
}

/* ---------------- enquiry image (left side, after heading) ---------------- */

function EnquiryImage() {
  const [i, setI] = useState(0)
  if (i >= ENQUIRY_IMAGES.length) return null // koi image na mile to section toot'ta nahi

  return (
    <div className="en-img mt-8 overflow-hidden rounded-3xl bg-deep/10 shadow-xl shadow-deep/15 md:mt-10">
      <img
        key={ENQUIRY_IMAGES[i]}
        src={ENQUIRY_IMAGES[i]}
        alt={ENQUIRY_ALT}
        loading="lazy"
        draggable={false}
        onError={() => setI((n) => n + 1)}
        className="block aspect-[4/3] w-full select-none object-cover sm:aspect-[16/10]"
      />
    </div>
  )
}

/* ---------------- success panel ---------------- */

function Success({ values, onReset }) {
  const ref = useRef()

  useGSAP(
    () => {
      const circle = ref.current.querySelector('.ok-circle')
      const tick = ref.current.querySelector('.ok-tick')
      const cl = circle.getTotalLength()
      const tl = gsap.timeline()

      tl.fromTo(circle, { strokeDasharray: cl, strokeDashoffset: cl }, { strokeDashoffset: 0, duration: 0.9, ease: 'power2.out' })
        .fromTo(tick, { strokeDasharray: 60, strokeDashoffset: 60 }, { strokeDashoffset: 0, duration: 0.5, ease: 'power2.out' }, '-=0.1')
        .from('.ok-badge', { scale: 0.6, duration: 0.7, ease: 'elastic.out(1, 0.5)', transformOrigin: '50% 50%' }, 0.6)
        .from('.ok-text > *', { y: 30, opacity: 0, stagger: 0.1, duration: 0.6, ease: 'power3.out' }, 0.8)

      // gold particles
      const box = ref.current.querySelector('.ok-burst')
      for (let i = 0; i < 18; i++) {
        const s = document.createElement('span')
        s.className = 'absolute left-1/2 top-1/2 h-2 w-2 rounded-full bg-gold'
        box.appendChild(s)
        const a = (i / 18) * Math.PI * 2
        const d = 70 + Math.random() * 60
        gsap.fromTo(
          s,
          { x: 0, y: 0, scale: 1, opacity: 1 },
          { x: Math.cos(a) * d, y: Math.sin(a) * d, scale: 0, opacity: 0, duration: 1.1 + Math.random() * 0.5, ease: 'power3.out', delay: 0.7, onComplete: () => s.remove() }
        )
      }
    },
    { scope: ref }
  )

  const msg =
    `Hi, I just enquired about Sri Nandana Paradise.\n` +
    `Name: ${values.name}\nPhone: ${values.phone}` +
    (values.bhk ? `\nInterested in: ${values.bhk}` : '') +
    `\nPlease share details.`
  const wa = `https://wa.me/${digits(contact.whatsapp)}?text=${encodeURIComponent(msg)}`

  return (
    <div ref={ref} className="flex min-h-[380px] flex-col items-center justify-center text-center sm:min-h-[460px]">
      <div className="relative">
        <div className="ok-burst pointer-events-none absolute inset-0" />
        <svg viewBox="0 0 100 100" className="ok-badge h-24 w-24 sm:h-28 sm:w-28">
          <circle className="ok-circle" cx="50" cy="50" r="44" fill="none" stroke="#d4a437" strokeWidth="4" strokeLinecap="round" />
          <path className="ok-tick" d="M30 52 L44 66 L71 36" fill="none" stroke="#d4a437" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>

      <div className="ok-text mt-6 w-full sm:mt-8">
        <h3 className="break-words font-display text-3xl leading-tight sm:text-5xl">
          Thank you, {values.name.trim().split(' ')[0]}!
        </h3>
        <p className="mx-auto mt-3 max-w-sm text-sm text-white/70 sm:text-base">
          We have your details. Our team will call you on <span className="text-gold">+91 {values.phone}</span> shortly.
        </p>
        <div className="mt-7 flex flex-col items-stretch justify-center gap-3 sm:mt-8 sm:flex-row sm:items-center">
          <a
            href={wa}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center justify-center gap-2 rounded-full bg-gold px-6 py-3 text-sm font-semibold text-deep transition hover:scale-105"
          >
            <MessageCircle size={17} /> Send details on WhatsApp
          </a>
          <button onClick={onReset} className="rounded-full border border-white/25 px-6 py-3 text-sm transition hover:bg-white/10">
            New enquiry
          </button>
        </div>
      </div>
    </div>
  )
}

/* ---------------- section ---------------- */

const empty = { name: '', phone: '', email: '', bhk: '', company: '' } // company = honeypot

export default function Enquiry() {
  const root = useRef()
  const [v, setV] = useState(empty)
  const [errors, setErrors] = useState({})
  const [touched, setTouched] = useState({})
  const [status, setStatus] = useState('idle') // idle | sending | done
  const [serverErr, setServerErr] = useState('')

  useGSAP(
    () => {
      gsap.from('.en-head > *', {
        y: 50, opacity: 0, stagger: 0.12, duration: 1, ease: 'power3.out',
        scrollTrigger: { trigger: '.en-head', start: 'top 80%' },
      })
      gsap.from('.en-img', {
        y: 50, opacity: 0, duration: 1, ease: 'power3.out',
        scrollTrigger: { trigger: '.en-img', start: 'top 88%' },
      })
      gsap.from('.en-img img', {
        scale: 1.15, duration: 1.6, ease: 'power3.out',
        scrollTrigger: { trigger: '.en-img', start: 'top 88%' },
      })
      gsap.from('.en-card', {
        x: -50, opacity: 0, stagger: 0.12, duration: 0.8, ease: 'power3.out',
        scrollTrigger: { trigger: '.en-cards', start: 'top 90%' },
      })
      gsap.from('.en-form', {
        y: 80, opacity: 0, duration: 1.1, ease: 'power3.out',
        scrollTrigger: { trigger: '.en-form', start: 'top 92%' },
      })
      gsap.to('.en-bgword', {
        xPercent: -30, ease: 'none',
        scrollTrigger: { trigger: root.current, start: 'top bottom', end: 'bottom top', scrub: true },
      })
    },
    { scope: root }
  )

  const set = (k) => (e) => {
    const val = k === 'phone' ? cleanPhone(e.target.value) : e.target.value
    setV((s) => ({ ...s, [k]: val }))
    if (touched[k]) setErrors(validate({ ...v, [k]: val }))
  }
  const blur = (k) => () => {
    setTouched((t) => ({ ...t, [k]: true }))
    setErrors(validate(v))
  }
  const show = (k) => (touched[k] ? errors[k] : undefined)

  const submit = async (e) => {
    e.preventDefault()
    setServerErr('')
    const errs = validate(v)
    setErrors(errs)
    setTouched({ name: true, phone: true, email: true })

    const bad = Object.keys(errs)
    if (bad.length) {
      bad.forEach((k) => {
        const el = root.current.querySelector(`[data-field="${k}"]`)
        if (el) gsap.fromTo(el, { x: -10 }, { x: 0, duration: 0.6, ease: 'elastic.out(1, 0.25)' })
      })
      root.current.querySelector(`#${bad[0]}`)?.focus()
      return
    }

    if (v.company) { setStatus('done'); return } // honeypot: bot ko bhi "success" dikha do

    setStatus('sending')
    try {
      if (contact.endpoint) {
        const res = await fetch(contact.endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({
            name: v.name.trim(), phone: v.phone, email: v.email.trim(),
            bhk: v.bhk, project: 'Sri Nandana Paradise', source: 'website',
          }),
        })
        if (!res.ok) throw new Error('bad response')
      } else {
        await new Promise((r) => setTimeout(r, 1200)) // demo mode
      }
      setStatus('done')
    } catch {
      setStatus('idle')
      setServerErr('Could not send right now. Please try again, or use the Call / WhatsApp buttons.')
    }
  }

  const reset = () => {
    setV(empty); setErrors({}); setTouched({}); setServerErr(''); setStatus('idle')
  }

  const waHref = `https://wa.me/${digits(contact.whatsapp)}?text=${encodeURIComponent(
    'Hi, I am interested in Sri Nandana Paradise. Please share details.'
  )}`

  return (
    <section id="enquiry" ref={root} className="relative overflow-hidden bg-cream py-16 text-deep sm:py-20 md:py-36">
      <div className="pointer-events-none absolute left-0 top-10 select-none whitespace-nowrap">
        <span className="en-bgword block font-display text-[8rem] leading-none text-deep/[0.04] sm:text-[12rem] md:text-[18rem]">
          ENQUIRY · ENQUIRY · ENQUIRY
        </span>
      </div>

      <div className="relative mx-auto grid max-w-7xl items-start gap-10 px-4 sm:px-6 lg:grid-cols-[1fr_1.1fr] lg:gap-20">
        {/* ---------- left ---------- */}
        <div className="min-w-0">
          <div className="en-head">
            <p className="mb-4 text-xs uppercase tracking-[0.4em] text-leaf">Enquiry</p>
            <h2 className="font-display text-4xl leading-[1.08] sm:text-5xl md:text-7xl">
              Let’s find your <span className="text-leaf">place in Paradise.</span>
            </h2>
            <p className="mt-5 max-w-md text-deep/70">
              Share a few details and our team will get back to you with prices, availability and a site visit.
            </p>
          </div>

          {/* IMAGE - heading ke baad (server se) */}
          <EnquiryImage />


          <p className="mt-6 flex items-center gap-2 text-sm text-deep/60">
            <Clock size={15} className="shrink-0" /> {contact.hours}
          </p>
        </div>

        {/* ---------- form ---------- */}
        <div className="en-form relative min-w-0 overflow-hidden rounded-3xl bg-deep p-5 text-white shadow-2xl shadow-deep/30 sm:rounded-[2rem] sm:p-8 md:p-10">
          <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-gold/10 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-24 -left-24 h-72 w-72 rounded-full bg-leaf/20 blur-3xl" />

          <div className="relative">
            {status === 'done' ? (
              <Success values={v} onReset={reset} />
            ) : (
              <form onSubmit={submit} noValidate className="space-y-5 sm:space-y-6">
                <div>
                  <h3 className="font-display text-3xl sm:text-4xl">Book a callback</h3>
                  <p className="mt-1 text-sm text-white/60">It takes less than a minute.</p>
                </div>

                <Field id="name" label="Full name" value={v.name} onChange={set('name')} onBlur={blur('name')} error={show('name')} autoComplete="name" />
                <Field id="phone" label="Mobile number" type="tel" inputMode="numeric" value={v.phone} onChange={set('phone')} onBlur={blur('phone')} error={show('phone')} autoComplete="tel-national" />
                <Field id="email" label="Email" type="email" value={v.email} onChange={set('email')} onBlur={blur('email')} error={show('email')} autoComplete="email" optional />

                <ChipGroup label="I’m looking for" options={bhkOptions} value={v.bhk} onChange={(x) => setV((s) => ({ ...s, bhk: x }))} />

                {/* honeypot: real users ko dikhta nahi */}
                <input
                  type="text"
                  name="company"
                  value={v.company}
                  onChange={set('company')}
                  tabIndex={-1}
                  autoComplete="off"
                  aria-hidden="true"
                  className="absolute -left-[9999px] h-0 w-0 opacity-0"
                />

                {serverErr && (
                  <p role="alert" className="flex items-start gap-2 rounded-2xl border border-red-400/40 bg-red-400/10 p-3 text-sm text-red-200">
                    <AlertCircle size={16} className="mt-0.5 shrink-0" /> {serverErr}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={status === 'sending'}
                  className="group flex w-full items-center justify-center gap-2 rounded-full bg-gold py-3.5 font-semibold text-deep transition hover:scale-[1.02] disabled:scale-100 disabled:opacity-80 sm:py-4"
                >
                  {status === 'sending' ? (
                    <>
                      <Loader2 size={18} className="animate-spin" /> Sending…
                    </>
                  ) : (
                    <>
                      Request a callback
                      <ArrowRight size={18} className="transition group-hover:translate-x-1" />
                    </>
                  )}
                </button>

                <p className="text-center text-[11px] leading-relaxed text-white/40">
                  By submitting, you agree to be contacted about this project. We never share your details.
                </p>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}
