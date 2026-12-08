import * as d3 from 'd3'
import { AnimatePresence, motion } from 'motion/react'
import { useMemo, useState } from 'react'
import { labs } from '../lib/data'
import { fmt } from '../lib/format'
import { useWidth } from '../lib/hooks'
import { quintOut } from './motion'

/*
 * أداة القرار، من بيانات أبها فقط:
 * - خط الأساس: زوار 2025 الشهريون قبل أثر الفعاليات (التطبيق 2.3، الخلية 13).
 * - أثر الفعالية: متوسط الزيادة المرصودة في أشهر الفعاليات بالسلسلة نفسها.
 * - الشكاوى: المعدل العام لمواقع أبها لكل 1,000 زائر (التطبيق 2.2، الخلية 12).
 */
type Row = { year: number; m: number; baseline: number }
const MONTHS = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر']
const WINTER = [0, 1, 2, 10, 11]

function model() {
  const s = (labs.l23.series as Row[]).filter(r => r.year === 2025).sort((a, b) => a.m - b.m)
  const base = s.map(r => r.baseline)
  const lift = d3.mean(labs.l23.event_months as { excess: number }[], e => e.excess)! / 100
  const rate = labs.l22.overall_rate as number
  const order = [...WINTER].sort((a, b) => base[a] - base[b])
  return { base, lift, rate, order, annual: d3.sum(base) }
}

export function TradeOff() {
  const M = useMemo(model, [])
  const [k, setK] = useState(0)
  const chosen = M.order.slice(0, k)
  const series = M.base.map((v, i) => chosen.includes(i) ? v * (1 + M.lift) : v)
  const extra = d3.sum(series) - M.annual
  const extraComplaints = extra * M.rate / 1000
  const loadPct = extra / M.annual * 100
  const gap0 = d3.max(M.base)! / d3.min(M.base)!
  const gap = d3.max(series)! / d3.min(series)!

  const benefitTone = k === 0 ? 'flat' : 'good'
  const riskTone = loadPct <= 0.01 ? 'flat' : loadPct < 5 ? 'good' : loadPct < 9 ? 'warn' : 'bad'
  const riskWord = { flat: 'لا تغيير', good: 'منخفضة', warn: 'متوسطة', bad: 'مرتفعة' }[riskTone]

  const story =
    k === 0 ? { t: 'بدون فعاليات شتوية', b: `الشتاء يبقى هادئًا: أعلى شهر يساوي ${fmt(gap0, 2)} ضعف أدنى شهر، والنزل والمواقع تعمل تحت طاقتها من نوفمبر إلى مارس.` }
    : k <= 2 ? { t: `${k === 1 ? 'فعالية واحدة' : 'فعاليتان'} في ${chosen.map(i => MONTHS[i]).join(' و')}`, b: `نحو ${fmt(extra)} زائر إضافي في السنة، والفجوة بين الذروة والقاع تنخفض إلى ${fmt(gap, 2)} ضعف. الشكاوى تزيد قرابة ${fmt(extraComplaints)} شكوى، وهو عبء يمكن استيعابه.` }
    : { t: `${k} أشهر شتوية بفعاليات`, b: `الفائدة تكبر: ${fmt(extra)} زائر إضافي، والفجوة ${fmt(gap, 2)} ضعف. لكن الشكاوى ترتفع ${fmt(loadPct, 1)}% (نحو ${fmt(extraComplaints)} شكوى)، فيلزم رفع جاهزية المعالجة وتدقيق المواقع الأعلى معدلًا قبل التوسع.` }

  return (
    <div className="trade">
      <div className="trade-ctl">
        <div className="trade-q">
          <span className="small muted">القرار</span>
          <b>كم شهرًا شتويًا نضيف فيه فعالية؟</b>
        </div>
        <div className="trade-slider">
          <span className="small muted">لا شيء</span>
          <input type="range" min={0} max={5} step={1} value={k} onChange={e => setK(+e.target.value)} className="range" aria-label="عدد أشهر الفعاليات الشتوية" />
          <span className="small muted">كل الشتاء</span>
        </div>
        <div className="month-chips">
          {WINTER.slice().sort((a, b) => (a < 6 ? a + 12 : a) - (b < 6 ? b + 12 : b)).map(i => (
            <span key={i} className={`mchip ${chosen.includes(i) ? 'on' : ''}`}>{MONTHS[i]}</span>
          ))}
        </div>
      </div>

      <div className="trade-meters">
        <Meter label="الفائدة · زوار إضافيون" tone={benefitTone}
          value={k ? `+${fmt(extra)}` : '0'} sub={`في السنة · الفجوة بين الذروة والقاع ${fmt(gap, 2)}×`}
          note={k ? 'الطلب يتوزع على السنة' : 'لا تغيير'}
          fill={Math.min(1, extra / (M.annual * 0.12))} />
        <Meter label="المخاطرة · عبء الشكاوى" tone={riskTone}
          value={k ? `+${fmt(extraComplaints)}` : '0'} sub={`شكوى في السنة · +${fmt(loadPct, 1)}% بمعدل ${M.rate} لكل 1,000 زائر`}
          note={`المخاطرة ${riskWord}`}
          fill={Math.min(1, loadPct / 12)} />
      </div>

      <div className="trade-chart"><Profile now={series} base={M.base} chosen={chosen} /></div>

      <AnimatePresence mode="wait">
        <motion.div key={k} className="trade-story" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.3, ease: quintOut }}>
          <b>{story.t}</b>
          <p>{story.b}</p>
        </motion.div>
      </AnimatePresence>
      <p className="small muted" style={{ margin: '14px 0 0', textAlign: 'justify' }}>
        سيناريو من بيانات أبها التدريبية: أثر الفعالية = متوسط الزيادة المرصودة في أشهر الفعاليات ({fmt(M.lift * 100)}%)، ومعدل الشكاوى ثابت. حدود المخاطرة (5% و9%) للتوضيح.
      </p>
    </div>
  )
}

function Meter({ label, value, sub, note, tone, fill }: { label: string; value: string; sub: string; note: string; tone: 'good' | 'warn' | 'bad' | 'flat'; fill: number }) {
  const c = { good: 'var(--ok)', warn: 'var(--warn)', bad: 'var(--risk)', flat: 'var(--hair)' }[tone]
  return (
    <div className={`meter ${tone}`}>
      <div className="meter-top"><span>{label}</span><span className={`meter-badge ${tone}`}>{tone === 'bad' ? '▲ ' : tone === 'good' ? '● ' : tone === 'warn' ? '▲ ' : ''}{note}</span></div>
      <div className="meter-v num">{value}</div>
      <div className="small muted">{sub}</div>
      <div className="meter-bar"><motion.i animate={{ width: `${fill * 100}%`, background: c }} transition={{ duration: 0.4, ease: quintOut }} /></div>
    </div>
  )
}

function Profile({ now, base, chosen }: { now: number[]; base: number[]; chosen: number[] }) {
  const [ref, w] = useWidth<HTMLDivElement>()
  const h = 230, m = { t: 22, r: 14, b: 26, l: 40 }
  const x = d3.scalePoint(d3.range(12), [m.l, w - m.r])
  const y = d3.scaleLinear([0, 140000], [h - m.b, m.t])
  const line = d3.line<number>((_, i) => x(i)!, v => y(v)).curve(d3.curveMonotoneX)
  const area = d3.area<number>((_, i) => x(i)!, h - m.b, v => y(v)).curve(d3.curveMonotoneX)
  return (
    <div ref={ref}>
      <svg className="chart" width={w} height={h} role="img" aria-label="زوار أبها الشهريون في 2025 مع الفعاليات المقترحة">
        <g className="grid">{[50000, 100000].map(v => <line key={v} x1={m.l} x2={w - m.r} y1={y(v)} y2={y(v)} />)}</g>
        {[0, 50000, 100000].map(v => <text key={v} x={m.l - 8} y={y(v) + 4} textAnchor="end" className="num">{v / 1000}k</text>)}
        <line x1={m.l} x2={w - m.r} y1={h - m.b} y2={h - m.b} className="baseline" />
        <motion.path animate={{ d: area(now)! }} transition={{ duration: 0.45, ease: quintOut }} fill="var(--green)" opacity={0.12} />
        <path d={line(base)!} fill="none" stroke="var(--muted)" strokeDasharray="4 4" strokeWidth={1.5} />
        <motion.path animate={{ d: line(now)! }} transition={{ duration: 0.45, ease: quintOut }} fill="none" stroke="var(--green)" strokeWidth={2.4} />
        {chosen.map(i => <motion.circle key={i} cx={x(i)} cy={y(now[i])} r={5} fill="var(--sand)" stroke="var(--card)" strokeWidth={2} initial={{ scale: 0 }} animate={{ scale: 1 }} />)}
        {d3.range(12).map(i => <text key={i} x={x(i)} y={h - 8} textAnchor="middle" style={{ fontSize: 11, fill: chosen.includes(i) ? 'var(--ink)' : undefined, fontWeight: chosen.includes(i) ? 700 : 400 }}>{MONTHS[i].slice(0, 3)}</text>)}
        <text x={w - m.r} y={12} textAnchor="end" style={{ fontSize: 11.5 }}>الخط المنقط: بدون فعاليات · زوار 2025</text>
      </svg>
    </div>
  )
}
