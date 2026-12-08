import { AnimatePresence, motion } from 'motion/react'
import { useMemo, useState } from 'react'
import { labs } from '../lib/data'
import { fmt } from '../lib/format'
import { quintOut } from './motion'

type Seg = { origin: string; s2024: number; s2025: number; share2024: number; share2025: number }
type Site = { site: string; complaints: number; visitors: number; rate: number }

const SEG_C: Record<string, string> = { 'عسير': '#1E7A55', 'دول الخليج': '#C46A0A', 'أوروبا': '#2F6DB0', 'آسيا': '#9B4A8A' }

/* ------------------------------------------------------------------
 * محاكي مزيج الزوار: درجات 2025 لكل فئة ثابتة، والمستخدم يغيّر حصة الزوار الدوليين.
 * داخل كل مجموعة تُقسم الحصة بالتساوي كما في مزيج 2025.
 * ------------------------------------------------------------------ */
export function MixSimulator() {
  const l24 = labs.l24 as { segments: Seg[]; overall2024: number; overall2025: number }
  const segs = l24.segments
  const dom = segs.filter(s => s.origin === 'عسير' || s.origin === 'دول الخليج')
  const intl = segs.filter(s => s.origin === 'أوروبا' || s.origin === 'آسيا')
  const [p, setP] = useState(25)
  const shares = useMemo(() => Object.fromEntries([
    ...dom.map(s => [s.origin, (100 - p) / dom.length]),
    ...intl.map(s => [s.origin, p / intl.length]),
  ]) as Record<string, number>, [p])
  const overall = segs.reduce((a, s) => a + s.s2025 * shares[s.origin] / 100, 0)
  const delta = overall - l24.overall2024
  return (
    <div className="simu">
      <div className="simu-head">
        <div>
          <div className="eyebrow">جرّب بنفسك · 1</div>
          <h3 className="display simu-title">غيّر مزيج الزوار، وراقب المتوسط</h3>
          <p className="muted" style={{ margin: '6px 0 0', maxWidth: '52ch' }}>درجة رضا كل فئة ثابتة على قيمتها في 2025، وكلها أعلى من 2024. الشيء الوحيد الذي يتغير هنا هو حصة الزوار الدوليين.</p>
        </div>
      </div>

      <div className="simu-body">
        <div className="simu-controls">
          <label htmlFor="mix" className="simu-label">حصة أوروبا وآسيا من المستجيبين: <b className="num">{p}%</b></label>
          <input id="mix" type="range" min={0} max={100} step={1} value={p} onChange={e => setP(+e.target.value)} className="range" />
          <div className="simu-presets">
            <button className={`chip ${p === 25 ? 'on' : ''}`} onClick={() => setP(25)}>مزيج 2024 · <span className="num">25%</span></button>
            <button className={`chip ${p === 70 ? 'on' : ''}`} onClick={() => setP(70)}>مزيج 2025 · <span className="num">70%</span></button>
          </div>

          <div className="mixbar" aria-label="حصص الفئات">
            {segs.map(s => (
              <motion.div key={s.origin} animate={{ flexGrow: Math.max(shares[s.origin], 0.0001) }} transition={{ duration: 0.5, ease: quintOut }}
                style={{ background: SEG_C[s.origin], flexBasis: 0 }} title={`${s.origin}: ${fmt(shares[s.origin], 1)}%`}>
                {shares[s.origin] >= 9 && <span>{s.origin}</span>}
              </motion.div>
            ))}
          </div>

          <ul className="seg-list">
            {segs.map(s => (
              <li key={s.origin}><i style={{ background: SEG_C[s.origin] }} />{s.origin}<span className="num muted">{s.s2024.toFixed(1)} ← <b style={{ color: 'var(--ink)' }}>{s.s2025.toFixed(1)}</b></span></li>
            ))}
          </ul>
        </div>

        <div className="simu-out">
          <div className="small muted">متوسط الرضا العام</div>
          <div className="simu-big num">
            <AnimatePresence mode="popLayout">
              <motion.span key={overall.toFixed(2)} initial={{ y: 14, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -14, opacity: 0 }} transition={{ duration: 0.25 }}>{overall.toFixed(2)}</motion.span>
            </AnimatePresence>
          </div>
          <div className="simu-scale">
            <div className="simu-track">
              <span className="simu-ref" style={{ insetInlineStart: `${(l24.overall2024 - 3.6) / 1.2 * 100}%` }}><em>2024 الفعلي · <span className="num">{l24.overall2024}</span></em></span>
              <motion.span className="simu-dot" animate={{ insetInlineStart: `${(overall - 3.6) / 1.2 * 100}%` }} transition={{ duration: 0.4, ease: quintOut }} />
            </div>
            <div className="simu-ticks num"><span>3.6</span><span>4.2</span><span>4.8</span></div>
          </div>
          <p className="simu-verdict" style={{ color: delta < 0 ? 'var(--clay)' : 'var(--green)' }}>
            {delta < 0
              ? <>المتوسط أقل من 2024 بـ <b className="num">{fmt(Math.abs(delta), 2)}</b>، وكل فئة تحسنت. التغير جاء من المزيج.</>
              : <>المتوسط أعلى من 2024 بـ <b className="num">{fmt(delta, 2)}</b>، لأن المزيج قريب من مزيج 2024 والفئات تحسنت.</>}
          </p>
        </div>
      </div>
      <p className="small muted simu-note">مفارقة سيمبسون · الدليل E07 · محاكاة تعليمية من تمرين المدربة</p>
    </div>
  )
}

/* ------------------------------------------------------------------
 * حاسبة معدل الشكاوى: يكتب المستخدم الزوار والشكاوى لموقع جديد،
 * فيُحسب المعدل لكل 1,000 زائر وترتيبه بين المواقع التسعة، وقرار النشر (قاعدة 10 شكاوى و1,000 زائر).
 * ------------------------------------------------------------------ */
export function ComplaintCalculator() {
  const sites = (labs.l22 as { sites: Site[] }).sites
  const [visitors, setVisitors] = useState(15000)
  const [complaints, setComplaints] = useState(180)
  const [name, setName] = useState('موقع جديد')
  const v = Math.max(0, visitors || 0), c = Math.max(0, complaints || 0)
  const rate = v > 0 ? c / v * 1000 : 0
  const publish = c >= 10 && v >= 1000
  const rows = useMemo(() => {
    const all = [...sites.map(s => ({ ...s, me: false })), { site: name || 'موقع جديد', complaints: c, visitors: v, rate, me: true }]
    return all.sort((a, b) => b.rate - a.rate)
  }, [sites, c, v, rate, name])
  const rank = rows.findIndex(r => r.me) + 1
  const max = Math.max(16, ...rows.map(r => r.rate))
  return (
    <div className="simu">
      <div className="simu-head">
        <div>
          <div className="eyebrow">جرّب بنفسك · 2</div>
          <h3 className="display simu-title">اكتب أرقام موقع، وشاهد أين يقع</h3>
          <p className="muted" style={{ margin: '6px 0 0', maxWidth: '52ch' }}>عدد الشكاوى يقيس العبء، والمعدل لكل 1,000 زائر يقيس التجربة. والخلايا الصغيرة تُحجب حتى لا يقود رقم ضعيف إلى قرار.</p>
        </div>
      </div>
      <div className="simu-body">
        <div className="simu-controls">
          <label className="field"><span>اسم الموقع</span><input value={name} onChange={e => setName(e.target.value)} maxLength={24} /></label>
          <label className="field"><span>عدد الزوار</span><input type="number" inputMode="numeric" min={0} value={visitors} onChange={e => setVisitors(+e.target.value)} className="num" /></label>
          <label className="field"><span>عدد الشكاوى</span><input type="number" inputMode="numeric" min={0} value={complaints} onChange={e => setComplaints(+e.target.value)} className="num" /></label>
          <div className="calc-out">
            <div><div className="small muted">المعدل لكل 1,000 زائر</div><div className="simu-big num" style={{ fontSize: 'clamp(40px, 4vw, 56px)' }}>{fmt(rate, 1)}</div></div>
            <div><div className="small muted">الترتيب بالمعدل</div><div className="simu-big num" style={{ fontSize: 'clamp(40px, 4vw, 56px)' }}>{rank}<small style={{ fontSize: '.4em' }} className="muted"> / {rows.length}</small></div></div>
          </div>
          <div className={`publish ${publish ? 'ok' : 'no'}`}>
            {publish ? 'يُنشر: الخلية تتجاوز 10 شكاوى و1,000 زائر' : 'يُحجب: الخلية أقل من 10 شكاوى أو 1,000 زائر'}
          </div>
        </div>
        <div className="simu-out" style={{ alignSelf: 'stretch' }}>
          <ol className="rate-list">
            {rows.map(r => (
              <motion.li key={r.me ? '__me' : r.site} layout transition={{ duration: 0.45, ease: quintOut }} className={r.me ? 'me' : ''}>
                <span className="rl-name">{r.site}</span>
                <span className="rl-bar"><motion.i animate={{ width: `${r.rate / max * 100}%` }} transition={{ duration: 0.45, ease: quintOut }} /></span>
                <span className="num rl-v">{fmt(r.rate, 1)}</span>
              </motion.li>
            ))}
          </ol>
        </div>
      </div>
      <p className="small muted simu-note">المعدل والمقام · الدليل E05 · المواقع التسعة من تمرين المدربة</p>
    </div>
  )
}
