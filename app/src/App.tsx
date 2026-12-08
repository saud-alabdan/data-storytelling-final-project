import { useEffect, useState } from 'react'
import { EvidenceProvider, TipProvider } from './components/ui'
import { useHash } from './lib/hooks'
import { meta } from './lib/data'
import Home from './views/Home'
import Story from './views/Story'
import Dashboard from './views/Dashboard'
import Executive from './views/Executive'
import EvidenceView from './views/EvidenceView'
import Presentation from './views/Presentation'
import Method from './views/Method'
import Show from './views/Show'
import { Mark } from './components/Mark'

const ROUTES = [
  { path: '', label: 'الرئيسية' },
  { path: 'dashboard', label: 'لوحة المؤشرات' },
  { path: 'executive', label: 'العرض التنفيذي' },
  { path: 'evidence', label: 'سلسلة الأدلة' },
  { path: 'method', label: 'البيانات والمنهجية' },
  { path: 'presentation', label: 'العرض التقديمي' },
]

const Landing = () => <Story landing />

export default function App() {
  const route = useHash()
  useEffect(() => { window.scrollTo({ top: 0 }) }, [route])
  const full = route === 'executive' || route === 'presentation'
  const hero = route === '' || route === 'show'
  const [overHero, setOverHero] = useState(true)
  useEffect(() => {
    const on = () => setOverHero(window.scrollY < window.innerHeight - 90)
    on(); window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [route])
  const View = { '': Landing, show: Show, overview: Home, story: Story, dashboard: Dashboard, executive: Executive, evidence: EvidenceView, presentation: Presentation, method: Method }[route] ?? Landing
  return (
    <TipProvider>
      <EvidenceProvider>
        {!full && (
          <header className={`topbar ${hero ? 'on-hero' : ''} ${hero && overHero ? 'clear' : ''}`}>
            <div className="wrap">
              <a className="brand" href={route === 'show' ? '#/show' : '#/'}>
                <Mark className="brand-mark" />
                <span>{meta.title}<small>{meta.subtitle}</small></span>
              </a>
              {route !== 'show' && <nav className="nav" aria-label="التنقل الرئيسي">
                {ROUTES.map(r => <a key={r.path} href={`#/${r.path}`} aria-current={route === r.path ? 'page' : undefined}>{r.label}</a>)}
              </nav>}
            </div>
          </header>
        )}
        <main id="main"><View /></main>
        {!full && route !== 'show' && (
          <footer className="footer">
            <div className="wrap">
              <span>{meta.author} · مشروع ختامي · {meta.course} · {meta.academy}</span>
              <span>{meta.data_note}</span>
            </div>
          </footer>
        )}
      </EvidenceProvider>
    </TipProvider>
  )
}
