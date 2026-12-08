import { motion } from 'motion/react'
import { useMemo, useState } from 'react'
import { quintOut } from '../components/motion'
import { useEvidence } from '../components/ui'
import { connected, datasets, decisions, evidence, insights, recommendations } from '../lib/data'

const COLS = [
  { k: 'D', t: 'القرارات', items: decisions.map(d => ({ id: d.id, title: d.title, sub: d.ask })) },
  { k: 'R', t: 'التوصيات', items: recommendations.map(r => ({ id: r.id, title: r.title, sub: `الأثر ${r.impact} · الجهد ${r.effort}` })) },
  { k: 'I', t: 'الاستنتاجات', items: insights.map(i => ({ id: i.id, title: i.title, sub: `الثقة: ${i.confidence}` })) },
  { k: 'E', t: 'الأدلة', items: evidence.map(e => ({ id: e.id, title: e.title, sub: e.concept })) },
  { k: 'DS', t: 'البيانات', items: datasets.map(d => ({ id: d.id, title: d.title, sub: d.lab })) },
]

export default function EvidenceView() {
  const [sel, setSel] = useState<string | null>('D1')
  const [hover, setHover] = useState<string | null>(null)
  const focus = hover ?? sel
  const on = useMemo(() => (focus ? connected(focus) : null), [focus])
  const open = useEvidence()
  return (
    <div className="wrap" style={{ paddingBlock: 'clamp(36px, 5vw, 64px)' }}>
      <div className="eyebrow">سلسلة الأدلة</div>
      <h1 className="display" style={{ fontSize: 'clamp(30px, 4vw, 52px)', margin: '10px 0 8px' }}>كل قرار يُتتبع حتى خلية الحساب</h1>
      <p className="muted" style={{ margin: '0 0 28px', maxWidth: '70ch' }}>
        اختر أي عنصر لإضاءة كل ما يتصل به في الاتجاهين: من القرار نزولًا إلى البيانات، ومن مجموعة البيانات صعودًا إلى القرارات التي تعتمد عليها. الضغط المزدوج يفتح السلسلة كاملة.
      </p>
      <div className="ev-grid">
        {COLS.map((c, ci) => (
          <div key={c.k} className="ev-col">
            <div className="ev-col-head"><span>{c.t}</span><span className="num muted">{c.items.length}</span></div>
            {c.items.map((x, i) => {
              const lit = !on || on.has(x.id)
              return (
                <motion.button key={x.id} className="ev-node" data-sel={sel === x.id || undefined}
                  initial={{ opacity: 0, y: 12 }} animate={{ opacity: lit ? 1 : 0.22, y: 0 }} transition={{ duration: 0.45, delay: ci * 0.06 + i * 0.02, ease: quintOut }}
                  onMouseEnter={() => setHover(x.id)} onMouseLeave={() => setHover(null)} onFocus={() => setHover(x.id)} onBlur={() => setHover(null)}
                  onClick={() => setSel(sel === x.id ? null : x.id)} onDoubleClick={() => open(x.id)}>
                  <span className="chip id" style={{ alignSelf: 'flex-start' }}>{x.id}</span>
                  <span className="ev-title">{x.title}</span>
                  <span className="ev-sub">{x.sub}</span>
                </motion.button>
              )
            })}
          </div>
        ))}
      </div>
      {sel && (
        <div style={{ marginTop: 24, display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
          <span className="muted small">المحدد: <b className="num" style={{ color: 'var(--ink)' }}>{sel}</b> · {on ? on.size - 1 : 0} عنصرًا متصلًا</span>
          <button className="btn" onClick={() => open(sel)}>افتح السلسلة كاملة <span className="arrow">←</span></button>
        </div>
      )}
    </div>
  )
}
