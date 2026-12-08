/*
 * الرسوم البيانية: SVG مرسوم بـ React ومقاييس D3.
 * قواعد ثابتة: محور واحد لكل رسم، محور الزمن من اليسار إلى اليمين، تسميات عربية،
 * علامات رفيعة، تسميات مباشرة انتقائية، طبقة تلميح لكل علامة، ونسخة جدولية لكل رسم.
 */
import * as d3 from 'd3'
import { motion } from 'motion/react'
import { labs } from '../lib/data'
import { fmt, signed } from '../lib/format'
import { useSeen, useWidth } from '../lib/hooks'
import { DrawPath, backOut, cubicInOut, quintOut } from '../components/motion'
import { Table, tipProps, useTip } from '../components/ui'

const S = { s1: 'var(--s1)', s2: 'var(--s2)', s3: 'var(--s3)', s4: 'var(--s4)' }
const C = { ink: 'var(--ink)', muted: 'var(--muted)', green: 'var(--green)', sand: 'var(--sand)', clay: 'var(--clay)', soft: 'var(--sage-soft)', hair: 'var(--hair-2)' }

function useBox(h: number) {
  const [ref, w] = useWidth<HTMLDivElement>()
  const [seenRef, seen] = useSeen<HTMLDivElement>('-8% 0px')
  return { ref, w, h, seenRef, seen }
}

/* ======================================================================= */
/* 1. المؤشر الموسمي (E01)                                                  */
/* ======================================================================= */
export function SeasonalIndex({ focus = 'all', height = 300 }: { focus?: 'all' | 'summer' | 'winter'; height?: number }) {
  const L = labs.l23
  const data = L.seasonal_index as { month: string; index: number }[]
  const { ref, w, h, seenRef, seen } = useBox(height)
  const tip = useTip()
  const m = { t: 28, r: 8, b: 30, l: 34 }
  const x = d3.scaleBand(data.map(d => d.month), [m.l, w - m.r]).padding(0.28)
  const y = d3.scaleLinear([0, 1.6], [h - m.b, m.t])
  const isFocus = (i: number) => focus === 'all' || (focus === 'summer' ? i >= 5 && i <= 7 : i <= 1 || i === 11)
  return (
    <div ref={seenRef}><div ref={ref}>
      <svg className="chart" width={w} height={h} role="img" aria-label="المؤشر الموسمي للزيارات حسب الشهر">
        <g className="grid">{[0.5, 1.5].map(v => <line key={v} x1={m.l} x2={w - m.r} y1={y(v)} y2={y(v)} />)}</g>
        {[0, 0.5, 1, 1.5].map(v => <text key={v} x={m.l - 8} y={y(v) + 4} textAnchor="end" className="num">{v.toFixed(1)}</text>)}
        {data.map((d, i) => {
          const up = d.index >= 1
          const bw = x.bandwidth()
          return (
            <g key={d.month} {...tipProps(tip, <><div className="tt-k">{d.month} 2023</div>المؤشر <b>{d.index.toFixed(2)}</b><div className="tt-k">{up ? 'فوق' : 'دون'} متوسط الشهر بـ {fmt(Math.abs(d.index - 1) * 100)}%</div></>)}>
              <rect className="hit" x={x(d.month)! - 3} y={m.t} width={bw + 6} height={h - m.t - m.b} />
              <motion.rect x={x(d.month)} width={bw} rx={3}
                fill={up ? C.green : C.sand} opacity={isFocus(i) ? 1 : 0.28}
                initial={{ y: y(0), height: 0 }}
                animate={seen ? { y: y(d.index), height: y(0) - y(d.index) } : {}}
                transition={{ duration: 0.5, delay: 0.15 + 0.06 * i, ease: backOut(1.6) }} />
              {(d.index === L.peak_index || d.index === L.low_index) && (
                <motion.text x={x(d.month)! + bw / 2} y={y(d.index) - 8} textAnchor="middle" className="value"
                  initial={{ opacity: 0 }} animate={seen ? { opacity: 1 } : {}} transition={{ delay: 1.2 }}>{d.index.toFixed(2)}</motion.text>
              )}
              <text x={x(d.month)! + bw / 2} y={h - 10} textAnchor="middle" style={{ fontSize: w < 520 ? 10 : 12 }}>{w < 520 ? d.month.slice(0, 3) : d.month}</text>
            </g>
          )
        })}
        <line x1={m.l} x2={w - m.r} y1={y(1)} y2={y(1)} stroke={C.clay} strokeWidth={1.2} strokeDasharray="4 4" />
        <text x={w - m.r} y={y(1) - 6} textAnchor="end" style={{ fill: 'var(--clay)', fontSize: 11.5 }}>متوسط الشهر = 1</text>
      </svg>
    </div></div>
  )
}
export const SeasonalTable = () => <Table cols={['الشهر', 'المؤشر الموسمي']} rows={(labs.l23.seasonal_index as { month: string; index: number }[]).map(d => [d.month, d.index.toFixed(2)])} />

/* ======================================================================= */
/* 2. الزوار مقابل خط الأساس (E02)                                          */
/* ======================================================================= */
export function VisitorsLine({ showBaseline = true, showEvents = true, height = 320 }: { showBaseline?: boolean; showEvents?: boolean; height?: number }) {
  const s = labs.l23.series as { month: string; visitors: number; baseline: number; excess: number }[]
  const { ref, w, h, seenRef, seen } = useBox(height)
  const tip = useTip()
  const m = { t: 34, r: 16, b: 30, l: 44 }
  const x = d3.scaleLinear([0, s.length - 1], [m.l, w - m.r])
  const y = d3.scaleLinear([0, 120000], [h - m.b, m.t])
  const line = (k: 'visitors' | 'baseline') => d3.line<typeof s[0]>((_, i) => x(i), d => y(d[k])).curve(d3.curveMonotoneX)(s)!
  const ev = s.map((d, i) => ({ ...d, i })).filter(d => d.excess > 10)
  return (
    <div ref={seenRef}><div ref={ref}>
      <svg className="chart" width={w} height={h} role="img" aria-label="الزوار الشهريون مقابل خط الأساس الموسمي 2023-2025">
        <g className="grid">{[30000, 60000, 90000, 120000].map(v => <line key={v} x1={m.l} x2={w - m.r} y1={y(v)} y2={y(v)} />)}</g>
        {[0, 30000, 60000, 90000, 120000].map(v => <text key={v} x={m.l - 8} y={y(v) + 4} textAnchor="end" className="num">{fmt(v / 1000)}k</text>)}
        {[0, 12, 24].map(i => <text key={i} x={x(i)} y={h - 10} textAnchor="start" className="num">{s[i].month.slice(0, 4)}</text>)}
        {[12, 24].map(i => <line key={i} x1={x(i) - 0.5} x2={x(i) - 0.5} y1={m.t} y2={h - m.b} stroke="var(--hair)" />)}
        {showBaseline && <DrawPath d={line('baseline')} stroke="var(--sand)" width={1.6} dash="5 5" play={seen} delay={0.6} />}
        <DrawPath d={line('visitors')} stroke="var(--green)" width={2.2} play={seen} />
        {showEvents && ev.map((d, j) => (
          <motion.g key={d.month} initial={{ opacity: 0, scale: 0.6 }} animate={seen ? { opacity: 1, scale: 1 } : {}} transition={{ delay: 2 + j * 0.15, ease: backOut(2.5) }} style={{ transformOrigin: `${x(d.i)}px ${y(d.visitors)}px` }}>
            <circle cx={x(d.i)} cy={y(d.visitors)} r={5} fill="var(--clay)" stroke="var(--card)" strokeWidth={2} />
            <text x={x(d.i)} y={y(d.visitors) - 12} textAnchor="middle" className="value" style={{ fill: 'var(--clay)' }}>+{fmt(d.excess)}%</text>
          </motion.g>
        ))}
        {s.map((d, i) => (
          <rect key={d.month} className="hit" x={x(i) - (w - m.l - m.r) / s.length / 2} y={m.t} width={(w - m.l - m.r) / s.length} height={h - m.t - m.b}
            {...tipProps(tip, <><div className="tt-k">{d.month}</div>الزوار <b>{fmt(d.visitors)}</b><br />المتوقع <b>{fmt(d.baseline)}</b><div className="tt-k">{d.excess > 0 ? `فوق المتوقع ${fmt(d.excess, 1)}%` : 'ضمن خط الأساس'}</div></>)} />
        ))}
      </svg>
    </div></div>
  )
}
export const VisitorsTable = () => <Table cols={['الشهر', 'الزوار', 'خط الأساس', 'فوق المتوقع %']} rows={(labs.l23.series as { month: string; visitors: number; baseline: number; excess: number }[]).map(d => [d.month, fmt(d.visitors), fmt(d.baseline), fmt(d.excess, 1)])} />

/* ======================================================================= */
/* 3. كثافة الإشغال حسب التذاكر + الوسيط (E03 · E04)                        */
/* ======================================================================= */
export function OccupancyHeat({ showMedian = true, height = 340 }: { showMedian?: boolean; height?: number }) {
  const L = labs.l21
  const { x_bins, y_bins, counts } = L.heat as { x_bins: number[]; y_bins: number[]; counts: number[][] }
  const med = L.band_medians as { band: string; median: number; n: number }[]
  const { ref, w, h, seenRef, seen } = useBox(height)
  const tip = useTip()
  const m = { t: 12, r: 12, b: 40, l: 44 }
  const x = d3.scaleLinear([100, 900], [m.l, w - m.r])
  const y = d3.scaleLinear([0, 100], [h - m.b, m.t])
  const max = d3.max(counts.flat())!
  const col = d3.scaleSequential(d3.interpolateRgb('#EEF3EF', '#133F31')).domain([0, max])
  const centers = med.map((_, i) => (x_bins[i] + x_bins[i + 1]) / 2)
  const medLine = d3.line<number>((c, i) => x(centers[i]) + 0 * c, (_, i) => y(med[i].median))(centers)!
  return (
    <div ref={seenRef}><div ref={ref}>
      <svg className="chart" width={w} height={h} role="img" aria-label="كثافة سجلات النزل حسب مبيعات التذاكر ونسبة الإشغال">
        {counts.map((row, i) => row.map((c, j) => (
          <motion.rect key={`${i}-${j}`} x={x(x_bins[i]) + 1} y={y(y_bins[j + 1]) + 1} width={x(x_bins[i + 1]) - x(x_bins[i]) - 2} height={y(y_bins[j]) - y(y_bins[j + 1]) - 2} rx={2}
            fill={c ? col(c) : 'var(--paper-2)'}
            initial={{ opacity: 0 }} animate={seen ? { opacity: 1 } : {}} transition={{ duration: 0.4, delay: 0.1 + i * 0.07 + j * 0.02 }}
            {...tipProps(tip, <><div className="tt-k">تذاكر {x_bins[i]}–{x_bins[i + 1]} · إشغال {y_bins[j]}–{y_bins[j + 1]}%</div><b>{fmt(c)}</b> سجل نزل-يوم</>)} />
        )))}
        {[0, 25, 50, 75, 100].map(v => <text key={v} x={m.l - 8} y={y(v) + 4} textAnchor="end" className="num">{v}%</text>)}
        {x_bins.map(v => <text key={v} x={x(v)} y={h - m.b + 16} textAnchor="middle" className="num">{v}</text>)}
        <text x={(m.l + w - m.r) / 2} y={h - 4} textAnchor="middle">تذاكر الأنشطة المباعة يوميًا ←</text>
        {showMedian && <>
          <DrawPath d={medLine} stroke="var(--sand)" width={2.5} play={seen} delay={0.6} />
          {med.map((d, i) => (
            <motion.circle key={d.band} cx={x(centers[i])} cy={y(d.median)} r={4.5} fill="var(--sand)" stroke="#fff" strokeWidth={2}
              initial={{ scale: 0 }} animate={seen ? { scale: 1 } : {}} transition={{ delay: 1 + i * 0.12, ease: backOut(2.5) }}
              {...tipProps(tip, <><div className="tt-k">فئة التذاكر {d.band}</div>وسيط الإشغال <b>{d.median}%</b><div className="tt-k">{fmt(d.n)} سجل</div></>)} />
          ))}
        </>}
      </svg>
    </div></div>
  )
}
export const OccupancyTable = () => <Table cols={['فئة التذاكر اليومية', 'وسيط الإشغال %', 'عدد السجلات']} rows={(labs.l21.band_medians as { band: string; median: number; n: number }[]).map(d => [d.band, d.median, fmt(d.n)])} />

/* ======================================================================= */
/* 4. الترتيب بالعدد مقابل الترتيب بالمعدل (E05)                             */
/* ======================================================================= */
export function RankShift({ highlight = ['مزارع المدرجات', 'مسار الوادي', 'تلفريك أبها'], height = 380 }: { highlight?: string[]; height?: number }) {
  const sites = labs.l22.sites as { site: string; complaints: number; visitors: number; rate: number; rank_count: number; rank_rate: number }[]
  const { ref, w, h, seenRef, seen } = useBox(height)
  const tip = useTip()
  const m = { t: 44, b: 10 }
  const colW = Math.min(170, w * 0.34)
  const xR = w - colW, xL = colW
  const y = (r: number) => m.t + (r - 1) * ((h - m.t - m.b) / sites.length) + 14
  const colorOf = (s: string) => (s === 'مزارع المدرجات' ? S.s2 : s === 'مسار الوادي' ? S.s4 : s === 'تلفريك أبها' ? S.s3 : 'var(--muted)')
  return (
    <div ref={seenRef}><div ref={ref}>
      <svg className="chart" width={w} height={h} role="img" aria-label="ترتيب المواقع حسب عدد الشكاوى مقابل ترتيبها حسب المعدل">
        <text x={w} y={16} textAnchor="end" className="label" style={{ fontWeight: 700 }}>الترتيب حسب العدد</text>
        <text x={w} y={32} textAnchor="end" style={{ fontSize: 11.5 }}>عبء المعالجة</text>
        <text x={0} y={16} textAnchor="start" className="label" style={{ fontWeight: 700 }}>الترتيب حسب المعدل</text>
        <text x={0} y={32} textAnchor="start" style={{ fontSize: 11.5 }}>لكل 1,000 زائر · تجربة الزائر</text>
        {sites.map((d, i) => {
          const on = highlight.includes(d.site)
          const c = on ? colorOf(d.site) : 'var(--hair)'
          const tipHtml = <><div className="tt-k">{d.site}</div><b>{fmt(d.complaints)}</b> شكوى من <b>{fmt(d.visitors)}</b> زائر<br />المعدل <b>{d.rate}</b> لكل 1,000<div className="tt-k">المرتبة {d.rank_count} بالعدد · {d.rank_rate} بالمعدل</div></>
          return (
            <g key={d.site} {...tipProps(tip, tipHtml)} style={{ cursor: 'default' }}>
              <motion.path d={`M${xR - 8},${y(d.rank_count)} C${w / 2},${y(d.rank_count)} ${w / 2},${y(d.rank_rate)} ${xL + 8},${y(d.rank_rate)}`}
                fill="none" stroke={c} strokeWidth={on ? 2.5 : 1.2}
                initial={{ pathLength: 0 }} animate={seen ? { pathLength: 1 } : {}} transition={{ duration: 1.1, delay: 0.3 + i * 0.06, ease: cubicInOut }} />
              <text x={xR} y={y(d.rank_count) + 4} textAnchor="start" className="label" style={{ fontWeight: on ? 700 : 400, fill: on ? 'var(--ink)' : 'var(--muted)' }}>
                <tspan className="num" style={{ fill: 'var(--muted)' }}>{d.rank_count}</tspan>  {d.site} <tspan className="value" style={{ fill: 'var(--muted)', fontWeight: 400 }}>{fmt(d.complaints)}</tspan>
              </text>
              <text x={xL} y={y(d.rank_rate) + 4} textAnchor="end" className="label" style={{ fontWeight: on ? 700 : 400, fill: on ? 'var(--ink)' : 'var(--muted)' }}>
                {d.site} <tspan className="value" style={{ fill: on ? colorOf(d.site) : 'var(--muted)' }}>{d.rate}</tspan>
              </text>
              <rect className="hit" x={0} y={y(d.rank_rate) - 12} width={xL} height={22} />
              <rect className="hit" x={xR} y={y(d.rank_count) - 12} width={colW} height={22} />
            </g>
          )
        })}
      </svg>
    </div></div>
  )
}
export const ComplaintsTable = () => <Table cols={['الموقع', 'الشكاوى', 'الزوار', 'لكل 1,000 زائر', 'ترتيب العدد', 'ترتيب المعدل']}
  rows={(labs.l22.sites as { site: string; complaints: number; visitors: number; rate: number; rank_count: number; rank_rate: number }[]).map(d => [d.site, fmt(d.complaints), fmt(d.visitors), d.rate, d.rank_count, d.rank_rate])} />

/* ======================================================================= */
/* 5. مفارقة سيمبسون في الرضا (E07)                                         */
/* ======================================================================= */
const SEG_C: Record<string, string> = { 'عسير': S.s1, 'دول الخليج': S.s2, 'أوروبا': S.s3, 'آسيا': S.s4 }
export function Simpson({ step = 2, height = 360 }: { step?: number; height?: number }) {
  const L = labs.l24
  const seg = L.segments as { origin: string; s2024: number; s2025: number; n2024: number; n2025: number; share2024: number; share2025: number }[]
  const { ref, w, h, seenRef, seen } = useBox(height)
  const tip = useTip()
  const m = { t: 22, r: 120, b: 34, l: 120 }
  const x0 = m.l, x1 = w - m.r
  const y = d3.scaleLinear([3.6, 4.7], [h - m.b, m.t])
  const showOverall = step >= 1
  return (
    <div ref={seenRef}><div ref={ref}>
      <svg className="chart" width={w} height={h} role="img" aria-label="رضا الزوار 2024 و2025 حسب منطقة القدوم والمتوسط العام">
        <text x={x0} y={h - 8} textAnchor="middle" className="num label">2024</text>
        <text x={x1} y={h - 8} textAnchor="middle" className="num label">2025</text>
        <line x1={x0} x2={x0} y1={m.t} y2={h - m.b} stroke="var(--hair)" />
        <line x1={x1} x2={x1} y1={m.t} y2={h - m.b} stroke="var(--hair)" />
        {seg.map((d, i) => {
          const c = SEG_C[d.origin]
          return (
            <g key={d.origin} opacity={step >= 2 && showOverall ? 0.55 : 1} {...tipProps(tip, <><div className="tt-k">{d.origin}</div>{d.s2024} ← {d.s2025}<div className="tt-k">حصة المستجيبين {d.share2024}% ← {d.share2025}%</div></>)}>
              <motion.line x1={x0} y1={y(d.s2024)} stroke={c} strokeWidth={2} initial={{ x2: x0, y2: y(d.s2024) }} animate={seen ? { x2: x1, y2: y(d.s2025) } : {}} transition={{ duration: 1.1, delay: 0.2 + i * 0.12, ease: cubicInOut }} />
              <circle cx={x0} cy={y(d.s2024)} r={4 + d.share2024 / 10} fill={c} stroke="var(--card)" strokeWidth={2} />
              <motion.circle cx={x1} cy={y(d.s2025)} fill={c} stroke="var(--card)" strokeWidth={2} initial={{ r: 0 }} animate={seen ? { r: 4 + d.share2025 / 10 } : {}} transition={{ delay: 1.2 + i * 0.12, ease: backOut(2.5) }} />
              <text x={x0 - 14 - d.share2024 / 10} y={y(d.s2024) + 4} textAnchor="end" className="label">{d.origin} <tspan className="value">{d.s2024.toFixed(1)}</tspan></text>
              <text x={x1 + 14 + d.share2025 / 10} y={y(d.s2025) + 4} textAnchor="start" className="label"><tspan className="value">{d.s2025.toFixed(1)}</tspan> {d.origin}</text>
            </g>
          )
        })}
        {showOverall && (
          <g {...tipProps(tip, <><div className="tt-k">المتوسط العام المرجح</div>{L.overall2024} ← {L.overall2025}<div className="tt-k">بمزيج 2024: {L.overall2025_at_2024_mix}</div></>)}>
            <motion.line x1={x0} y1={y(L.overall2024)} stroke="var(--ink)" strokeWidth={4} strokeLinecap="round" initial={{ x2: x0, y2: y(L.overall2024) }} animate={seen ? { x2: x1, y2: y(L.overall2025) } : {}} transition={{ duration: 1.2, delay: 1.6, ease: cubicInOut }} />
            <rect x={x0 + 6} y={y(L.overall2024) + 12} width={44} height={24} rx={12} fill="var(--ink)" />
            <text x={x0 + 28} y={y(L.overall2024) + 29} textAnchor="middle" style={{ fill: 'var(--paper)', fontWeight: 700 }} className="num">{L.overall2024.toFixed(2)}</text>
            <motion.g initial={{ opacity: 0 }} animate={seen ? { opacity: 1 } : {}} transition={{ delay: 2.8 }}>
              <rect x={x1} y={y(L.overall2025) - 13} width={44} height={24} rx={12} fill="var(--clay)" />
              <text x={x1 + 22} y={y(L.overall2025) + 4} textAnchor="middle" style={{ fill: '#fff', fontWeight: 700 }} className="num">{L.overall2025.toFixed(2)}</text>
              <text x={x1 + 52} y={y(L.overall2025) + 4} textAnchor="start" className="label" style={{ fontWeight: 700 }}>المتوسط العام</text>
            </motion.g>
            {step >= 3 && (
              <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                <line x1={x1 - 6} x2={x1 + 6} y1={y(L.overall2025_at_2024_mix)} y2={y(L.overall2025_at_2024_mix)} stroke="var(--ink)" strokeWidth={2} />
                <text x={x1 - 10} y={y(L.overall2025_at_2024_mix) + 18} textAnchor="end" style={{ fontSize: 11.5, fill: 'var(--ink-2)' }}>بمزيج 2024: <tspan className="value">{L.overall2025_at_2024_mix}</tspan></text>
              </motion.g>
            )}
          </g>
        )}
      </svg>
    </div></div>
  )
}
export function MixBars() {
  const seg = labs.l24.segments as { origin: string; share2024: number; share2025: number }[]
  const [ref, w] = useWidth<HTMLDivElement>()
  const [sref, seen] = useSeen<HTMLDivElement>()
  const tip = useTip()
  const bar = (k: 'share2024' | 'share2025', yy: number, label: string) => {
    let acc = 0
    return (
      <g>
        <text x={w} y={yy + 15} textAnchor="end" className="num label">{label}</text>
        {seg.map((d, i) => {
          const x0 = acc; acc += d[k]
          const sx = (v: number) => (w - 48) * (1 - v / 100)
          return (
            <motion.g key={d.origin} initial={{ opacity: 0 }} animate={seen ? { opacity: 1 } : {}} transition={{ delay: 0.15 + 0.12 * i }} {...tipProps(tip, <>{d.origin}: <b>{d[k]}%</b> من المستجيبين</>)}>
              <rect x={sx(acc) + 1} y={yy} width={Math.max(0, sx(x0) - sx(acc) - 2)} height={22} rx={2} fill={SEG_C[d.origin]} />
              {d[k] >= 12 && <text x={(sx(acc) + sx(x0)) / 2} y={yy + 15} textAnchor="middle" style={{ fill: '#fff', fontSize: 11.5, fontWeight: 700 }}>{d.origin} {d[k]}%</text>}
            </motion.g>
          )
        })}
      </g>
    )
  }
  return <div ref={sref}><div ref={ref}><svg className="chart" width={w} height={64} role="img" aria-label="حصة المستجيبين حسب منطقة القدوم">{bar('share2024', 2, '2024')}{bar('share2025', 36, '2025')}</svg></div></div>
}
export const SimpsonTable = () => <Table cols={['منطقة القدوم', 'رضا 2024', 'رضا 2025', 'مستجيبو 2024', 'مستجيبو 2025']}
  rows={[...(labs.l24.segments as { origin: string; s2024: number; s2025: number; n2024: number; n2025: number }[]).map(d => [d.origin, d.s2024, d.s2025, d.n2024, d.n2025]),
    ['المتوسط العام المرجح', labs.l24.overall2024, labs.l24.overall2025, 1000, 1000]]} />

/* ======================================================================= */
/* 6. الأسواق: small multiples شهرية (E09)                                  */
/* ======================================================================= */
const MKT_C: Record<string, string> = { 'منطقة تلال': S.s1, 'المناطق الأخرى': 'var(--muted)', 'دول الخليج': S.s2, 'آسيا': S.s4, 'أوروبا': S.s3 }
export function MarketsMultiples({ shared = true, height = 190 }: { shared?: boolean; height?: number }) {
  const M = labs.l3m
  const series = M.monthly as { market: string; values: number[] }[]
  const months = M.months as string[]
  const [ref, w] = useWidth<HTMLDivElement>()
  const [sref, seen] = useSeen<HTMLDivElement>()
  const tip = useTip()
  const cols = w < 640 ? 2 : 5
  const pw = (w - (cols - 1) * 14) / cols
  const m = { t: 30, r: 6, b: 22, l: 6 }
  return (
    <div ref={sref}><div ref={ref} style={{ display: 'grid', gridTemplateColumns: `repeat(${cols}, 1fr)`, gap: 14 }}>
      {series.map((s, si) => {
        const max = shared ? 55000 : d3.max(s.values)! * 1.15
        const x = d3.scaleLinear([0, 11], [m.l, pw - m.r])
        const y = d3.scaleLinear([0, max], [height - m.b, m.t])
        const area = d3.area<number>((_, i) => x(i), y(0), v => y(v)).curve(d3.curveMonotoneX)(s.values)!
        const line = d3.line<number>((_, i) => x(i), v => y(v)).curve(d3.curveMonotoneX)(s.values)!
        const pk = s.values.indexOf(Math.max(...s.values))
        const c = MKT_C[s.market]
        return (
          <svg key={s.market} className="chart" width={pw} height={height} role="img" aria-label={`الوصول الشهري: ${s.market}`}>
            <text x={pw} y={14} textAnchor="end" className="label" style={{ fontWeight: 700 }}>{s.market}</text>
            <line x1={m.l} x2={pw - m.r} y1={y(0)} y2={y(0)} className="baseline" />
            <motion.path d={area} fill={c} initial={{ opacity: 0 }} animate={seen ? { opacity: 0.12 } : {}} transition={{ delay: 0.8 + si * 0.1 }} />
            <DrawPath d={line} stroke={c} width={2} play={seen} delay={si * 0.12} />
            <motion.circle cx={x(pk)} cy={y(s.values[pk])} r={4} fill={c} stroke="var(--card)" strokeWidth={2} initial={{ scale: 0 }} animate={seen ? { scale: 1 } : {}} transition={{ delay: 1.9 + si * 0.12 }} />
            <text x={x(pk)} y={y(s.values[pk]) - 9} textAnchor="middle" className="value" style={{ fontSize: 11.5 }}>{fmt(s.values[pk] / 1000, 1)}k</text>
            <text x={m.l} y={height - 6} textAnchor="start" style={{ fontSize: 10.5 }}>{months[0]}</text>
            <text x={pw - m.r} y={height - 6} textAnchor="end" style={{ fontSize: 10.5 }}>{months[11]}</text>
            {s.values.map((v, i) => <rect key={i} className="hit" x={x(i) - pw / 24} y={m.t} width={pw / 12} height={height - m.t - m.b}
              {...tipProps(tip, <><div className="tt-k">{s.market} · {months[i]}</div><b>{fmt(v)}</b> زائر</>)} />)}
          </svg>
        )
      })}
    </div></div>
  )
}
export const MarketsTable = () => {
  const M = labs.l3m
  return <Table cols={['السوق', ...(M.months as string[])]} rows={(M.monthly as { market: string; values: number[] }[]).map(s => [s.market, ...s.values.map(v => fmt(v))])} />
}

/* ======================================================================= */
/* 7. الأسواق سنويًا (E08)                                                  */
/* ======================================================================= */
const YR_C: Record<string, string> = { 'تلال': S.s1, 'الخليج': S.s2, 'أوروبا': S.s3, 'آسيا': S.s4 }
export function MarketsYearly({ height = 300 }: { height?: number }) {
  const ys = labs.l3m.yearly as { market: string; values: number[]; change_pct: number }[]
  const { ref, w, h, seenRef, seen } = useBox(height)
  const tip = useTip()
  const m = { t: 16, r: 150, b: 28, l: 40 }
  const x = d3.scalePoint([2023, 2024, 2025].map(String), [m.l, w - m.r])
  const y = d3.scaleLinear([0, 300], [h - m.b, m.t])
  const ly = dodge(ys.map(s => y(s.values[2]) + 4), 17)
  return (
    <div ref={seenRef}><div ref={ref}>
      <svg className="chart" width={w} height={h} role="img" aria-label="الزوار السنويون حسب منطقة القدوم">
        <g className="grid">{[100, 200, 300].map(v => <line key={v} x1={m.l} x2={w - m.r} y1={y(v)} y2={y(v)} />)}</g>
        {[0, 100, 200, 300].map(v => <text key={v} x={m.l - 8} y={y(v) + 4} textAnchor="end" className="num">{v}k</text>)}
        <line x1={m.l} x2={w - m.r} y1={y(0)} y2={y(0)} className="baseline" />
        {['2023', '2024', '2025'].map(t => <text key={t} x={x(t)} y={h - 8} textAnchor="middle" className="num">{t}</text>)}
        {ys.map((s, i) => {
          const d = d3.line<number>((_, j) => x(String(2023 + j))!, v => y(v))(s.values)!
          const c = YR_C[s.market]
          return (
            <g key={s.market}>
              <DrawPath d={d} stroke={c} width={2.4} play={seen} delay={i * 0.15} />
              {s.values.map((v, j) => (
                <motion.circle key={j} cx={x(String(2023 + j))} cy={y(v)} r={4.5} fill={c} stroke="var(--card)" strokeWidth={2}
                  initial={{ scale: 0 }} animate={seen ? { scale: 1 } : {}} transition={{ delay: 0.6 + j * 0.5 + i * 0.1 }}
                  {...tipProps(tip, <><div className="tt-k">{s.market} · {2023 + j}</div><b>{v}</b> ألف زائر</>)} />
              ))}
              <motion.text x={w - m.r + 12} y={ly[i]} className="label" direction="rtl" textAnchor="end" initial={{ opacity: 0 }} animate={seen ? { opacity: 1 } : {}} transition={{ delay: 2 + i * 0.1 }}>
                <tspan style={{ fontWeight: 700 }}>{s.market}</tspan>{' '}
                <tspan className="value" style={{ fill: s.change_pct < 0 ? 'var(--clay)' : 'var(--ink)' }}>{signed(s.change_pct)}%</tspan>
              </motion.text>
            </g>
          )
        })}
      </svg>
    </div></div>
  )
}
export const YearlyTable = () => <Table cols={['السوق', '2023', '2024', '2025', 'التغير %']} rows={(labs.l3m.yearly as { market: string; values: number[]; change_pct: number }[]).map(s => [s.market, ...s.values.map(v => `${v} ألف`), signed(s.change_pct)])} />

/* ======================================================================= */
/* 8. مدة الإقامة (E10)                                                     */
/* ======================================================================= */
export function StayHist({ height = 240 }: { height?: number }) {
  const L = labs.l13
  const hist = L.stay_hist as { nights: number; count: number }[]
  const { ref, w, h, seenRef, seen } = useBox(height)
  const tip = useTip()
  const m = { t: 24, r: 8, b: 30, l: 8 }
  const x = d3.scaleBand(hist.map(d => String(d.nights)), [m.l, w - m.r]).padding(0.38)
  const y = d3.scaleLinear([0, 9], [h - m.b, m.t])
  return (
    <div ref={seenRef}><div ref={ref}>
      <svg className="chart" width={w} height={h} role="img" aria-label="توزيع مدة الإقامة">
        <line x1={m.l} x2={w - m.r} y1={y(0)} y2={y(0)} className="baseline" />
        {hist.map((d, i) => {
          const mode = d.nights === L.stay_mode
          return (
            <g key={d.nights} {...tipProps(tip, <><b>{d.count}</b> إقامة بمدة {d.nights} {d.nights === 2 ? 'ليلتين' : d.nights === 1 ? 'ليلة' : 'ليال'}</>)}>
              <motion.rect x={x(String(d.nights))} width={x.bandwidth()} rx={3} fill={mode ? C.green : C.soft}
                initial={{ y: y(0), height: 0 }} animate={seen ? { y: y(d.count), height: y(0) - y(d.count) } : {}} transition={{ duration: 0.5, delay: 0.15 + 0.12 * i, ease: backOut(2.6) }} />
              <text x={x(String(d.nights))! + x.bandwidth() / 2} y={y(d.count) - 7} textAnchor="middle" className="value">{d.count}</text>
              <text x={x(String(d.nights))! + x.bandwidth() / 2} y={h - 10} textAnchor="middle" className="num">{d.nights} {d.nights === 1 ? 'ليلة' : d.nights === 2 ? 'ليلتان' : 'ليال'}</text>
            </g>
          )
        })}
      </svg>
    </div></div>
  )
}

export function SegmentBoxes({ height = 200 }: { height?: number }) {
  const seg = labs.l13.segments as { key: string; label: string; min: number; q1: number; median: number; q3: number; max: number; values: number[] }[]
  const { ref, w, h, seenRef, seen } = useBox(height)
  const tip = useTip()
  const m = { t: 10, r: 70, b: 26, l: 10 }
  const x = d3.scaleLinear([0, 7], [m.l, w - m.r])
  const band = (h - m.t - m.b) / seg.length
  const cs = [S.s1, S.s2, S.s3]
  return (
    <div ref={seenRef}><div ref={ref}>
      <svg className="chart" width={w} height={h} role="img" aria-label="مدة الإقامة حسب الفئة">
        {[0, 1, 2, 3, 4, 5, 6, 7].map(v => <text key={v} x={x(v)} y={h - 8} textAnchor="middle" className="num">{v}</text>)}
        {seg.map((s, i) => {
          const cy = m.t + band * i + band / 2
          return (
            <motion.g key={s.key} initial={{ opacity: 0, x: 20 }} animate={seen ? { opacity: 1, x: 0 } : {}} transition={{ delay: 0.2 + i * 0.15, ease: quintOut, duration: 0.6 }}
              {...tipProps(tip, <><div className="tt-k">{s.label}</div>الوسيط <b>{s.median}</b> · المدى {s.min}–{s.max} ليال</>)}>
              <text x={w} y={cy + 4} textAnchor="end" className="label" style={{ fontWeight: 700 }}>{s.label}</text>
              <line x1={x(s.min)} x2={x(s.max)} y1={cy} y2={cy} stroke={cs[i]} strokeWidth={1.5} />
              <rect x={x(s.q1)} y={cy - 11} width={Math.max(2, x(s.q3) - x(s.q1))} height={22} rx={3} fill={cs[i]} opacity={0.2} stroke={cs[i]} />
              <line x1={x(s.median)} x2={x(s.median)} y1={cy - 13} y2={cy + 13} stroke={cs[i]} strokeWidth={3} />
              {s.values.map((v, j) => <circle key={j} cx={x(v)} cy={cy + (j % 2 ? 5 : -5)} r={3} fill="var(--card)" stroke={cs[i]} strokeWidth={1.5} />)}
            </motion.g>
          )
        })}
      </svg>
    </div></div>
  )
}

/* ======================================================================= */
/* 9. المتوسط مقابل الوسيط (E11)                                            */
/* ======================================================================= */
export function SpendBars({ height = 250 }: { height?: number }) {
  const L = labs.l13
  const sp = L.spend as { visitor: string; spend: number }[]
  const { ref, w, h, seenRef, seen } = useBox(height)
  const tip = useTip()
  const m = { t: 20, r: 90, b: 28, l: 8 }
  const x = d3.scaleBand(sp.map(d => d.visitor), [m.l, w - m.r]).padding(0.4)
  const y = d3.scaleLinear([0, 6800], [h - m.b, m.t])
  return (
    <div ref={seenRef}><div ref={ref}>
      <svg className="chart" width={w} height={h} role="img" aria-label="إنفاق خمسة زوار مع المتوسط والوسيط">
        <line x1={m.l} x2={w - m.r} y1={y(0)} y2={y(0)} className="baseline" />
        {sp.map((d, i) => (
          <g key={d.visitor} {...tipProps(tip, <>الزائر {d.visitor}: <b>{fmt(d.spend)}</b> ريال</>)}>
            <motion.rect x={x(d.visitor)} width={x.bandwidth()} rx={3} fill={d.spend === 6000 ? C.clay : C.soft}
              initial={{ y: y(0), height: 0 }} animate={seen ? { y: y(d.spend), height: y(0) - y(d.spend) } : {}} transition={{ duration: 0.5, delay: 0.15 + 0.12 * i, ease: backOut(2.6) }} />
            <text x={x(d.visitor)! + x.bandwidth() / 2} y={y(d.spend) - 7} textAnchor="middle" className="value">{fmt(d.spend)}</text>
            <text x={x(d.visitor)! + x.bandwidth() / 2} y={h - 8} textAnchor="middle" className="num">{d.visitor}</text>
          </g>
        ))}
        {[{ v: L.spend_mean, t: 'المتوسط', c: 'var(--clay)' }, { v: L.spend_median, t: 'الوسيط', c: 'var(--green)' }].map((r, i) => (
          <motion.g key={r.t} initial={{ opacity: 0 }} animate={seen ? { opacity: 1 } : {}} transition={{ delay: 1.1 + i * 0.25 }}>
            <line x1={m.l} x2={w - m.r} y1={y(r.v)} y2={y(r.v)} stroke={r.c} strokeWidth={1.6} strokeDasharray={i ? '2 4' : '6 4'} />
            <text x={w - m.r + 8} y={y(r.v) + 4} className="label" style={{ fill: r.c, fontWeight: 700 }}>{r.t} <tspan className="num">{fmt(r.v)}</tspan></text>
          </motion.g>
        ))}
      </svg>
    </div></div>
  )
}

/* ======================================================================= */
/* 10. أثر قيمة غير صالحة واحدة (E12)                                       */
/* ======================================================================= */
export function QualityMeans({ height = 170 }: { height?: number }) {
  const L = labs.l12
  const { ref, w, h, seenRef, seen } = useBox(height)
  const m = { r: 150, l: 8 }
  const x = d3.scaleLinear([0, 210], [w - m.r, m.l])
  const rows = [{ t: 'قبل الاستبعاد', v: L.mean_nights_before, c: C.clay }, { t: 'بعد الاستبعاد', v: L.mean_nights_after, c: C.green }]
  return (
    <div ref={seenRef}><div ref={ref}>
      <svg className="chart" width={w} height={h} role="img" aria-label="متوسط الليالي قبل استبعاد القيمة 999 وبعده">
        {rows.map((r, i) => {
          const yy = 30 + i * 64
          return (
            <g key={r.t}>
              <text x={w} y={yy + 6} textAnchor="end" className="label" style={{ fontWeight: 700 }}>{r.t}</text>
              <text x={w} y={yy + 26} textAnchor="end" style={{ fontSize: 12 }}>متوسط الليالي</text>
              <motion.rect y={yy - 10} height={26} rx={3} fill={r.c} initial={{ x: x(0), width: 0 }} animate={seen ? { x: x(r.v), width: x(0) - x(r.v) + 0.001 } : {}}
                transition={{ duration: 1.1, delay: 0.3 + i * 0.5, ease: cubicInOut }} />
              <motion.text x={x(r.v) - 8} y={yy + 8} textAnchor="end" className="value" style={{ fontSize: 15 }} initial={{ opacity: 0 }} animate={seen ? { opacity: 1 } : {}} transition={{ delay: 1.3 + i * 0.5 }}>{r.v}</motion.text>
            </g>
          )
        })}
      </svg>
    </div></div>
  )
}

/* ======================================================================= */
/* 11. المحور المقطوع والمحور الكامل (E14)                                   */
/* ======================================================================= */
export function AxisBars({ full, height = 260 }: { full: boolean; height?: number }) {
  const B = labs.l3h.baseline as { years: number[]; satisfaction: number[] }
  const [ref, w] = useWidth<HTMLDivElement>()
  const m = { t: 24, r: 8, b: 28, l: 40 }
  const h = height
  const dom = full ? [0, 5] : [4, 4.2]
  const x = d3.scaleBand(B.years.map(String), [m.l, w - m.r]).padding(0.42)
  const y = d3.scaleLinear(dom, [h - m.b, m.t])
  const ticks = full ? [0, 1, 2, 3, 4, 5] : [4, 4.05, 4.1, 4.15, 4.2]
  return (
    <div ref={ref}>
      <svg className="chart" width={w} height={h} role="img" aria-label={full ? 'متوسط الرضا بمحور كامل من 0 إلى 5' : 'متوسط الرضا بمحور يبدأ من 4'} style={{ background: 'var(--card)' }}>
        <g className="grid">{ticks.map(v => <line key={v} x1={m.l} x2={w - m.r} y1={y(v)} y2={y(v)} />)}</g>
        {ticks.map(v => <text key={v} x={m.l - 8} y={y(v) + 4} textAnchor="end" className="num">{full ? v : v.toFixed(2)}</text>)}
        {B.years.map((yr, i) => (
          <g key={yr}>
            <rect x={x(String(yr))} y={y(B.satisfaction[i])} width={x.bandwidth()} height={y(dom[0]) - y(B.satisfaction[i])} rx={3} fill={full ? C.green : C.clay} />
            <text x={x(String(yr))! + x.bandwidth() / 2} y={y(B.satisfaction[i]) - 7} textAnchor="middle" className="value">{B.satisfaction[i].toFixed(2)}</text>
            <text x={x(String(yr))! + x.bandwidth() / 2} y={h - 8} textAnchor="middle" className="num">{yr}</text>
          </g>
        ))}
        <text x={w - m.r} y={14} textAnchor="end" className="label" style={{ fontWeight: 700, fill: full ? 'var(--green)' : 'var(--clay)' }}>{full ? 'بعد التصحيح: المقياس الكامل 0–5' : 'قبل التصحيح: المحور يبدأ عند 4'}</text>
      </svg>
    </div>
  )
}

/* ======================================================================= */
/* 12. جدول النشر مع الحجب (E06)                                            */
/* ======================================================================= */
export function SuppressionTable({ applyRule = true }: { applyRule?: boolean }) {
  const rows = labs.l22.farm_breakdown as { origin: string; complaints: number; visitors: number; rate: number; published: boolean }[]
  const mask = (ok: boolean, v: React.ReactNode) => (applyRule && !ok ? <span className="masked">محجوب</span> : v)
  return (
    <Table cols={['منطقة القدوم', 'الشكاوى', 'الزوار', 'لكل 1,000 زائر', 'الحالة']}
      rows={rows.map(r => [r.origin, mask(r.published, fmt(r.complaints)), mask(r.published, fmt(r.visitors)), mask(r.published, r.rate),
        applyRule ? (r.published ? <span className="chip">منشور</span> : <span className="chip" style={{ color: 'var(--clay)' }}>دون الحد</span>) : '—'])} />
  )
}

/** Spread label positions so that no two sit closer than `gap` px, keeping their order. */
function dodge(ys: number[], gap: number): number[] {
  const idx = ys.map((v, i) => [v, i] as const).sort((a, b) => a[0] - b[0])
  const out = ys.slice()
  let prev = -Infinity
  for (const [v, i] of idx) { const nv = Math.max(v, prev + gap); out[i] = nv; prev = nv }
  return out
}
