import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { ArrowRight, ArrowUp, Mail, MapPin, Phone } from "lucide-react";
import {
  FaFacebookF,
  FaInstagram,
  FaYoutube,
  FaLinkedinIn,
  FaWhatsapp,
} from "react-icons/fa";

import { contact } from "../data/contact";
import { project } from "../data/location";

gsap.registerPlugin(ScrollTrigger, useGSAP);

// Vite base path (e.g. /demos/sri-nandana-paradise/) for files in public/
const B = import.meta.env.BASE_URL;

/* ============================================================
   ALL FOOTER CONTENT - EDIT EVERYTHING FROM HERE
   ============================================================ */

const FOOTER = {
  // Website Details
  logo: `${B}logo.png`, // public/logo.png
  websiteName: "Sri Nandana Paradise",

  // About Us
  about: {
    heading: "About Us",
    description:
      "Sri Nandana Paradise is a welcoming residential community where contemporary architecture meets open green surroundings. With elegant apartment façades, landscaped edges and a well-planned entrance, it brings comfort, privacy and pride from the moment you arrive.",
  },

  // Contact Information
  contact: {
    heading: "Contact Us",
    address: project.address || "Bangalore, Karnataka, India",
    phone: contact.phone || "+91-9066663333",
    email: contact.email || "info@srinandanaparadise.com",
  },

  // WhatsApp (number is taken from the phone above; override here if different)
  whatsapp: {
    number: "", // e.g. '918884656600' (country code + number, digits only). Leave empty to use the phone number.
    message:
      "Hi, I am interested in Sri Nandana Paradise. Please share more details.",
    label: "Chat on WhatsApp",
  },

  // Quick Links
  quickLinks: [
    { label: "About", id: "about" },
    { label: "Highlights", id: "highlights" },
    { label: "Amenities", id: "amenities" },
    { label: "Floor Plans", id: "floor-plans" },
    { label: "Gallery", id: "gallery" },
    { label: "Specifications", id: "specifications" },
    { label: "Location", id: "location" },
    { label: "Enquiry", id: "enquiry" },
  ],

  // Social Media
  social: [
    { name: "Facebook", icon: FaFacebookF, url: "https://facebook.com/" },
    { name: "Instagram", icon: FaInstagram, url: "https://instagram.com/" },
    { name: "YouTube", icon: FaYoutube, url: "https://youtube.com/" },
    { name: "LinkedIn", icon: FaLinkedinIn, url: "https://linkedin.com/" },
  ],

  // Bottom Footer
  copyright: "All rights reserved.",
  disclaimer: "",
  credit: "Design & Developed : Digitalnock India Pvt . Ltd.",
  backToTop: "Back to top",
};

/* ============================================================
   HELPER FUNCTIONS
   ============================================================ */

const digits = (value) => String(value || "").replace(/\D/g, "");

// Builds a wa.me number: uses the override, else the phone. Adds India code (91) to 10-digit numbers.
const waNumber = () => {
  const raw = digits(FOOTER.whatsapp.number || FOOTER.contact.phone);
  return raw.length === 10 ? `91${raw}` : raw;
};

const WHATSAPP_URL = `https://wa.me/${waNumber()}?text=${encodeURIComponent(FOOTER.whatsapp.message)}`;

const goTo = (id) => {
  document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
};

const toTop = () => window.scrollTo({ top: 0, behavior: "smooth" });

/* ============================================================
   LOGO COMPONENT
   ============================================================ */

function Logo({ className = "h-14" }) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <span className="font-display text-3xl leading-none text-white">
        Sri Nandana <span className="text-gold">Paradise</span>
      </span>
    );
  }

  return (
    <span className="inline-flex items-center rounded-2xl bg-cream px-4 py-2 shadow-lg shadow-black/20">
      <img
        src={FOOTER.logo}
        alt={FOOTER.websiteName}
        draggable={false}
        onError={() => setFailed(true)}
        className={`block w-auto select-none ${className}`}
      />
    </span>
  );
}

/* ============================================================
   FLOATING BUTTONS: WHATSAPP + BACK TO TOP
   - WhatsApp: round icon (desktop + mobile), sits on top
   - Back to top: one round arrow below it, appears after scrolling
   ============================================================ */

function FloatingButtons() {
  const [showTop, setShowTop] = useState(false);

  useEffect(() => {
    const onScroll = () => setShowTop(window.scrollY > 400);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <div className="fixed bottom-5 right-4 z-50 flex flex-col items-center gap-3 md:bottom-8 md:right-8">
      {/* WHATSAPP (round on both desktop and mobile) - on top */}
      <a
        href={WHATSAPP_URL}
        target="_blank"
        rel="noreferrer"
        aria-label={FOOTER.whatsapp.label}
        title={FOOTER.whatsapp.label}
        className="relative flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-lg shadow-black/30 transition hover:-translate-y-1 hover:bg-[#1ebe5a] active:scale-95 md:h-16 md:w-16"
      >
        <span className="absolute inset-0 animate-ping rounded-full bg-[#25D366]/40" />
        <FaWhatsapp size={32} className="relative md:h-9 md:w-9" />
      </a>

      {/* BACK TO TOP (single arrow button) - below WhatsApp */}
      <button
        onClick={toTop}
        aria-label={FOOTER.backToTop}
        title={FOOTER.backToTop}
        className={`flex h-11 w-11 items-center justify-center rounded-full bg-gold text-deep shadow-lg shadow-black/30 transition duration-300 hover:-translate-y-1 hover:scale-105 md:h-12 md:w-12 ${
          showTop
            ? "translate-y-0 opacity-100"
            : "pointer-events-none translate-y-4 opacity-0"
        }`}
      >
        <ArrowUp size={20} />
      </button>
    </div>
  );
}

/* ============================================================
   MAIN FOOTER COMPONENT
   ============================================================ */

export default function Footer() {
  const root = useRef();

  useGSAP(
    () => {
      gsap.from(".ft-col", {
        y: 40,
        opacity: 0,
        stagger: 0.12,
        duration: 0.9,
        ease: "power3.out",
        scrollTrigger: { trigger: ".ft-cols", start: "top 88%" },
      });
    },
    { scope: root },
  );

  return (
    <>
      <footer
        ref={root}
        className="relative overflow-hidden bg-deep text-white"
      >
        {/* Background Effects */}
        <div className="pointer-events-none absolute -left-40 top-0 h-96 w-96 rounded-full bg-leaf/20 blur-3xl" />
        <div className="pointer-events-none absolute -right-40 bottom-40 h-96 w-96 rounded-full bg-gold/10 blur-3xl" />

        <div className="relative mx-auto max-w-7xl px-6">
          {/* FOOTER COLUMNS */}
          <div className="ft-cols grid gap-12 py-16 md:grid-cols-[1.4fr_1fr_1.2fr]">
            {/* COLUMN 1: ABOUT */}
            <div className="ft-col">
              <Logo className="h-12 md:h-16" />

              <p className="mt-6 max-w-sm text-sm leading-7 text-white/60">
                {FOOTER.about.description}
              </p>

              {/* Social Icons */}
              <div className="mt-6 flex gap-3">
                {FOOTER.social.map(({ name, icon: Icon, url }) => (
                  <a
                    key={name}
                    href={url}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={name}
                    className="flex h-10 w-10 items-center justify-center rounded-full border border-white/20 text-white/70 transition hover:-translate-y-1 hover:border-gold hover:bg-gold hover:text-deep"
                  >
                    <Icon size={18} />
                  </a>
                ))}
              </div>
            </div>

            {/* COLUMN 2: QUICK LINKS */}
            <nav className="ft-col" aria-label="Footer Navigation">
              <p className="mb-6 text-xs font-semibold uppercase tracking-[0.3em] text-white/40">
                Quick Links
              </p>

              <ul className="grid grid-cols-2 gap-x-6 gap-y-4">
                {FOOTER.quickLinks.map(({ label, id }) => (
                  <li key={id}>
                    <button
                      onClick={() => goTo(id)}
                      className="group flex items-center gap-2 text-sm text-white/70 transition hover:text-gold"
                    >
                      <ArrowRight
                        size={15}
                        className="shrink-0 text-gold transition group-hover:translate-x-1"
                      />
                      {label}
                    </button>
                  </li>
                ))}
              </ul>
            </nav>

            {/* COLUMN 3: CONTACT */}
            <div className="ft-col">
              <p className="mb-6 text-xs font-semibold uppercase tracking-[0.3em] text-white/40">
                {FOOTER.contact.heading}
              </p>

              <ul className="space-y-5 text-white/70">
                {/* Address */}
                <li>
                  <div className="flex items-start gap-3">
                    <MapPin size={18} className="mt-1 shrink-0 text-gold" />
                    <span className="text-sm leading-7">
                      {FOOTER.contact.address}
                    </span>
                  </div>
                </li>

                {/* Phone */}
                <li>
                  <a
                    href={`tel:${digits(FOOTER.contact.phone)}`}
                    className="flex items-start gap-3 transition hover:text-gold"
                  >
                    <Phone size={18} className="mt-1 shrink-0 text-gold" />
                    <span className="text-sm leading-6">
                      {FOOTER.contact.phone}
                    </span>
                  </a>
                </li>

                {/* Email */}
                <li>
                  <a
                    href={`mailto:${FOOTER.contact.email}`}
                    className="flex items-start gap-3 transition hover:text-gold"
                  >
                    <Mail size={18} className="mt-1 shrink-0 text-gold" />
                    <span className="break-all text-sm leading-6">
                      {FOOTER.contact.email}
                    </span>
                  </a>
                </li>
              </ul>
            </div>
          </div>

          {/* BOTTOM BAR (extra bottom padding on mobile so floating buttons never cover text) */}
          <div className="flex flex-col gap-2 border-t border-white/10 py-8 pb-24 text-xs text-white/40 md:flex-row md:items-center md:justify-between md:pb-8">
            <div className="space-y-2">
              <p>
                © {new Date().getFullYear()} {FOOTER.websiteName}.{" "}
                {FOOTER.copyright}
              </p>
              {FOOTER.disclaimer && <p>{FOOTER.disclaimer}</p>}
            </div>
            <p className="md:text-right">{FOOTER.credit}</p>
          </div>
        </div>
      </footer>

      {/* Floating WhatsApp + Back to top */}
      <FloatingButtons />
    </>
  );
}
