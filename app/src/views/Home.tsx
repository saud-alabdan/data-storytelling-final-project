import { motion } from 'motion/react'
import { CountUp, Hl, MaskReveal, Rise, quintOut } from '../components/motion'
import { Terraces } from '../components/Mark'
import { labs, meta, decisions, evidence, insights, recommendations } from '../lib/data'

const MODES = [
  { href: '#/executive', n: '01', t: 'العرض التنفيذي', d: 'ثلاثة قرارات أمام المدير. لكل قرار رقم، ومعنى، ودليل يُفتح بضغطة.', key: 'للمدير' },
  { href: '#/story', n: '02', t: 'قصة البيانات', d: 'رحلة بالتمرير من موسمية الطلب إلى تجربة الزائر، ثم إلى التوصية.', key: 'للقراءة' },
  { href: '#/dashboard', n: '03', t: 'لوحة المؤشرات', d: 'ستة مؤشرات رئيسية، والضغط على أي بطاقة ينزل إلى التفاصيل ثم إلى السجلات.', key: 'للاستكشاف' },
  { href: '#/evidence', n: '04', t: 'سلسلة الأدلة', d: 'كل توصية متصلة بالاستنتاج والدليل والبيانات وخلية الدفتر التي جاءت منها.', key: 'للتحقق' },
]

export default function Home() {
  const l23 = labs.l23, l22 = labs.l22, l24 = labs.l24
  return (
    <>
      <section style={{ position: 'relative', overflow: 'hidden', borderBottom: '1px solid var(--hair)' }}>
        <Terraces />
        <div className="wrap" style={{ position: 'relative', paddingBlock: 'clamp(72px, 11vw, 150px) clamp(56px, 8vw, 110px)' }}>
          <motion.div className="eyebrow" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }}>
            {meta.course} · {meta.academy}
          </motion.div>
          <h1 className="display" style={{ fontSize: 'clamp(44px, 7.4vw, 104px)', margin: '22px 0 0', lineHeight: 1.12 }}>
            <MaskReveal as="div">السياحة الريفية</MaskReveal>
            <MaskReveal as="div" delay={0.12}><span style={{ color: 'var(--green)' }}>في أبها</span></MaskReveal>
          </h1>
          <motion.p className="lede" style={{ marginTop: 28 }} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.1, duration: 0.8, ease: quintOut }}>
            تحليل لبيانات تدريبية عن الطلب والإشغال والشكاوى والرضا، يقود إلى <Hl delay={1.6}>ثلاثة قرارات</Hl> قابلة للتنفيذ،
            وكل قرار يمكن تتبعه حتى خلية الحساب في الدفتر.
          </motion.p>
          <motion.div style={{ display: 'flex', gap: 12, marginTop: 36, flexWrap: 'wrap' }} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.4 }}>
            <a className="btn" href="#/executive">ابدأ العرض التنفيذي <span className="arrow">←</span></a>
            <a className="btn ghost" href="#/story">اقرأ القصة</a>
          </motion.div>
        </div>
      </section>

      <section className="wrap" style={{ paddingBlock: 'clamp(48px, 6vw, 80px)' }}>
        <div className="grid-3" style={{ gridTemplateColumns: 'repeat(4, 1fr)', gap: 0 }}>
          {[
            { v: l23.peak_index, d: 2, t: 'مؤشر يوليو الموسمي', s: `مقابل ${l23.low_index} في يناير` },
            { v: l22.sites.find((s: { site: string }) => s.site === 'مزارع المدرجات').rate, d: 1, t: 'شكوى لكل 1,000 زائر', s: 'في مزارع المدرجات، الأعلى معدلًا' },
            { v: l24.overall2025, d: 2, t: 'متوسط الرضا 2025', s: `من ${l24.overall2024} في 2024، مع تحسن كل فئة` },
            { v: labs.l21.r_weekly, d: 2, t: 'ارتباط التذاكر بالإشغال', s: 'أسبوعيًا، على 156 أسبوعًا' },
          ].map((x, i) => (
            <Rise key={x.t} i={i} className="kpi-cell">
              <div style={{ paddingInline: i ? 24 : 0, borderInlineStart: i ? '1px solid var(--hair)' : 0 }}>
                <div style={{ fontSize: 'clamp(38px, 4.2vw, 56px)', fontWeight: 700, lineHeight: 1.1, letterSpacing: '-.02em' }}>
                  <CountUp value={x.v} decimals={x.d} accent="var(--green)" />
                </div>
                <div style={{ fontWeight: 500, marginTop: 8 }}>{x.t}</div>
                <div className="small muted">{x.s}</div>
              </div>
            </Rise>
          ))}
        </div>
      </section>

      <section style={{ background: 'var(--paper-2)', borderBlock: '1px solid var(--hair)' }}>
        <div className="wrap section" style={{ paddingBlock: 'clamp(56px, 7vw, 96px)' }}>
          <div className="eyebrow">أربعة مداخل لنفس الأدلة</div>
          <h2 className="display" style={{ fontSize: 'clamp(28px, 3.4vw, 44px)', margin: '14px 0 36px', maxWidth: '22ch' }}>اختر طريقة القراءة حسب الجمهور</h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 1, background: 'var(--hair)', border: '1px solid var(--hair)' }}>
            {MODES.map((m, i) => (
              <Rise key={m.href} i={i}>
                <a href={m.href} className="mode-card" style={{ display: 'block', height: '100%', background: 'var(--card)', padding: 28, textDecoration: 'none' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                    <span className="idx" style={{ fontSize: 15 }}>{m.n}</span>
                    <span className="chip">{m.key}</span>
                  </div>
                  <h3 style={{ fontSize: 22, margin: '42px 0 10px' }}>{m.t}</h3>
                  <p className="muted small" style={{ margin: 0 }}>{m.d}</p>
                  <div style={{ marginTop: 24, fontSize: 14, fontWeight: 500, color: 'var(--green)' }}>افتح ←</div>
                </a>
              </Rise>
            ))}
          </div>
        </div>
      </section>

      <section className="wrap section">
        <div className="grid-2" style={{ alignItems: 'end' }}>
          <div>
            <div className="eyebrow">بنية المشروع</div>
            <h2 className="display" style={{ fontSize: 'clamp(28px, 3.4vw, 44px)', margin: '14px 0 18px' }}>من الخلية إلى القرار</h2>
            <p className="lede" style={{ fontSize: 18 }}>
              كل رقم في هذا الموقع يُحسب من جديد بلغة Python بنفس منطق دفتر Colab، ثم يُفحص مقابل المخرجات المحفوظة في الدفتر قبل النشر.
            </p>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 8, textAlign: 'center' }}>
            {[
              { n: 9, t: 'مجموعات بيانات' }, { n: evidence.length, t: 'دليلًا' }, { n: insights.length, t: 'استنتاجات' },
              { n: recommendations.length, t: 'توصيات' }, { n: decisions.length, t: 'قرارات' },
            ].map((x, i) => (
              <Rise key={x.t} i={i}>
                <div style={{ borderTop: `3px solid ${i === 4 ? 'var(--green)' : 'var(--hair)'}`, paddingTop: 12 }}>
                  <div style={{ fontSize: 34, fontWeight: 700 }}><CountUp value={x.n} duration={1.4} /></div>
                  <div className="small muted">{x.t}</div>
                </div>
              </Rise>
            ))}
          </div>
        </div>
        <div className="panel" style={{ marginTop: 48, display: 'flex', gap: 16, alignItems: 'flex-start', background: 'var(--sand-soft)', borderColor: 'transparent' }}>
          <span style={{ fontWeight: 700, color: '#6A4F1F', whiteSpace: 'nowrap' }}>طبيعة البيانات</span>
          <p style={{ margin: 0, color: '#5A4520' }}>{meta.data_note} <a href="#/method">اقرأ بطاقات البيانات والمنهجية</a>.</p>
        </div>
      </section>
    </>
  )
}
