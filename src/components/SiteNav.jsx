const PAGES = [
  { view: 'home',       label: 'Home',               href: '/' },
  { view: 'calculator', label: 'Calculator',          href: '/?view=calculator' },
  { view: 'guide',      label: 'Career Guide',        href: '/?view=guide' },
  { view: 'business',   label: 'Business Structure',  href: '/?view=business' },
]

export default function SiteNav({ current = 'home', dark = false }) {
  return (
    <nav className={`site-nav ${dark ? 'site-nav-dark' : 'site-nav-light'}`}>
      {PAGES.map(({ view, label, href }) => (
        <a
          key={label}
          href={href}
          className={`site-nav-link ${current === view ? 'site-nav-active' : ''}`}
        >{label}</a>
      ))}
    </nav>
  )
}
