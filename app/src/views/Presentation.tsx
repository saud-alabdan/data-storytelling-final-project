import { AnimatePresence, motion } from 'motion/react'
import { useCallback, useEffect, useState, type ReactNode } from 'react'
import { AxisBars, MarketsMultiples, QualityMeans, RankShift, SeasonalIndex, Simpson } from '../charts/charts'
import { BandTransition, CountUp, Hl, MaskReveal, Wipe, quintOut } from '../components/motion'
import { Mark, Terraces } from '../components/Mark'
import { useEvidence } from '../components/ui'
import { D, datasets, decisions, evidence, insights, labs, meta, recommendations } from '../lib/data'

function Head({ n, kicker, title }: { n: string; kicker: string; title: ReactNode }) {
  return (
    <div style={{ marginBottom: 'clamp(18px, 3vh, 36px)' }}>
      <div className="eyebrow"><span className="idx">{n}</span> {kicker}</div>
      <h2 className="display" style={{ fontSize: 'clamp(30px, 3.8vw, 58px)', marginTop: 12, lineHeight: 1.25, maxWidth: '24ch' }}><MaskReveal as="div">{title}</MaskReveal></h2>
    </div>
  )
}

function Finding({ n, kicker, title, points, chart, ev }: { n: string; kicker: string; title: ReactNode; points: ReactNode[]; chart: ReactNode; ev: string }) {
  const open = useEvidence()
  return (
    <>
      <Head n={n} kicker={kicker} title={title} />
      <div className="pr-split">
        <div className="panel" style={{ padding: 'clamp(14px, 2vw, 24px)' }}>{chart}</div>
        <div>
          <ol className="pr-points">{points.map((p, i) => <motion.li key={i} initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.8 + i * 0.18, duration: 0.6, ease: quintOut }}><span>{p}</span></motion.li>)}</ol>
          <button className="chip id" onClick={() => open(ev)} style={{ marginTop: 14 }}>{ev} · افتح الدليل ←</button>
        </div>
      </div>
    </>
  )
}

export default function Presentation() {
  const l23 = labs.l23, l24 = labs.l24, l12 = labs.l12
  const [full, setFull] = useState(false)
  const SL: { key: string; body: ReactNode }[] = [
    { key: 'cover', body: (
      <div style={{ position: 'relative' }}>
        <Mark className="ex-mark" />
        <div className="eyebrow" style={{ marginTop: 28 }}>{meta.course} · {meta.academy}</div>
        <h1 className="display" style={{ fontSize: 'clamp(48px, 7.4vw, 118px)', lineHeight: 1.12, margin: '18px 0 26px' }}>
          <MaskReveal as="div">السياحة الريفية</MaskReveal>
          <MaskReveal as="div" delay={0.14}><span style={{ color: 'var(--green)' }}>في أبها</span></MaskReveal>
        </h1>
        <p className="lede">من البيانات إلى القرار · المشروع الختامي</p>
        <p style={{ marginTop: 40, fontWeight: 700, fontSize: 20 }}>{meta.author}</p>
      </div>
    ) },
    { key: 'question', body: (
      <>
        <Head n="01" kicker="السؤال" title="ما الذي يحتاج صاحب القرار أن يعرفه عن السياحة الريفية في أبها؟" />
        <div className="pr-qs">
          {['متى يأتي الزوار، وكم يرتفع الطلب في الذروة؟', 'من أين يأتون، وأي الأسواق تنمو؟', 'أين تتعثر تجربة الزائر؟', 'هل تحسن الرضا فعلًا؟'].map((q, i) => (
            <motion.div key={q} initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.7 + i * 0.15, ease: quintOut, duration: 0.6 }}>
              <span className="idx">{`Q${i + 1}`}</span><p>{q}</p>
            </motion.div>
          ))}
        </div>
        <p className="muted" style={{ marginTop: 28 }}>صياغة الأسئلة أولًا: كل سؤال يحدد وحدة الملاحظة والمتغيرات والمقارنة قبل فتح البيانات (اليوم 1).</p>
      </>
    ) },
    { key: 'data', body: (
      <>
        <Head n="02" kicker="البيانات بأمانة" title={<>تسع مجموعات بيانات، <span style={{ color: 'var(--clay)' }}>كلها محاكاة تعليمية</span></>} />
        <div className="pr-ds">
          {datasets.map((d, i) => (
            <motion.div key={d.id} initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.5 + i * 0.06 }}>
              <span className="chip id">{d.id}</span><b>{d.title}</b><span className="small muted">{d.lab} · <span className="num">{d.rows.toLocaleString('en-US')}</span> صف</span>
            </motion.div>
          ))}
        </div>
        <p className="muted" style={{ marginTop: 22, maxWidth: '80ch' }}>{meta.data_note} لذلك تُعرض كل نتيجة مع مصدرها وحدودها، وتُصاغ التوصيات بدرجة ثقة.</p>
      </>
    ) },
    { key: 'method', body: (
      <>
        <Head n="03" kicker="المنهجية" title="من خلية الدفتر إلى القرار" />
        <div className="pr-flow">
          {[['دفتر Colab', '30 خلية · 3 أيام'], ['Python', '9 وحدات تحليل'], ['فحص المطابقة', `${meta.checks.length} رقمًا`], ['سلسلة الأدلة', `${evidence.length} دليلًا · ${insights.length} استنتاجات`], ['القرار', `${recommendations.length} توصيات · ${decisions.length} قرارات`]].map(([t, s], i) => (
            <motion.div key={t} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 + i * 0.16, ease: quintOut, duration: 0.6 }}>
              <b>{t}</b><span className="small muted">{s}</span>
            </motion.div>
          ))}
        </div>
        <div className="pr-days">
          {(D.course as { day: number; title: string; sessions: string[] }[]).map(c => (
            <div key={c.day}><span className="idx">اليوم {c.day}</span><b>{c.title}</b><span className="small muted">{c.sessions.join(' · ')}</span></div>
          ))}
        </div>
      </>
    ) },
    { key: 'f1', body: <Finding n="04" kicker="النتيجة الأولى" title="الطلب موسمي بحدة" ev="E01" chart={<SeasonalIndex height={330} />}
      points={[<>يوليو <b className="num">{l23.peak_index}</b> ضعف الشهر العادي، ويناير <b className="num">{l23.low_index}</b>.</>, <>أشهر الفعاليات تجاوزت توقعها بـ <span className="num">18%</span> إلى <span className="num">29%</span>.</>, <>المؤشر الموسمي يقارن الشهر بخط أساس، وهذا مفهوم «التغير عبر الزمن» من اليوم 2.</>]} /> },
    { key: 'f2', body: <Finding n="05" kicker="النتيجة الثانية" title="الأسواق تتكامل على مدار السنة" ev="E09" chart={<MarketsMultiples height={170} />}
      points={[<>Small multiples بمقياس موحد تُظهر الحجم والشكل معًا (اليوم 3).</>, <>الخليج يبلغ ذروته في يوليو، وأوروبا في <Hl delay={1.2}>ديسمبر</Hl>.</>, <>أوروبا نمت <span className="num">56%</span> بين 2023 و2025، والسوق المحلي تراجع <span className="num">6.2%</span>.</>]} /> },
    { key: 'f3', body: <Finding n="06" kicker="النتيجة الثالثة" title="المقام يغيّر الأولوية" ev="E05" chart={<RankShift height={360} />}
      points={[<>التلفريك الأول بعدد الشكاوى، والخامس بالمعدل.</>, <>مزارع المدرجات <b className="num">13.8</b> شكوى لكل 1,000 زائر، الأعلى بين المواقع.</>, <>الفئات الصغيرة تُحجب: 10 شكاوى و1,000 زائر على الأقل (اليوم 2).</>]} /> },
    { key: 'f4', body: <Finding n="07" kicker="النتيجة الرابعة" title="كل فئة تحسنت، والمتوسط انخفض" ev="E07" chart={<Simpson step={3} height={340} />}
      points={[<>رضا كل فئة ارتفع <span className="num">0.10</span>.</>, <>المتوسط العام انخفض من <span className="num">{l24.overall2024}</span> إلى <b className="num">{l24.overall2025}</b>.</>, <>السبب تغير المزيج: أوروبا وآسيا من <span className="num">25%</span> إلى <span className="num">70%</span>. هذه <Hl delay={1.4}>مفارقة سيمبسون</Hl>.</>]} /> },
    { key: 'honest', body: (
      <>
        <Head n="08" kicker="رسوم صادقة" title="قيمة واحدة ومحور واحد قد يغيّران القرار" />
        <div className="pr-split" style={{ gridTemplateColumns: '1fr 1fr' }}>
          <div className="panel">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
              <b>متوسط الرضا بمحورين</b>
              <div className="toggle"><button aria-pressed={!full} onClick={() => setFull(false)}>مقطوع</button><button aria-pressed={full} onClick={() => setFull(true)}>كامل</button></div>
            </div>
            <Wipe showB={full} a={<AxisBars full={false} height={250} />} b={<AxisBars full height={250} />} />
            <p className="small muted" style={{ margin: '8px 0 0' }}>الانخفاض الفعلي <span className="num">1.9%</span>، والمحور المقطوع يرسمه <span className="num">40%</span>.</p>
          </div>
          <div className="panel">
            <b>إقامة مسجلة بـ 999 ليلة</b>
            <QualityMeans height={180} />
            <p className="small muted" style={{ margin: '8px 0 0' }}>متوسط <span className="num">{l12.mean_nights_before}</span> ليلة قبل الاستبعاد، و<span className="num">{l12.mean_nights_after}</span> بعده.</p>
          </div>
        </div>
      </>
    ) },
    { key: 'trail', body: (
      <>
        <Head n="09" kicker="سلسلة الأدلة" title="كل توصية تُتتبع حتى مصدرها" />
        <div className="pr-chain">
          {[['D1', 'قرار', decisions[0].title], ['R3', 'توصية', recommendations[2].title], ['I3', 'استنتاج', insights[2].title], ['E05', 'دليل', evidence[4].title], ['DS5', 'بيانات', datasets[4].title + ' · الخلية 12']].map(([id, k, t], i) => (
            <motion.div key={id} initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.5 + i * 0.2, ease: quintOut, duration: 0.6 }}>
              <span className="chip id">{id}</span><span className="small muted">{k}</span><b>{t}</b>
            </motion.div>
          ))}
        </div>
        <p className="muted" style={{ marginTop: 22 }}>في الموقع: صفحة «سلسلة الأدلة»، وزر الدليل في كل رسم وفي كل شريحة من العرض التنفيذي.</p>
      </>
    ) },
    { key: 'recs', body: (
      <>
        <Head n="10" kicker="التوصيات" title="ست توصيات، ثلاثة قرارات" />
        <div className="pr-recs">
          {recommendations.map((r, i) => (
            <motion.div key={r.id} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 + i * 0.1, ease: quintOut, duration: 0.6 }}>
              <div style={{ display: 'flex', gap: 6, marginBottom: 8 }}><span className="chip id">{r.id}</span><span className="chip">{decisions.find(d => d.recommendations.includes(r.id))!.ask}</span></div>
              <b>{r.title}</b>
              <span className="small muted">الأثر {r.impact} · الجهد {r.effort} · {r.horizon}</span>
            </motion.div>
          ))}
        </div>
      </>
    ) },
    { key: 'learn', body: (
      <>
        <Head n="11" kicker="ما تعلمته" title="خمسة دروس من الدورة" />
        <ol className="pr-points" style={{ fontSize: 'clamp(18px, 1.7vw, 24px)' }}>
          {['الأسئلة قبل البيانات، والبيانات تُفحص قبل الثقة بأي رقم.', 'المعدل يحتاج مقامًا صحيحًا، والخلايا الصغيرة لا تُنشر.', 'المتوسط قد يخفي القصة: الوسيط، وأثر المزيج.', 'الرسم الصادق يبدأ من الصفر، ويتجنب المحورين، ويعرض الفترة كاملة.', 'القصة تقود إلى قرار، والقرار يُتتبع حتى دليله.'].map((t, i) => (
            <motion.li key={t} initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.6 + i * 0.15, duration: 0.6, ease: quintOut }}>{t}</motion.li>
          ))}
        </ol>
      </>
    ) },
    { key: 'end', body: (
      <div>
        <div className="eyebrow">شكرًا</div>
        <h2 className="display" style={{ fontSize: 'clamp(44px, 6vw, 92px)', margin: '18px 0 28px', lineHeight: 1.2 }}><MaskReveal as="div">المشروع حي</MaskReveal><MaskReveal as="div" delay={0.12}><span style={{ color: 'var(--green)' }}>وقابل للتجربة</span></MaskReveal></h2>
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
          <a className="btn" href="#/executive">العرض التنفيذي <span className="arrow">←</span></a>
          <a className="btn ghost" href="#/dashboard">لوحة المؤشرات</a>
          <a className="btn ghost" href="#/story">قصة البيانات</a>
          <a className="btn ghost" href="#/evidence">سلسلة الأدلة</a>
        </div>
        <div style={{ display: 'flex', gap: 40, marginTop: 56, flexWrap: 'wrap' }}>
          {[{ v: 30, t: 'خلية في الدفتر' }, { v: meta.checks.length, t: 'فحص مطابقة' }, { v: evidence.length, t: 'دليلًا' }, { v: 12, t: 'رسمًا تفاعليًا' }].map(x => (
            <div key={x.t}><div style={{ fontSize: 44, fontWeight: 700 }}><CountUp value={x.v} duration={1.5} accent="var(--green)" /></div><div className="muted small">{x.t}</div></div>
          ))}
        </div>
        <p style={{ marginTop: 40, fontWeight: 700 }}>{meta.author}</p>
      </div>
    ) },
  ]

  const [i, setI] = useState(0)
  const [printing, setPrinting] = useState(false)
  const go = useCallback((d: number) => setI(x => Math.max(0, Math.min(SL.length - 1, x + d))), [SL.length])
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if (document.querySelector('.drawer')) return
      if (['ArrowLeft', 'PageDown', ' '].includes(e.key)) { e.preventDefault(); go(1) }
      else if (['ArrowRight', 'PageUp'].includes(e.key)) { e.preventDefault(); go(-1) }
      else if (e.key === 'Home') setI(0)
      else if (e.code === 'KeyF') document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.()
      else if (e.key === 'Escape' && !document.fullscreenElement) window.location.hash = '#/'
    }
    window.addEventListener('keydown', k)
    const after = () => setPrinting(false)
    window.addEventListener('afterprint', after)
    return () => { window.removeEventListener('keydown', k); window.removeEventListener('afterprint', after) }
  }, [go])
  const print = () => { setPrinting(true); setTimeout(() => window.print(), 3200) }

  if (printing) return <div className="pr-print">{SL.map(s => <section key={s.key} className="pr-slide pr-page">{s.body}</section>)}</div>

  return (
    <div className="pr">
      <BandTransition trigger={i} colors={['#21664F', '#C3A675', '#79A892', '#92522B']} />
      {i === 0 && <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', pointerEvents: 'none' }}><Terraces opacity={0.12} /></div>}
      <header className="ex-bar" style={{ borderColor: 'var(--hair)', position: 'relative' }}>
        <a href="#/" className="brand"><Mark className="brand-mark" /><span>العرض التقديمي</span></a>
        <div className="ex-keys small muted">← → للتنقل · <kbd>F</kbd> ملء الشاشة</div>
        <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
          <button className="chip" onClick={print}>تصدير PDF</button>
          <span className="num small muted">{String(i + 1).padStart(2, '0')} / {SL.length}</span>
        </div>
      </header>
      <AnimatePresence mode="wait">
        <motion.section key={SL[i].key} className="pr-slide" initial={{ opacity: 0 }} animate={{ opacity: 1, transition: { delay: 0.55 } }} exit={{ opacity: 0, transition: { duration: 0.3 } }}>
          {SL[i].body}
        </motion.section>
      </AnimatePresence>
      <nav className="ex-nav pr-nav" aria-label="الشرائح">
        <button onClick={() => go(-1)} disabled={i === 0} aria-label="السابق">→</button>
        <div className="ex-dots">{SL.map((s, j) => <button key={s.key} aria-label={`الشريحة ${j + 1}`} aria-current={j === i} onClick={() => setI(j)} />)}</div>
        <button onClick={() => go(1)} disabled={i === SL.length - 1} aria-label="التالي">←</button>
      </nav>
      <motion.div className="ex-progress" style={{ background: 'var(--green)' }} animate={{ scaleX: (i + 1) / SL.length }} transition={{ duration: 0.8, ease: quintOut }} />
    </div>
  )
}
