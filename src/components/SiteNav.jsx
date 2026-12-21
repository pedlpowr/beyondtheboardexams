import { useState, useEffect } from 'react'

const PAGES = [
  { view: 'home',       label: 'Home',               href: '/' },
  { view: 'calculator', label: 'Calculator',          href: '/?view=calculator' },
  { view: 'guide',      label: 'Career Guide',        href: '/?view=guide' },
  { view: 'business',   label: 'Business Structure',  href: '/?view=business' },
]

export default function SiteNav({ current = 'home', dark = false }) {
  const [open, setOpen] = useState(false)

  // Close menu on resize to desktop
  useEffect(() => {
    const handler = () => { if (window.innerWidth > 640) setOpen(false) }
    window.addEventListener('resize', handler)
    return () => window.removeEventListener('resize', handler)
  }, [])

  // Close menu when clicking outside
  useEffect(() => {
    if (!open) return
    const handler = (e) => {
      if (!e.target.closest('.site-nav-wrapper')) setOpen(false)
    }
    document.addEventListener('click', handler)
    return () => document.removeEventListener('click', handler)
  }, [open])

  return (
    <div className="site-nav-wrapper">
      {/* Desktop nav */}
      <nav className={`site-nav ${dark ? 'site-nav-dark' : 'site-nav-light'}`}>
        {PAGES.map(({ view, label, href }) => (
          <a
            key={label}
            href={href}
            className={`site-nav-link ${current === view ? 'site-nav-active' : ''}`}
          >{label}</a>
        ))}
      </nav>

      {/* Mobile hamburger button */}
      <button
        className={`site-nav-burger ${dark ? 'site-nav-burger-dark' : ''}`}
        onClick={() => setOpen(o => !o)}
        aria-label="Toggle menu"
      >
        {open ? (
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
            <path d="M18 6L6 18M6 6l12 12"/>
          </svg>
        ) : (
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
            <path d="M3 6h18M3 12h18M3 18h18"/>
          </svg>
        )}
      </button>

      {/* Mobile dropdown */}
      {open && (
        <div className={`site-nav-mobile ${dark ? 'site-nav-mobile-dark' : 'site-nav-mobile-light'}`}>
          {PAGES.map(({ view, label, href }) => (
            <a
              key={label}
              href={href}
              className={`site-nav-mobile-link ${current === view ? 'site-nav-mobile-active' : ''}`}
              onClick={() => setOpen(false)}
            >{label}</a>
          ))}
        </div>
      )}
    </div>
  )
}
