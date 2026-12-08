import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { AxisBars, MarketsMultiples, MarketsYearly, MixBars, OccupancyHeat, QualityMeans, RankShift, SeasonalIndex, Simpson, SuppressionTable, VisitorsLine } from '../charts/charts'
import { Hl, MaskReveal, Rise, Wipe, quintOut } from '../components/motion'
import { Terraces } from '../components/Mark'
import { CinematicHero } from '../components/Hero'
import { LandingClose, LandingKpis, LandingSimulators } from './LandingParts'
import { useEvidence } from '../components/ui'
import { DS, EV, labs, recommendations } from '../lib/data'
import { fmt } from '../lib/format'

/* خطوات التمرير: الخطوة النشطة تغيّر حالة الرسم الثابت بجانبها */
export function Scrolly({ steps, render }: { steps: ReactNode[]; render: (i: number) => ReactNode }) {
  const [active, setActive] = useState(0)
  const refs = useRef<(HTMLDivElement | null)[]>([])
  useEffect(() => {
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) setActive(Number((e.target as HTMLElement).dataset.i)) }), { rootMargin: '-45% 0px -45% 0px' })
    refs.current.forEach(r => r && io.observe(r))
    return () => io.disconnect()
  }, [steps.length])
  return (
    <div className="scrolly">
      <div className="scrolly-fig"><div className="scrolly-sticky">{render(active)}</div></div>
      <div className="scrolly-steps">
        {steps.map((s, i) => (
          <div key={i} data-i={i} ref={el => { refs.current[i] = el }} className={`step ${i === active ? 'on' : ''}`}>{s}</div>
        ))}
      </div>
    </div>
  )
}

export function Chapter({ n, kicker, title, children }: { n: string; kicker: string; title: ReactNode; children: ReactNode }) {
  return (
    <section className="chapter">
      <div className="wrap">
        <div className="chapter-head">
          <span className="idx" style={{ fontSize: 'clamp(40px, 5vw, 64px)', lineHeight: 1 }}>{n}</span>
          <div>
            <div className="eyebrow">{kicker}</div>
            <h2 className="display" style={{ fontSize: 'clamp(28px, 3.6vw, 48px)', marginTop: 10, maxWidth: '24ch' }}><MaskReveal as="div">{title}</MaskReveal></h2>
          </div>
        </div>
        {children}
      </div>
    </section>
  )
}

function Ev({ id }: { id: string }) {
  const open = useEvidence()
  return <button className="chip id" onClick={() => open(id)} title={EV[id]?.title}>{id} ←</button>
}

export function Fig({ ev, children, caption }: { ev: string; children: ReactNode; caption?: ReactNode }) {
  return (
    <div className="panel" style={{ padding: 'clamp(16px, 2vw, 24px)' }}>
      {children}
      <div className="figure-foot"><Ev id={ev} /><span>{DS[EV[ev].dataset].title}</span><span className="chip sim">{DS[EV[ev].dataset].nature}</span>{caption}</div>
    </div>
  )
}

export default function Story({ landing = false }: { landing?: boolean }) {
  const l23 = labs.l23, l24 = labs.l24, l22 = labs.l22, l21 = labs.l21, l12 = labs.l12
  const farm = l22.sites.find((s: { site: string }) => s.site === 'مزارع المدرجات')
  const cable = l22.sites.find((s: { site: string }) => s.site === 'تلفريك أبها')
  const [full, setFull] = useState(false)
  return (
    <article className="story">
      {landing ? <><CinematicHero /><LandingKpis /></> : <header style={{ position: 'relative', overflow: 'hidden', borderBottom: '1px solid var(--hair)' }}>
        <Terraces opacity={0.1} />
        <div className="wrap" style={{ position: 'relative', paddingBlock: 'clamp(64px, 9vw, 120px)' }}>
          <div className="eyebrow">قصة البيانات</div>
          <h1 className="display" style={{ fontSize: 'clamp(36px, 5.6vw, 76px)', margin: '18px 0 22px', maxWidth: '18ch' }}>
            <MaskReveal as="div">مدرجات أبها تمتلئ صيفًا،</MaskReveal>
            <MaskReveal as="div" delay={0.12}><span style={{ color: 'var(--green)' }}>والسؤال كيف نوزّع الطلب</span></MaskReveal>
          </h1>
          <p className="lede">ست محطات تقرأ البيانات التدريبية بالترتيب الذي يحتاجه صاحب القرار: متى يأتي الزوار، ومن أين، وماذا يحدث للنزل، وأين تتعثر التجربة، وما الذي يخفيه المتوسط.</p>
        </div>
      </header>}

      <Chapter n="01" kicker="متى يأتي الزوار" title="الطلب موسمي بحدة">
        <Scrolly
          render={i => i < 3
            ? <Fig ev="E01"><SeasonalIndex focus={i === 0 ? 'all' : i === 1 ? 'summer' : 'winter'} /></Fig>
            : <Fig ev="E02"><VisitorsLine showEvents={i >= 3} /></Fig>}
          steps={[
            <><h3>شهر واحد يساوي شهرًا ونصفًا</h3><p>المؤشر الموسمي يقارن كل شهر بمتوسط أشهر 2023. القيمة 1 تعني شهرًا عاديًا.</p></>,
            <><h3>يونيو إلى أغسطس فوق المتوسط</h3><p>يوليو يبلغ <b className="num">{l23.peak_index}</b>، أي <Hl>أعلى من الشهر العادي بـ {fmt((l23.peak_index - 1) * 100)}%</Hl>. هذه الأشهر الثلاثة تحدد الحاجة إلى السعة والكوادر.</p></>,
            <><h3>والشتاء يهبط إلى {l23.low_index}</h3><p>يناير الأدنى، وفبراير وديسمبر قريبان منه. هذا هو الوقت المناسب للصيانة، وللحملات الموجهة للأسواق التي تفضل الشتاء.</p></>,
            <><h3>الفعاليات تكسر النمط</h3><p>ثلاثة أشهر تجاوزت خط الأساس بأكثر من 10%، كلها أشهر فعاليات: أكتوبر 2024 وأكتوبر 2025 (<span className="num">+29%</span>) وفبراير 2025 (<span className="num">+18%</span>).</p><p className="small muted">الزيادات افتراضات ضمن المحاكاة التعليمية.</p></>,
          ]}
        />
      </Chapter>

      <Chapter n="02" kicker="من أين يأتون" title="النمو يأتي من خارج المنطقة">
        <Scrolly
          render={i => i === 0 ? <Fig ev="E08"><MarketsYearly /></Fig> : <Fig ev="E09"><MarketsMultiples /></Fig>}
          steps={[
            <><h3>السوق المحلي يتراجع</h3><p>زوار «تلال» انخفضوا من <span className="num">258</span> ألفًا إلى <span className="num">242</span> ألفًا (<span className="num">−6.2%</span>)، بينما نما الخليج <span className="num">39%</span> وآسيا <span className="num">42%</span> وأوروبا <Hl>56%</Hl>.</p></>,
            <><h3>وكل سوق له موسمه</h3><p>بمقياس موحد بين اللوحات الخمس: الخليج يقفز من <span className="num">6,000</span> في يناير إلى <span className="num">24,600</span> في يوليو، وأوروبا تبلغ ذروتها في <Hl>ديسمبر</Hl>.</p><p>الموسمان متعاكسان، فالسوق الأوروبي يملأ الفراغ الذي يتركه الخليج في الشتاء.</p></>,
          ]}
        />
      </Chapter>

      <Chapter n="03" kicker="ماذا يحدث للنزل" title="التذاكر والإشغال يتحركان معًا">
        <Scrolly
          render={i => <Fig ev={i ? 'E04' : 'E03'}><OccupancyHeat showMedian={i >= 1} /></Fig>}
          steps={[
            <><h3>{fmt(l21.records)} سجل لا تُقرأ نقطةً نقطة</h3><p>40 نزلًا على مدى 1,096 يومًا. الرسم المبعثر يتكدس، فالخريطة الحرارية تُظهر أين تتركز السجلات.</p></>,
            <><h3>الوسيط يكشف الاتجاه</h3><p>وسيط الإشغال يرتفع من <span className="num">20%</span> عند 100–200 تذكرة يوميًا إلى <Hl>{l21.band_medians.at(-1).median}%</Hl> عند 800–900.</p></>,
            <><h3>الارتباط يقوى بالتجميع</h3><p>الارتباط <span className="num">{l21.r_lodge_day}</span> على مستوى النزل في اليوم، و<span className="num">{l21.r_weekly}</span> بعد التجميع الأسبوعي.</p><p className="small muted">المؤشران مولّدان من نمط طلب واحد في المحاكاة، فالعلاقة تصلح مؤشرًا مرافقًا. السببية لم تُختبر.</p></>,
          ]}
        />
      </Chapter>

      <Chapter n="04" kicker="أين تتعثر التجربة" title="العدد يقيس العبء، والمعدل يقيس التجربة">
        <Scrolly
          render={i => i < 2
            ? <Fig ev="E05"><RankShift highlight={i === 0 ? ['تلفريك أبها'] : ['مزارع المدرجات', 'مسار الوادي', 'تلفريك أبها']} /></Fig>
            : <Fig ev="E06"><div className="figure-title" style={{ marginBottom: 12 }}>مزارع المدرجات حسب منطقة القدوم</div><SuppressionTable /></Fig>}
          steps={[
            <><h3>{cable.site} الأكثر شكاوى</h3><p><span className="num">{cable.complaints}</span> شكوى، لكنه يستقبل <span className="num">{fmt(cable.visitors)}</span> زائر. العدد الكبير يعكس حجم الزيارة.</p></>,
            <><h3>المقام يغيّر الترتيب</h3><p>بقسمة الشكاوى على الزوار تصعد <Hl>{farm.site}</Hl> إلى المرتبة الأولى بـ <span className="num">{farm.rate}</span> شكوى لكل 1,000 زائر، يليها مسار الوادي <span className="num">11.4</span>، والتلفريك يهبط إلى المرتبة الخامسة.</p></>,
            <><h3>وبعض الخلايا لا تُنشر</h3><p>قاعدة النشر: 10 شكاوى و1,000 زائر على الأقل. فئتا أوروبا وآسيا لم تبلغا الحد، فحُجبتا. المعدل على أعداد صغيرة يتقلب بشدة، وقد يكشف أفرادًا.</p></>,
          ]}
        />
      </Chapter>

      <Chapter n="05" kicker="ما الذي يخفيه المتوسط" title="كل فئة تحسنت، والمتوسط انخفض">
        <Scrolly
          render={i => <Fig ev="E07"><Simpson step={i + 0} />{i >= 2 && <div style={{ marginTop: 18 }}><div className="small muted" style={{ marginBottom: 6 }}>حصة المستجيبين</div><MixBars /></div>}</Fig>}
          steps={[
            <><h3>أربع فئات، أربعة خطوط صاعدة</h3><p>عسير والخليج وأوروبا وآسيا: كل فئة ارتفع رضاها <span className="num">0.10</span> من 2024 إلى 2025.</p></>,
            <><h3>والمتوسط العام يهبط</h3><p>المتوسط المرجح انخفض من <span className="num">{l24.overall2024}</span> إلى <Hl>{l24.overall2025}</Hl>. هذه مفارقة سيمبسون.</p></>,
            <><h3>السبب: تغيّر مزيج الزوار</h3><p>حصة أوروبا وآسيا قفزت من <span className="num">25%</span> إلى <span className="num">70%</span> من المستجيبين، وهما الأقل رضا.</p></>,
            <><h3>القراءة الصحيحة</h3><p>لو بقي مزيج 2024 ثابتًا لبلغ المتوسط <b className="num">{l24.overall2025_at_2024_mix}</b>. القرار المطلوب يخص تجربة الزوار الدوليين، فأداء الخدمة تحسن في كل فئة.</p></>,
          ]}
        />
      </Chapter>

      <Chapter n="06" kicker="الأمانة في البيانات والرسم" title="قيمة واحدة ومحور واحد قد يغيّران القرار">
        <div className="grid-2" style={{ marginTop: 40 }}>
          <Rise>
            <Fig ev="E12">
              <div className="figure-title" style={{ marginBottom: 10 }}>إقامة مسجلة بـ 999 ليلة</div>
              <QualityMeans />
              <p className="small muted" style={{ margin: '8px 0 0' }}>السجل الخام فيه أيضًا صف مكرر، وإنفاق مفقود بنسبة <span className="num">{l12.missing_spend_pct_overnight}%</span> في الإقامات مع مبيت، ورمز «GCC» بجانب «دول الخليج».</p>
            </Fig>
          </Rise>
          <Rise i={1}>
            <Fig ev="E14">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                <div className="figure-title">الرضا نفسه، بمحورين</div>
                <div className="toggle"><button aria-pressed={!full} onClick={() => setFull(false)}>مقطوع</button><button aria-pressed={full} onClick={() => setFull(true)}>كامل</button></div>
              </div>
              <Wipe showB={full} a={<AxisBars full={false} />} b={<AxisBars full />} />
              <p className="small muted" style={{ margin: '8px 0 0' }}>المحور المقطوع يُظهر انخفاض 2025 بـ <span className="num">40%</span> من ارتفاع الرسم. الانخفاض الفعلي <span className="num">1.9%</span>.</p>
            </Fig>
          </Rise>
        </div>
      </Chapter>

      {landing && <LandingSimulators />}
      <section style={{ background: 'var(--stage)', color: 'var(--stage-ink)' }} className="stage">
        <div className="wrap section">
          <div className="eyebrow">إلى القرار</div>
          <h2 className="display" style={{ fontSize: 'clamp(30px, 4vw, 54px)', margin: '14px 0 36px', maxWidth: '20ch' }}>ست توصيات، مرتبة حسب الأثر والجهد</h2>
          <div className="recs3" style={{ display: 'grid', gap: 1, background: 'var(--stage-hair)' }}>
            <AnimatePresence>
              {recommendations.map((r, i) => (
                <motion.div key={r.id} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.08, duration: 0.7, ease: quintOut }}
                  style={{ background: 'var(--stage)', padding: 24 }}>
                  <div style={{ display: 'flex', gap: 8, marginBottom: 14 }}><Ev id={r.id} /><span className="chip">الأثر {r.impact}</span><span className="chip">الجهد {r.effort}</span></div>
                  <h3 style={{ fontSize: 19, lineHeight: 1.6 }}>{r.title}</h3>
                  <p className="small" style={{ color: 'var(--stage-muted)', margin: '8px 0 0' }}>{r.action}</p>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
          <div style={{ marginTop: 36, display: 'flex', gap: 12, flexWrap: 'wrap' }}>
            <a className="btn" href="#/executive" style={{ background: 'var(--stage-ink)', color: 'var(--stage)', borderColor: 'var(--stage-ink)' }}>العرض التنفيذي <span className="arrow">←</span></a>
            <a className="btn ghost" href="#/evidence" style={{ color: 'var(--stage-ink)', borderColor: 'var(--stage-hair)' }}>سلسلة الأدلة</a>
          </div>
        </div>
      </section>
      {landing && <LandingClose />}
    </article>
  )
}
