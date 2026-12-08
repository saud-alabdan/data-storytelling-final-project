import { motion } from 'motion/react'
import { CountUp, MaskReveal, Rise, quintOut } from '../components/motion'
import { QattRule } from '../components/Qatt'
import { ComplaintCalculator, MixSimulator } from '../components/Simulators'
import { decisions, labs, meta } from '../lib/data'

const REPO = 'https://github.com/saud-alabdan/data-storytelling-final-project'
const NOTEBOOK = 'https://colab.research.google.com/github/saud-alabdan/data-storytelling-final-project/blob/main/source/colab/Abha_Rural_Tourism.ipynb'

/* المؤشرات الأربعة تحت الهيرو */
export function LandingKpis() {
  const l23 = labs.l23, l22 = labs.l22, l24 = labs.l24
  const farm = l22.sites.find((s: { site: string }) => s.site === 'مزارع المدرجات')
  const items: { v: number; d: number; t: string; s: string; suf?: string }[] = [
    { v: l23.peak_index, d: 2, t: 'مؤشر يوليو الموسمي', s: `مقابل ${l23.low_index} في يناير` },
    { v: labs.l21.r_weekly, d: 2, t: 'ارتباط التذاكر بالإشغال', s: `أسبوعيًا، على ${labs.l21.weeks ?? 156} أسبوعًا` },
    { v: farm.rate, d: 1, t: 'شكوى لكل 1,000 زائر', s: 'في مزارع المدرجات، الأعلى معدلًا' },
    { v: l24.overall2025, d: 2, t: 'متوسط الرضا 2025', s: `من ${l24.overall2024} في 2024، مع تحسن كل فئة` },
  ]
  return (
    <section id="kpis" className="wrap" style={{ paddingBlock: 'clamp(48px, 6vw, 84px)' }}>
      <motion.div className="eyebrow" initial={{ opacity: 0, y: 10 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.6, ease: quintOut }}>المؤشرات الرئيسية</motion.div>
      <div className="kpi4">
        {items.map((x, i) => (
          <Rise key={x.t} i={i}>
            <div className="kpi4-v"><CountUp value={x.v} decimals={x.d} suffix={x.suf} accent="var(--green)" /></div>
            <div className="kpi4-t">{x.t}</div>
            <div className="small muted">{x.s}</div>
          </Rise>
        ))}
      </div>
    </section>
  )
}

/* قسم التفاعل */
export function LandingSimulators() {
  return (
    <section className="sims">
      <QattRule />
      <div className="wrap section">
        <div className="eyebrow">تفاعل</div>
        <h2 className="display" style={{ fontSize: 'clamp(30px, 4vw, 54px)', margin: '14px 0 10px', maxWidth: '22ch' }}>
          <MaskReveal as="div">لا تكتفِ بالقراءة، حرّك الأرقام</MaskReveal>
        </h2>
        <p className="lede" style={{ marginBottom: 36 }}>أداتان مبنيتان على أرقام الدفتر نفسها، تثبتان استنتاجين أمامك مباشرة.</p>
        <div className="simu-grid">
          <MixSimulator />
          <ComplaintCalculator />
        </div>
      </div>
    </section>
  )
}

/* القرارات ثم روابط التعمق */
export function LandingClose() {
  const modes = [
    { href: '#/dashboard', t: 'لوحة المؤشرات', d: 'ستة مؤشرات، والنزول إلى التفصيل ثم السجلات' },
    { href: '#/executive', t: 'العرض التنفيذي', d: 'تسع شرائح للمدير، بلوحة المفاتيح' },
    { href: '#/evidence', t: 'سلسلة الأدلة', d: 'من القرار إلى خلية الدفتر' },
    { href: '#/method', t: 'البيانات والمنهجية', d: 'فحوص المطابقة وبطاقات البيانات' },
    { href: '#/presentation', t: 'العرض التقديمي', d: 'ثلاث عشرة شريحة مع تصدير PDF' },
    { href: '#/overview', t: 'دليل الأوضاع', d: 'الصفحة الرئيسية الأولى للمشروع' },
  ]
  return (
    <>
      <section className="wrap section">
        <div className="eyebrow">المطلوب اليوم</div>
        <h2 className="display" style={{ fontSize: 'clamp(30px, 4vw, 54px)', margin: '14px 0 32px' }}>
          <MaskReveal as="div">ثلاثة قرارات</MaskReveal>
        </h2>
        <div className="asks3">
          {decisions.map((d, i) => (
            <motion.div key={d.id} className="ask" initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.12, duration: 0.7, ease: quintOut }}>
              <div className="ask-verb">{d.ask}</div>
              <h3>{d.title}</h3>
              <p className="small muted">{d.why}</p>
            </motion.div>
          ))}
        </div>
      </section>

      <QattRule />
      <section style={{ background: 'var(--paper-2)' }}>
        <div className="wrap section">
          <div className="more">
            <div>
              <div className="eyebrow">للتعمق</div>
              <h2 className="display" style={{ fontSize: 'clamp(26px, 3vw, 40px)', margin: '12px 0 12px' }}>المصدر والأوضاع الأخرى</h2>
              <p className="muted" style={{ maxWidth: '44ch' }}>{meta.data_note}</p>
              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 18 }}>
                <a className="btn" href={NOTEBOOK} target="_blank" rel="noreferrer">الدفتر على Colab <span className="arrow">↗</span></a>
                <a className="btn ghost" href={REPO} target="_blank" rel="noreferrer">المستودع على GitHub</a>
              </div>
            </div>
            <div className="mode-links">
              {modes.map(m => (
                <a key={m.href} href={m.href}><b>{m.t}</b><span className="small muted">{m.d}</span><span className="arrow">←</span></a>
              ))}
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
