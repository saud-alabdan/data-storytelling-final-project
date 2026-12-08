import { Rise } from '../components/motion'
import { useEvidence } from '../components/ui'
import { D, datasets, meta } from '../lib/data'
import { fmt } from '../lib/format'

const STEPS = [
  { t: 'التحليل في Colab', d: 'مختبرات الأيام الثلاثة في دفتر واحد: source/colab/Abha_Rural_Tourism.ipynb' },
  { t: 'النقل إلى Python', d: 'كل مختبر دالة مستقلة في analysis/labs.py، بنفس البيانات والحسابات والبذرة العشوائية.' },
  { t: 'فحص المطابقة', d: 'analysis/export.py يقارن 15 رقمًا بمخرجات الدفتر المحفوظة، ويتوقف إذا اختلف أي رقم.' },
  { t: 'بناء السلسلة', d: 'الأدلة والاستنتاجات والتوصيات والقرارات تُكتب في ملف JSON واحد مع روابطها.' },
  { t: 'الواجهة', d: 'React وD3 وMotion. الواجهة تقرأ JSON فقط ولا تحسب أرقامًا جديدة.' },
]

export default function Method() {
  const open = useEvidence()
  return (
    <div className="wrap" style={{ paddingBlock: 'clamp(36px, 5vw, 64px)' }}>
      <div className="eyebrow">البيانات والمنهجية</div>
      <h1 className="display" style={{ fontSize: 'clamp(30px, 4vw, 52px)', margin: '10px 0 14px' }}>ما الذي نعرفه، ومن أين، وحدود معرفتنا</h1>
      <div className="panel" style={{ background: 'var(--sand-soft)', borderColor: 'transparent', color: '#5A4520', maxWidth: 900 }}>{meta.data_note}</div>

      <h2 style={{ fontSize: 24, margin: '56px 0 20px' }}>مسار الحساب</h2>
      <ol className="pipeline">
        {STEPS.map((s, i) => (
          <Rise key={s.t} i={i}>
            <li><span className="idx">{String(i + 1).padStart(2, '0')}</span><b>{s.t}</b><span className="small muted">{s.d}</span></li>
          </Rise>
        ))}
      </ol>

      <h2 style={{ fontSize: 24, margin: '56px 0 6px' }}>فحوص المطابقة مع الدفتر</h2>
      <p className="muted small" style={{ margin: '0 0 16px' }}>كل رقم هنا أعيد حسابه، ثم قورن بما يعرضه دفتر Colab قبل بناء الموقع.</p>
      <div className="checks">
        {meta.checks.map(c => (
          <div key={c.name}><span style={{ color: 'var(--green)', fontWeight: 700 }}>✓</span><span>{c.name}</span><b className="num">{fmt(c.value, Number.isInteger(c.value) ? 0 : 2)}</b></div>
        ))}
      </div>

      <h2 style={{ fontSize: 24, margin: '56px 0 20px' }}>بطاقات البيانات</h2>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', gap: 16 }}>
        {datasets.map((d, i) => (
          <Rise key={d.id} i={i % 3}>
            <article className="panel" style={{ height: '100%', display: 'grid', gap: 10, alignContent: 'start' }}>
              <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
                <button className="chip id" onClick={() => open(d.id)}>{d.id} ←</button><span className="chip">{d.lab}</span>
              </div>
              <h3 style={{ fontSize: 18 }}>{d.title}</h3>
              <span className="chip sim" style={{ justifySelf: 'start' }}>{d.nature}</span>
              <dl className="small" style={{ display: 'grid', gridTemplateColumns: 'auto 1fr', gap: '4px 14px', margin: 0 }}>
                <dt className="muted">وحدة السجل</dt><dd style={{ margin: 0 }}>{d.grain}</dd>
                <dt className="muted">الصفوف</dt><dd style={{ margin: 0 }} className="num">{fmt(d.rows)}</dd>
                <dt className="muted">الحقول</dt><dd style={{ margin: 0 }}>{d.fields.join('، ')}</dd>
                <dt className="muted">خلايا الدفتر</dt><dd style={{ margin: 0 }} className="num">{d.cells.join(', ')}</dd>
              </dl>
              <p className="small" style={{ margin: 0, color: 'var(--ink-2)', borderTop: '1px solid var(--hair-2)', paddingTop: 10 }}><b>القيود: </b>{d.limits}</p>
            </article>
          </Rise>
        ))}
      </div>

      <h2 style={{ fontSize: 24, margin: '56px 0 20px' }}>مفاهيم الدورة في المشروع</h2>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 1, background: 'var(--hair)', border: '1px solid var(--hair)' }}>
        {(D.course as { day: number; title: string; sessions: string[]; evidence: string[] }[]).map(c => (
          <div key={c.day} style={{ background: 'var(--card)', padding: 22 }}>
            <div className="idx">اليوم {c.day}</div>
            <h3 style={{ fontSize: 18, margin: '8px 0 10px' }}>{c.title}</h3>
            <ul className="small" style={{ margin: 0, paddingInlineStart: 18, color: 'var(--ink-2)' }}>{c.sessions.map(s => <li key={s}>{s}</li>)}</ul>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 12 }}>{c.evidence.map(e => <button key={e} className="chip id" onClick={() => open(e)}>{e}</button>)}</div>
          </div>
        ))}
      </div>

      <h2 style={{ fontSize: 24, margin: '56px 0 14px' }}>ملاحظات على الدفتر الأصلي</h2>
      <ul style={{ color: 'var(--ink-2)', maxWidth: '80ch', paddingInlineStart: 20 }}>
        <li>خلية اللوحة الأخيرة (28) تتوقف بخطأ <code>KeyError: 'origin'</code>، لأن أسماء متغيرات مثل <code>visitors</code> و<code>rates</code> و<code>data</code> يعاد تعريفها بين المختبرات. هذا المشروع يعزل كل مختبر في دالة مستقلة.</li>
        <li>أسماء بعض المواقع وأعداد زوارها تختلف بين التطبيقين 2.2 و3.1 (مثل «تلفريك أبها» 100,822 زائرًا و«التلفريك» 100,000). كل نسخة تُقرأ ضمن تمرينها.</li>
        <li>سلسلة الزوار الشهرية (2.3) تتجاوز سبعمئة ألف زائر سنويًا، وسلسلة «تلال» السنوية (3.3) تبلغ 258 ألفًا. المصدران تمرينان مختلفان، ولا يُجمعان.</li>
      </ul>
    </div>
  )
}
