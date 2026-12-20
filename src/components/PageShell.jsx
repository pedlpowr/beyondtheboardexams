import SiteNav from './SiteNav'
import LogoMark from './LogoMark'

export default function PageShell({ current, subtitle = 'RMT Career Resources', children }) {
  return (
    <div className="app">
      <header className="app-header no-print">
        <div className="header-inner">
          <a href="/" className="header-brand">
            <div className="header-logo-box">
              <LogoMark size={28} />
            </div>
            <div className="header-title-block">
              <h1>Beyond the Board Exams</h1>
              <p className="header-sub">{subtitle}</p>
            </div>
          </a>
        </div>
        <SiteNav current={current} dark />
      </header>
      <div className="page-shell-body">
        {children}
      </div>
    </div>
  )
}
