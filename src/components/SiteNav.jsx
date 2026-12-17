const PAGES = [
  { view: null,       label: 'Calculator' },
  { view: 'guide',    label: 'Career Guide' },
  { view: 'business', label: 'Business Structure' },
]

export default function SiteNav({ current = null, dark = false }) {
  return (
    <nav className={`site-nav ${dark ? 'site-nav-dark' : 'site-nav-light'}`}>
      {PAGES.map(({ view, label }) => (
        <a
          key={label}
          href={view ? `/?view=${view}` : '/'}
          className={`site-nav-link ${current === view ? 'site-nav-active' : ''}`}
        >{label}</a>
      ))}
    </nav>
  )
}
