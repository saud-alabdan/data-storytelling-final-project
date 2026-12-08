import * as d3 from 'd3'
import { AnimatePresence, motion } from 'motion/react'
import { useMemo, useState } from 'react'
import { labs } from '../lib/data'
import { fmt } from '../lib/format'
import { useWidth } from '../lib/hooks'
import { quintOut } from './motion'

/*
 * أداة القرار: كم نوجّه من الطلب نحو الأسواق الدولية؟
 * - الفائدة: توازن الموسم، من ملامح الوصول الشهري لكل سوق (DS8).
 * - المخاطرة: متوسط الرضا، من درجات رضا كل فئة في 2025 (DS7).
 * الأداة تجمع تمرينين للتوضيح، وتُقرأ كسيناريو تعليمي.
 */
type M = { market: string; values: number[] }
const MONTHS = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر']

function profiles() {
  const ms = labs.l3m.monthly as M[]
  const get = (n: string) => ms.find(m => m.market === n)!.values
  const dom = get('منطقة تلال').map((v, i) => v + get('دول الخليج')[i])
  const intl = get('أوروبا').map((v, i) => v + get('آسيا')[i])
  const norm = (a: number[]) => { const s = d3.sum(a); return a.map(v => v / s) }
  return { dom: norm(dom), intl: norm(intl) }
}

function satisfaction() {
  const segs = labs.l24.segments as { origin: string; s2025: number }[]
  const avg = (names: string[]) => d3.mean(segs.filter(s => names.includes(s.origin)), s => s.s2025)!
  const dom = avg(['عسير', 'دول الخليج']), intl = avg(['أوروبا', 'آسيا'])
  return { dom, intl, base: +(0.75 * dom + 0.25 * intl).toFixed(2) }
}

export function TradeOff() {
  const P = useMemo(profiles, [])
  const S = useMemo(satisfaction, [])
  const [p, setP] = useState(25)
  const mix = (q: number) => P.dom.map((v, i) => (1 - q / 100) * v + (q / 100) * P.intl[i])
  const prof = mix(p)
  const base = mix(25)
  const gap = d3.max(prof)! / d3.min(prof)!
  const gapBase = d3.max(base)! / d3.min(base)!
  const sat = (1 - p / 100) * S.dom + (p / 100) * S.intl
  const peakMonth = MONTHS[prof.indexOf(d3.max(prof)!)]

  const benefit = gapBase - gap            // موجب = موسم أكثر توازنًا من مزيج 2024
  const risk = S.base - sat                // موجب = رضا أقل من 2024
  const benefitTone = benefit > 0.02 ? 'good' : benefit < -0.02 ? 'bad' : 'flat'
  const riskTone = risk > 0.02 ? 'bad' : risk < -0.02 ? 'good' : 'flat'

  const story =
    p < 25 ? { t: 'تقليل الأسواق الدولية', b: `الرضا يرتفع إلى ${sat.toFixed(2)}، لكن الطلب يتكدس في ${peakMonth}: أعلى شهر يساوي ${fmt(gap, 2)} ضعف أدنى شهر. ضغط على السعة صيفًا، ونزل فارغة شتاءً.` }
    : p <= 72 ? { t: 'زيادة الأسواق الدولية', b: `الموسم يتوازن: الفجوة بين أعلى شهر وأدناه تنخفض إلى ${fmt(gap, 2)} ضعف. والثمن: متوسط الرضا ينزل إلى ${sat.toFixed(2)}، لأن الزائر الدولي أقل رضا اليوم. المخاطرة تُعالج ببرنامج تجربة الزوار الدوليين.` }
    : { t: 'تجاوز نقطة التوازن', b: `الذروة تنتقل إلى ${peakMonth}، والفجوة تعود للاتساع (${fmt(gap, 2)} ضعف)، والرضا يواصل الانخفاض إلى ${sat.toFixed(2)}. المخاطرة هنا أكبر من الفائدة.` }

  return (
    <div className="trade">
      <div className="trade-ctl">
        <div className="trade-q">
          <span className="small muted">القرار</span>
          <b>كم نوجّه من تسويقنا نحو أوروبا وآسيا؟</b>
        </div>
        <div className="trade-slider">
          <span className="small muted">أقل</span>
          <input type="range" min={0} max={100} value={p} onChange={e => setP(+e.target.value)} className="range" aria-label="حصة الزوار الدوليين" />
          <span className="small muted">أكثر</span>
        </div>
        <div className="trade-val"><span className="num">{p}%</span> من الزوار من أوروبا وآسيا</div>
        <div className="sim-presets">
          <button className={`chip ${p === 25 ? 'on' : ''}`} onClick={() => setP(25)}>اليوم (2024) · <span className="num">25%</span></button>
          <button className={`chip ${p === 70 ? 'on' : ''}`} onClick={() => setP(70)}>نقطة التوازن · <span className="num">70%</span></button>
        </div>
      </div>

      <div className="trade-meters">
        <Meter label="الفائدة · توازن الموسم" tone={benefitTone}
          value={`${fmt(gap, 2)}×`} sub="أعلى شهر ÷ أدنى شهر"
          note={benefitTone === 'good' ? 'الطلب يتوزع على السنة' : benefitTone === 'bad' ? 'الذروة أحد من اليوم' : 'مثل اليوم'}
          fill={Math.max(0, Math.min(1, (2.2 - gap) / 1.0))} />
        <Meter label="المخاطرة · رضا الزوار" tone={riskTone}
          value={sat.toFixed(2)} sub={`من 5 · عند مزيج اليوم ${S.base}`}
          note={riskTone === 'bad' ? 'أقل من مستوى اليوم' : riskTone === 'good' ? 'أعلى من مستوى اليوم' : 'مثل اليوم'}
          fill={Math.max(0, Math.min(1, (S.base + 0.3 - sat) / 0.6))} risk />
      </div>

      <div className="trade-chart">
        <Profile now={prof} base={base} />
      </div>

      <AnimatePresence mode="wait">
        <motion.div key={story.t} className="trade-story" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.35, ease: quintOut }}>
          <b>{story.t}</b>
          <p>{story.b}</p>
        </motion.div>
      </AnimatePresence>
      <p className="small muted" style={{ margin: '14px 0 0' }}>سيناريو تعليمي يجمع تمرينين: ملامح الوصول الشهري لكل سوق، ودرجات الرضا لكل فئة في 2025.</p>
    </div>
  )
}

function Meter({ label, value, sub, note, tone, fill, risk = false }: { label: string; value: string; sub: string; note: string; tone: 'good' | 'bad' | 'flat'; fill: number; risk?: boolean }) {
  return (
    <div className={`meter ${tone}`}>
      <div className="meter-top"><span>{label}</span><span className={`meter-badge ${tone}`}>{tone === 'good' ? '▲' : tone === 'bad' ? '▼' : '●'} {note}</span></div>
      <div className="meter-v num">{value}</div>
      <div className="small muted">{sub}</div>
      <div className="meter-bar"><motion.i animate={{ width: `${fill * 100}%` }} transition={{ duration: 0.4, ease: quintOut }} style={{ background: risk ? (tone === 'bad' ? 'var(--risk)' : 'var(--ok)') : (tone === 'bad' ? 'var(--risk)' : 'var(--ok)') }} /></div>
    </div>
  )
}

function Profile({ now, base }: { now: number[]; base: number[] }) {
  const [ref, w] = useWidth<HTMLDivElement>()
  const h = 220, m = { t: 18, r: 12, b: 26, l: 12 }
  const x = d3.scalePoint(d3.range(12), [m.l, w - m.r])
  const y = d3.scaleLinear([0, 0.16], [h - m.b, m.t])
  const line = d3.line<number>((_, i) => x(i)!, v => y(v)).curve(d3.curveMonotoneX)
  const area = d3.area<number>((_, i) => x(i)!, h - m.b, v => y(v)).curve(d3.curveMonotoneX)
  return (
    <div ref={ref}>
      <svg className="chart" width={w} height={h} role="img" aria-label="توزيع الزوار على أشهر السنة">
        <line x1={m.l} x2={w - m.r} y1={h - m.b} y2={h - m.b} className="baseline" />
        <path d={line(base)!} fill="none" stroke="var(--muted)" strokeDasharray="4 4" strokeWidth={1.5} />
        <motion.path animate={{ d: area(now)! }} transition={{ duration: 0.4, ease: quintOut }} fill="var(--green)" opacity={0.12} />
        <motion.path animate={{ d: line(now)! }} transition={{ duration: 0.4, ease: quintOut }} fill="none" stroke="var(--green)" strokeWidth={2.4} />
        {[0, 3, 6, 9, 11].map(i => <text key={i} x={x(i)} y={h - 8} textAnchor="middle">{MONTHS[i]}</text>)}
        <text x={w - m.r} y={12} textAnchor="end" style={{ fontSize: 11.5 }}>— — اليوم</text>
      </svg>
    </div>
  )
}
