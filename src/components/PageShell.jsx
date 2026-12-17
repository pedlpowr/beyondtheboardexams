import SiteNav from './SiteNav'

export default function PageShell({ current, subtitle = 'RMT Career Resources', children }) {
  return (
    <div className="app">
      <header className="app-header no-print">
        <div className="header-inner">
          <div className="header-title-block">
            <h1>Beyond the Board Exams</h1>
            <p className="header-sub">{subtitle}</p>
          </div>
        </div>
        <SiteNav current={current} dark />
      </header>
      <div className="page-shell-body">
        {children}
      </div>
    </div>
  )
}
