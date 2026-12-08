import { AnimatePresence, motion } from 'motion/react'
import { useState, type ReactNode } from 'react'
import {
  ComplaintsTable, MarketsMultiples, MarketsTable, MarketsYearly, MixBars, OccupancyHeat, OccupancyTable, QualityMeans, RankShift,
  SeasonalIndex, SeasonalTable, SegmentBoxes, Simpson, SimpsonTable, SpendBars, StayHist, SuppressionTable, VisitorsLine, VisitorsTable, YearlyTable,
} from '../charts/charts'
import { CountUp, quintOut } from '../components/motion'
import { Figure, Table, useEvidence } from '../components/ui'
import { DS, EV, IN, insights, labs } from '../lib/data'
import { fmt } from '../lib/format'

type Level = { name: string; body: ReactNode }
type Kpi = { id: string; t: string; v: number; d: number; unit?: string; s: string; ev: string; levels: Level[] }

function DatasetCard({ id }: { id: string }) {
  const d = DS[id]
  return (
    <div className="panel" style={{ display: 'grid', gap: 10 }}>
      <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}><span className="chip id">{d.id}</span><b>{d.title}</b><span className="chip sim">{d.nature}</span></div>
      <div className="small" style={{ display: 'grid', gridTemplateColumns: 'auto 1fr', gap: '4px 16px', color: 'var(--ink-2)' }}>
        <span className="muted">المصدر</span><span>{d.lab} · خلايا الدفتر <span className="num">{d.cells.join(', ')}</span></span>
        <span className="muted">وحدة السجل</span><span>{d.grain}</span>
        <span className="muted">عدد الصفوف</span><span className="num">{fmt(d.rows)}</span>
        <span className="muted">الحقول</span><span>{d.fields.join('، ')}</span>
        <span className="muted">القيود</span><span>{d.limits}</span>
      </div>
    </div>
  )
}

export default function Dashboard() {
  const l23 = labs.l23, l22 = labs.l22, l24 = labs.l24, l21 = labs.l21, l12 = labs.l12, l3m = labs.l3m
  const [shared, setShared] = useState(true)
  const KPIS: Kpi[] = [
    { id: 'season', t: 'ذروة الموسم', v: l23.peak_index, d: 2, s: `مؤشر يوليو · يناير ${l23.low_index}`, ev: 'E01', levels: [
      { name: 'المؤشر', body: <Figure title="المؤشر الموسمي للزيارات، سنة الأساس 2023" ev="E01" table={<SeasonalTable />}><SeasonalIndex /></Figure> },
      { name: 'التفصيل', body: <Figure title="الزوار الشهريون مقابل خط الأساس الموسمي" sub="2023–2025 · النقاط: أشهر تجاوزت المتوقع بأكثر من 10%" ev="E02" table={<VisitorsTable />}
        legend={<><span><i style={{ background: 'var(--green)' }} />الزوار</span><span><i style={{ background: 'var(--sand)' }} />خط الأساس</span></>}><VisitorsLine /></Figure> },
      { name: 'السجلات', body: <><DatasetCard id="DS6" /><div style={{ marginTop: 16, maxHeight: 420, overflow: 'auto' }}><VisitorsTable /></div></> },
    ] },
    { id: 'markets', t: 'نمو السوق الأوروبي', v: 55.6, d: 1, unit: '%', s: '2023–2025 · المحلي −6.2%', ev: 'E08', levels: [
      { name: 'المؤشر', body: <Figure title="الزوار السنويون حسب منطقة القدوم" sub="بالآلاف" ev="E08" table={<YearlyTable />}><MarketsYearly /></Figure> },
      { name: 'التفصيل', body: <Figure title="الوصول الشهري حسب سوق المنشأ" sub={shared ? 'مقياس موحد: يقارن الأحجام بين الأسواق' : 'مقاييس مستقلة: تُظهر شكل الموسم داخل كل سوق'} ev="E09" table={<MarketsTable />}
        extra={<div className="toggle"><button aria-pressed={shared} onClick={() => setShared(true)}>مقياس موحد</button><button aria-pressed={!shared} onClick={() => setShared(false)}>مستقل</button></div>}>
        <MarketsMultiples shared={shared} /></Figure> },
      { name: 'السجلات', body: <><DatasetCard id="DS8" /><div style={{ marginTop: 16, overflowX: 'auto' }}><MarketsTable /></div></> },
    ] },
    { id: 'occ', t: 'ارتباط التذاكر بالإشغال', v: l21.r_weekly, d: 2, s: `أسبوعيًا · ${l21.r_lodge_day} يوميًا لكل نزل`, ev: 'E03', levels: [
      { name: 'المؤشر', body: <Figure title="كثافة سجلات النزل-يوم حسب التذاكر والإشغال" sub={`${fmt(l21.records)} سجل · الخط: وسيط الإشغال لكل فئة تذاكر`} ev="E04" table={<OccupancyTable />}><OccupancyHeat /></Figure> },
      { name: 'التفصيل', body: <Figure title="وسيط الإشغال حسب فئة مبيعات التذاكر اليومية" ev="E04"><OccupancyTable /></Figure> },
      { name: 'السجلات', body: <><DatasetCard id="DS4" /><div style={{ marginTop: 16, maxHeight: 420, overflow: 'auto' }}>
        <Table cols={['الأسبوع', 'التذاكر', 'متوسط الإشغال %']} rows={(l21.weekly as { week: string; tickets: number; occupancy: number }[]).map(w => [w.week, fmt(w.tickets), w.occupancy])} /></div></> },
    ] },
    { id: 'complaints', t: 'أعلى معدل شكاوى', v: 13.8, d: 1, s: `لكل 1,000 زائر · المعدل العام ${l22.overall_rate}`, ev: 'E05', levels: [
      { name: 'المؤشر', body: <Figure title="الترتيب بالعدد مقابل الترتيب بالمعدل" sub={`${fmt(l22.total_complaints)} شكوى في 9 مواقع`} ev="E05" table={<ComplaintsTable />}><RankShift /></Figure> },
      { name: 'التفصيل', body: <Figure title="مزارع المدرجات حسب منطقة القدوم، بعد قاعدة النشر" sub="تُنشر الفئة عند 10 شكاوى و1,000 زائر على الأقل" ev="E06"><SuppressionTable /></Figure> },
      { name: 'السجلات', body: <><DatasetCard id="DS5" /><div style={{ marginTop: 16 }}><ComplaintsTable /></div></> },
    ] },
    { id: 'sat', t: 'متوسط الرضا العام', v: l24.overall2025, d: 2, unit: ' / 5', s: `2025 · كان ${l24.overall2024} في 2024`, ev: 'E07', levels: [
      { name: 'المؤشر', body: <Figure title="الرضا ارتفع داخل كل فئة، والمتوسط العام انخفض" ev="E07" table={<SimpsonTable />}><Simpson step={3} /></Figure> },
      { name: 'التفصيل', body: <Figure title="حصة المستجيبين حسب منطقة القدوم" sub="تغير المزيج هو سبب انخفاض المتوسط" ev="E07"><MixBars /></Figure> },
      { name: 'السجلات', body: <><DatasetCard id="DS7" /><div style={{ marginTop: 16 }}><SimpsonTable /></div></> },
    ] },
    { id: 'quality', t: 'متوسط الليالي بعد التنظيف', v: l12.mean_nights_after, d: 2, s: `كان ${l12.mean_nights_before} بسبب قيمة 999`, ev: 'E12', levels: [
      { name: 'المؤشر', body: <Figure title="أثر قيمة غير صالحة واحدة على المتوسط" ev="E12"><QualityMeans /></Figure> },
      { name: 'التفصيل', body: <div className="grid-2">
        <Figure title="ليلتان المدة الأكثر شيوعًا" sub="20 إقامة" ev="E10"><StayHist /></Figure>
        <Figure title="زائر واحد رفع المتوسط فوق الوسيط" ev="E11"><SpendBars /></Figure>
        <div style={{ gridColumn: '1 / -1' }}><Figure title="مدة الإقامة حسب الفئة" sub="الخط السميك: الوسيط · الصندوق: الربيعان الأول والثالث" ev="E10"><SegmentBoxes /></Figure></div>
      </div> },
      { name: 'السجلات', body: <><DatasetCard id="DS2" /><div style={{ marginTop: 16 }}>
        <Table cols={['المعرف', 'الفئة', 'الليالي', 'الإنفاق', 'الرضا']} rows={(l12.raw as { id: number; origin: string; nights: number; spend: number | null; satisfaction: number }[]).map((r, i) => [
          <span className="num">{r.id}{i === 5 ? ' · مكرر' : ''}</span>, <span style={r.origin.includes('GCC') ? { color: 'var(--clay)' } : undefined}>{r.origin}</span>,
          <span style={r.nights === 999 ? { color: 'var(--clay)', fontWeight: 700 } : undefined}>{r.nights}</span>, r.spend == null ? <span className="masked">مفقود</span> : fmt(r.spend), r.satisfaction])} />
      </div></> },
    ] },
  ]
  const [sel, setSel] = useState(KPIS[0].id)
  const [lvl, setLvl] = useState(0)
  const k = KPIS.find(x => x.id === sel)!
  const open = useEvidence()
  const linked = insights.filter(i => i.evidence.includes(k.ev))
  void l3m
  return (
    <div className="wrap" style={{ paddingBlock: 'clamp(36px, 5vw, 64px)' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', gap: 20, flexWrap: 'wrap', marginBottom: 28 }}>
        <div>
          <div className="eyebrow">لوحة المؤشرات</div>
          <h1 className="display" style={{ fontSize: 'clamp(30px, 4vw, 52px)', marginTop: 10 }}>ستة مؤشرات، ثلاث طبقات لكل مؤشر</h1>
          <p className="muted" style={{ margin: '6px 0 0' }}>اختر بطاقة، ثم انزل من المؤشر إلى التفصيل إلى السجلات المصدرية.</p>
        </div>
        <span className="chip sim">كل الأرقام من بيانات محاكاة تعليمية</span>
      </div>

      <div className="kpi-grid" role="tablist" aria-label="المؤشرات الرئيسية">
        {KPIS.map(x => (
          <button key={x.id} className="kpi" role="tab" aria-pressed={x.id === sel} aria-selected={x.id === sel} onClick={() => { setSel(x.id); setLvl(0) }}>
            <span className="kpi-t">{x.t}</span>
            <span className="kpi-v"><CountUp value={x.v} decimals={x.d} duration={1.6} suffix={x.unit ?? ''} /></span>
            <span className="kpi-s">{x.s}</span>
          </button>
        ))}
      </div>

      <section style={{ marginTop: 28 }} aria-live="polite">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 16, flexWrap: 'wrap', marginBottom: 18 }}>
          <nav className="crumbs" aria-label="مستوى التفصيل">
            <button onClick={() => setLvl(0)}>{k.t}</button>
            {k.levels.map((l, i) => i > 0 && i <= lvl && <span key={l.name} style={{ display: 'contents' }}><span className="muted">←</span><button aria-current={i === lvl} onClick={() => setLvl(i)}>{l.name}</button></span>)}
          </nav>
          <div className="levels" role="group" aria-label="الطبقة">
            {k.levels.map((l, i) => <button key={l.name} aria-pressed={i === lvl} onClick={() => setLvl(i)}><span className="num">{i + 1}</span> · {l.name}</button>)}
          </div>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) 300px', gap: 24 }} className="dash-body">
          <div className="panel" style={{ minHeight: 420 }}>
            <AnimatePresence mode="wait">
              <motion.div key={`${sel}-${lvl}`} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.45, ease: quintOut }}>
                {k.levels[lvl].body}
              </motion.div>
            </AnimatePresence>
            {lvl < k.levels.length - 1 && (
              <div style={{ marginTop: 20, textAlign: 'end' }}>
                <button className="btn ghost" onClick={() => setLvl(lvl + 1)}>انزل إلى {k.levels[lvl + 1].name} <span className="arrow">←</span></button>
              </div>
            )}
          </div>
          <aside style={{ display: 'grid', gap: 14, alignContent: 'start' }}>
            <div className="eyebrow">ماذا يعني هذا المؤشر</div>
            {linked.map(i => (
              <div key={i.id} className="panel" style={{ padding: 18 }}>
                <div style={{ display: 'flex', gap: 6, marginBottom: 8 }}><span className="chip id">{i.id}</span><span className="chip">الثقة: {i.confidence}</span></div>
                <b style={{ lineHeight: 1.6, display: 'block' }}>{i.title}</b>
                <p className="small muted" style={{ margin: '6px 0 0' }}>{i.text}</p>
              </div>
            ))}
            <button className="btn" onClick={() => open(k.ev)} style={{ justifyContent: 'center' }}>تتبّع الدليل {k.ev} حتى القرار</button>
            <p className="small muted" style={{ margin: 0 }}>{EV[k.ev].concept} · {IN[linked[0]?.id]?.title ? 'مرتبط بـ ' + linked.length + ' استنتاج' : ''}</p>
          </aside>
        </div>
      </section>
    </div>
  )
}
