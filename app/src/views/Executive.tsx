import { AnimatePresence, motion } from 'motion/react'
import { useCallback, useEffect, useState, type ReactNode } from 'react'
import { MarketsYearly, QualityMeans, RankShift, SeasonalIndex, Simpson } from '../charts/charts'
import { BandTransition, CountUp, Hl, MaskReveal, quintOut } from '../components/motion'
import { Mark } from '../components/Mark'
import { useEvidence } from '../components/ui'
import { DC, RC, decisions, labs, meta, recommendations } from '../lib/data'

type Slide = { key: string; ev?: string; decision?: string; render: () => ReactNode }

function Big({ kicker, value, decimals = 0, suffix = '', unit, meaning, decision, ev, chart }:
  { kicker: string; value: number; decimals?: number; suffix?: string; unit: string; meaning: ReactNode; decision: string; ev: string; chart: ReactNode }) {
  const open = useEvidence()
  const d = DC[decision]
  return (
    <div className="ex-split">
      <div className="ex-text">
        <div className="eyebrow">{kicker}</div>
        <div className="ex-num"><CountUp value={value} decimals={decimals} suffix={suffix} accent="var(--sand)" /></div>
        <div className="ex-unit">{unit}</div>
        <p className="ex-meaning">{meaning}</p>
        <div className="ex-decision">
          <span className="chip id">{d.id}</span>
          <span><b>{d.ask}:</b> {d.title}</span>
        </div>
        <button className="ex-evbtn" onClick={() => open(ev)}><span className="chip id">{ev}</span> اعرض الدليل <kbd>E</kbd></button>
      </div>
      <motion.div className="ex-chart" initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.5, duration: 0.9, ease: quintOut }}>
        {chart}
      </motion.div>
    </div>
  )
}

function Matrix() {
  const open = useEvidence()
  const lv = (x: string) => ({ 'منخفض': 0, 'متوسط': 1, 'مرتفع': 2 } as Record<string, number>)[x]
  const decOf = (rid: string) => decisions.find(d => d.recommendations.includes(rid))!
  const colors: Record<string, string> = { D1: 'var(--d1)', D2: 'var(--d2)', D3: 'var(--d3)' }
  return (
    <div className="ex-split" style={{ alignItems: 'stretch' }}>
      <div className="ex-text">
        <div className="eyebrow">مصفوفة القرار</div>
        <h2 className="display ex-title">الأثر مقابل الجهد</h2>
        <p className="ex-meaning">التوصيات في الربع الأعلى يمينًا تحقق أثرًا مرتفعًا بجهد منخفض، وتبدأ أولًا.</p>
        <div style={{ display: 'grid', gap: 10, marginTop: 8 }}>
          {decisions.map(d => (
            <div key={d.id} style={{ display: 'flex', gap: 10, alignItems: 'baseline' }}>
              <span className="dot" style={{ background: colors[d.id], width: 10, height: 10 }} />
              <span><b>{d.ask}</b> · {d.title}</span>
            </div>
          ))}
        </div>
      </div>
      <div className="ex-chart">
        <div className="matrix">
          <div className="matrix-y">الأثر ↑</div>
          <div className="matrix-x">← الجهد الأقل</div>
          {[2, 1, 0].map(imp => [0, 1, 2].map(eff => (
            <div key={`${imp}${eff}`} className="matrix-cell" data-hot={imp === 2 && eff === 0 ? 'true' : undefined}>
              {recommendations.filter(r => lv(r.impact) === imp && lv(r.effort) === eff).map((r, i) => {
                const d = decOf(r.id)
                return (
                  <motion.button key={r.id} className="matrix-item" onClick={() => open(r.id)} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 + i * 0.1 + imp * 0.05, ease: quintOut }}
                    style={{ borderInlineStartColor: colors[d.id] }}>
                    <span className="chip id">{r.id}</span> {r.title}
                  </motion.button>
                )
              })}
            </div>
          )))}
          <div className="matrix-lbl" style={{ gridArea: 'lx1' }}>منخفض</div>
          <div className="matrix-lbl" style={{ gridArea: 'lx2' }}>متوسط</div>
          <div className="matrix-lbl" style={{ gridArea: 'lx3' }}>مرتفع</div>
        </div>
      </div>
    </div>
  )
}

export default function Executive() {
  const l23 = labs.l23, l22 = labs.l22, l24 = labs.l24, l12 = labs.l12
  const open = useEvidence()
  const SLIDES: Slide[] = [
    { key: 'cover', render: () => (
      <div className="ex-cover">
        <Mark className="ex-mark" light />
        <div className="eyebrow" style={{ marginTop: 28 }}>إحاطة تنفيذية · السياحة الريفية في أبها</div>
        <h1 className="display" style={{ fontSize: 'clamp(44px, 6.6vw, 104px)', lineHeight: 1.15, margin: '18px 0 24px' }}>
          <MaskReveal as="div">ثلاثة قرارات</MaskReveal>
          <MaskReveal as="div" delay={0.14}><span style={{ color: 'var(--sand)' }}>لموسم 2026</span></MaskReveal>
        </h1>
        <p className="ex-meaning" style={{ maxWidth: '52ch' }}>مبنية على تسع مجموعات بيانات تدريبية، وكل رقم فيها يُتتبع حتى مصدره.</p>
        <div className="chip sim" style={{ marginTop: 18 }}>{meta.data_note}</div>
      </div>
    ) },
    { key: 'question', render: () => (
      <div className="ex-cover">
        <div className="eyebrow">السؤال</div>
        <h2 className="display" style={{ fontSize: 'clamp(34px, 4.8vw, 72px)', lineHeight: 1.3, margin: '18px 0 40px', maxWidth: '20ch' }}>
          <MaskReveal as="div">كيف نوزّع الطلب على السنة،</MaskReveal>
          <MaskReveal as="div" delay={0.12}>ونرفع جودة التجربة؟</MaskReveal>
        </h2>
        <div className="ex-trio">
          {[{ v: l23.peak_index, d: 2, t: 'ذروة يوليو مقابل الشهر العادي' }, { v: 13.8, d: 1, t: 'شكوى لكل 1,000 زائر في أعلى موقع' }, { v: l24.overall2025, d: 2, t: 'متوسط الرضا العام في 2025' }].map((x, i) => (
            <motion.div key={x.t} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.9 + i * 0.15, ease: quintOut, duration: 0.7 }}>
              <div style={{ fontSize: 'clamp(36px, 4vw, 60px)', fontWeight: 700 }}><CountUp value={x.v} decimals={x.d} accent="var(--sand)" /></div>
              <div style={{ color: 'var(--stage-muted)' }}>{x.t}</div>
            </motion.div>
          ))}
        </div>
      </div>
    ) },
    { key: 'season', ev: 'E01', decision: 'D2', render: () => (
      <Big kicker="01 · متى يأتي الزوار" value={l23.peak_index} decimals={2} unit="مؤشر يوليو الموسمي، والشهر العادي = 1"
        meaning={<>يوليو أعلى من الشهر العادي بـ 42%، ويناير أدنى منه بـ 22%. <Hl delay={1}>السعة تُخطط للصيف</Hl>، والشتاء فرصة للصيانة وللفعاليات.</>}
        decision="D2" ev="E01" chart={<SeasonalIndex height={360} />} />
    ) },
    { key: 'markets', ev: 'E08', decision: 'D2', render: () => (
      <Big kicker="02 · من أين يأتون" value={55.6} decimals={1} suffix="%" unit="نمو الزوار الأوروبيين 2023–2025"
        meaning={<>الأسواق الخارجية تنمو والمحلي يتراجع 6.2%. وأوروبا تبلغ ذروتها في <Hl delay={1}>ديسمبر</Hl>، بعكس الخليج، فتملأ الشتاء.</>}
        decision="D2" ev="E08" chart={<MarketsYearly height={360} />} />
    ) },
    { key: 'complaints', ev: 'E05', decision: 'D1', render: () => (
      <Big kicker="03 · أين تتعثر التجربة" value={13.8} decimals={1} unit="شكوى لكل 1,000 زائر في مزارع المدرجات"
        meaning={<>التلفريك يتصدر العدد بـ {l22.sites[0].complaints} شكوى لأنه الأكثر زيارة. <Hl delay={1}>المعدل</Hl> يحدد أين يبدأ التدقيق: مزارع المدرجات ومسار الوادي.</>}
        decision="D1" ev="E05" chart={<RankShift height={400} />} />
    ) },
    { key: 'satisfaction', ev: 'E07', decision: 'D3', render: () => (
      <Big kicker="04 · ما يخفيه المتوسط" value={l24.overall2025} decimals={2} unit={`متوسط الرضا 2025، من ${l24.overall2024} في 2024`}
        meaning={<>كل فئة تحسنت، والمتوسط انخفض لأن حصة أوروبا وآسيا ارتفعت من 25% إلى 70%. <Hl delay={1}>المطلوب تجربة للزوار الدوليين</Hl>.</>}
        decision="D3" ev="E07" chart={<Simpson step={3} height={380} />} />
    ) },
    { key: 'quality', ev: 'E12', decision: 'D1', render: () => (
      <Big kicker="05 · قبل أن نثق بالرقم" value={l12.mean_nights_before} decimals={1} unit={`متوسط الليالي مع قيمة 999، و${l12.mean_nights_after} بعد استبعادها`}
        meaning={<>إدخال خاطئ واحد ضاعف المتوسط نحو خمسين مرة. <Hl delay={1}>معيار بيانات موحد</Hl> شرط قبل أي لوحة قرار.</>}
        decision="D1" ev="E12" chart={<div style={{ paddingTop: 40 }}><QualityMeans height={200} /></div>} />
    ) },
    { key: 'matrix', render: () => <Matrix /> },
    { key: 'ask', render: () => (
      <div className="ex-cover">
        <div className="eyebrow">المطلوب اليوم</div>
        <div className="ex-asks">
          {decisions.map((d, i) => (
            <motion.div key={d.id} className="ex-ask" initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 + i * 0.18, duration: 0.8, ease: quintOut }}>
              <div className="ex-ask-verb">{d.ask}</div>
              <h3>{d.title}</h3>
              <p>{d.why}</p>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 'auto' }}>
                {d.recommendations.map(r => <button key={r} className="chip id" onClick={() => open(r)} title={RC[r].title}>{r}</button>)}
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    ) },
  ]

  const [i, setI] = useState(0)
  const go = useCallback((n: number) => setI(x => Math.max(0, Math.min(SLIDES.length - 1, n < 0 ? x - 1 : n > 100 ? x + 1 : n))), [SLIDES.length])
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if (document.querySelector('.drawer')) return
      if (['ArrowLeft', 'PageDown', ' ', 'Enter'].includes(e.key)) { e.preventDefault(); go(999) }
      else if (['ArrowRight', 'PageUp', 'Backspace'].includes(e.key)) { e.preventDefault(); go(-1) }
      else if (e.key === 'Home') go(0)
      else if (e.key === 'End') go(SLIDES.length - 1)
      else if (e.code === 'KeyE' && SLIDES[i].ev) open(SLIDES[i].ev!)
      else if (e.code === 'KeyF') document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.()
      else if (e.key === 'Escape' && !document.fullscreenElement) window.location.hash = '#/'
    }
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [go, i, open, SLIDES])

  return (
    <div className="stage ex">
      <BandTransition trigger={i} colors={['#21664F', '#C3A675', '#79A892', '#92522B']} />
      <header className="ex-bar">
        <a href="#/" className="brand" style={{ color: 'var(--stage-ink)' }}><Mark className="brand-mark" light /><span>العرض التنفيذي</span></a>
        <div className="ex-keys small">← → للتنقل · <kbd>E</kbd> الدليل · <kbd>F</kbd> ملء الشاشة · <kbd>Esc</kbd> خروج</div>
        <span className="num small" style={{ color: 'var(--stage-muted)' }}>{String(i + 1).padStart(2, '0')} / {String(SLIDES.length).padStart(2, '0')}</span>
      </header>
      <AnimatePresence mode="wait">
        <motion.section key={SLIDES[i].key} className="ex-slide" initial={{ opacity: 0 }} animate={{ opacity: 1, transition: { delay: 0.55 } }} exit={{ opacity: 0, transition: { duration: 0.3 } }}>
          {SLIDES[i].render()}
        </motion.section>
      </AnimatePresence>
      <nav className="ex-nav" aria-label="الشرائح">
        <button onClick={() => go(-1)} disabled={i === 0} aria-label="السابق">→</button>
        <div className="ex-dots">{SLIDES.map((s, j) => <button key={s.key} aria-label={`الشريحة ${j + 1}`} aria-current={j === i} onClick={() => setI(j)} />)}</div>
        <button onClick={() => go(999)} disabled={i === SLIDES.length - 1} aria-label="التالي">←</button>
      </nav>
      <motion.div className="ex-progress" animate={{ scaleX: (i + 1) / SLIDES.length }} transition={{ duration: 0.8, ease: quintOut }} />
    </div>
  )
}
