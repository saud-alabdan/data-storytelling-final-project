import { AnimatePresence, motion } from 'motion/react'
import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react'
import { DS, EV, IN, RC, chainFor } from '../lib/data'
import { quintOut } from './motion'

/* ---------------------------------------------------------------- tooltip */
type Tip = { x: number; y: number; html: ReactNode } | null
const TipCtx = createContext<(t: Tip) => void>(() => {})
export const useTip = () => useContext(TipCtx)

export function TipProvider({ children }: { children: ReactNode }) {
  const [tip, setTip] = useState<Tip>(null)
  return (
    <TipCtx.Provider value={setTip}>
      {children}
      {tip && (
        <div className="tooltip" role="status" style={{ left: Math.min(tip.x + 14, window.innerWidth - 230), top: Math.max(8, tip.y - 14), transform: 'translateY(-100%)' }}>
          {tip.html}
        </div>
      )}
    </TipCtx.Provider>
  )
}

/** خصائص الحدث المشتركة لعلامات الرسم: hover + focus بلوحة المفاتيح */
export function tipProps(set: (t: Tip) => void, html: ReactNode) {
  return {
    tabIndex: 0,
    onMouseMove: (e: React.MouseEvent) => set({ x: e.clientX, y: e.clientY, html }),
    onMouseLeave: () => set(null),
    onFocus: (e: React.FocusEvent) => { const r = (e.target as Element).getBoundingClientRect(); set({ x: r.left + r.width / 2, y: r.top, html }) },
    onBlur: () => set(null),
  }
}

/* --------------------------------------------------------- evidence drawer */
const EvCtx = createContext<(id: string | null) => void>(() => {})
export const useEvidence = () => useContext(EvCtx)

export function EvidenceProvider({ children }: { children: ReactNode }) {
  const [id, setId] = useState<string | null>(null)
  const open = useCallback((x: string | null) => setId(x), [])
  useEffect(() => {
    const k = (e: KeyboardEvent) => { if (e.key === 'Escape') setId(null) }
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [])
  return (
    <EvCtx.Provider value={open}>
      {children}
      <AnimatePresence>
        {id && (
          <>
            <motion.div className="drawer-backdrop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setId(null)} />
            <motion.aside className="drawer" role="dialog" aria-label="سلسلة الأدلة"
              initial={{ x: '-100%' }} animate={{ x: 0 }} exit={{ x: '-100%' }} transition={{ duration: 0.55, ease: quintOut }}>
              <Trail id={id} onClose={() => setId(null)} onPick={setId} />
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </EvCtx.Provider>
  )
}

const KIND: Record<string, string> = { D: 'قرار', R: 'توصية', I: 'استنتاج', E: 'دليل', DS: 'مجموعة بيانات' }
const kindOf = (id: string) => (id.startsWith('DS') ? 'DS' : id[0])

function Trail({ id, onClose, onPick }: { id: string; onClose: () => void; onPick: (id: string) => void }) {
  const c = chainFor(id)
  const head = EV[id] ?? IN[id] ?? RC[id] ?? DS[id]
  const Step = ({ k, x, title, children }: { k: string; x: string; title: string; children?: ReactNode }) => (
    <div className="trail-step" style={{ opacity: x === id ? 1 : 0.92 }}>
      <div className="trail-kind">
        <button className="chip id" onClick={() => onPick(x)} style={{ marginInlineEnd: 8, fontWeight: x === id ? 700 : 500, borderColor: x === id ? 'var(--ink)' : undefined }}>{x}</button>
        {KIND[k]}
      </div>
      <div className="trail-title">{title}</div>
      {children}
    </div>
  )
  return (
    <>
      <div className="drawer-head">
        <div>
          <div className="eyebrow">سلسلة الأدلة</div>
          <div style={{ fontWeight: 700 }}>{(head as { title?: string })?.title ?? id}</div>
        </div>
        <button className="icon-btn" onClick={onClose} aria-label="إغلاق">✕</button>
      </div>
      <div className="drawer-body">
        <p className="small muted" style={{ margin: 0 }}>
          من القرار نزولًا إلى البيانات. اضغط أي رمز لإعادة بناء السلسلة حوله.
        </p>
        <div className="trail">
          {c.decisions.map(d => <Step key={d.id} k="D" x={d.id} title={d.title}><p className="small muted" style={{ margin: '4px 0 0' }}>{d.why}</p></Step>)}
          {c.recommendations.map(r => (
            <Step key={r.id} k="R" x={r.id} title={r.title}>
              <p className="small" style={{ margin: '4px 0 6px', color: 'var(--ink-2)' }}>{r.action}</p>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                <span className="chip">الأثر: {r.impact}</span><span className="chip">الجهد: {r.effort}</span><span className="chip">{r.horizon}</span>
              </div>
            </Step>
          ))}
          {c.insights.map(i => (
            <Step key={i.id} k="I" x={i.id} title={i.title}>
              <p className="small" style={{ margin: '4px 0 6px', color: 'var(--ink-2)' }}>{i.text}</p>
              <span className="chip">درجة الثقة: {i.confidence}</span>
            </Step>
          ))}
          {c.evidence.map(e => (
            <Step key={e.id} k="E" x={e.id} title={e.title}>
              <p className="small muted" style={{ margin: '4px 0 0' }}><b style={{ color: 'var(--ink-2)', fontWeight: 500 }}>طريقة الحساب:</b> {e.method}</p>
              <p className="small muted" style={{ margin: '2px 0 0' }}><b style={{ color: 'var(--ink-2)', fontWeight: 500 }}>مفهوم الدورة:</b> {e.concept}</p>
            </Step>
          ))}
          {c.datasets.map(d => (
            <Step key={d.id} k="DS" x={d.id} title={d.title}>
              <div className="small" style={{ display: 'grid', gap: 2, marginTop: 4, color: 'var(--ink-2)' }}>
                <span>{d.lab} · خلايا الدفتر <span className="num">{d.cells.join(', ')}</span></span>
                <span>الوحدة: {d.grain} · <span className="num">{d.rows.toLocaleString('en-US')}</span> صف</span>
                <span><span className="chip sim">{d.nature}</span></span>
                <span className="muted">{d.limits}</span>
              </div>
            </Step>
          ))}
        </div>
      </div>
    </>
  )
}

/* ----------------------------------------------------------------- figure */
export function Figure({ title, sub, ev, children, table, extra, legend }:
  { title: ReactNode; sub?: ReactNode; ev?: string; children: ReactNode; table?: ReactNode; extra?: ReactNode; legend?: ReactNode }) {
  const [asTable, setAsTable] = useState(false)
  const open = useEvidence()
  const e = ev ? EV[ev] : undefined
  return (
    <figure className="figure">
      <div className="figure-head">
        <div>
          <div className="figure-title">{title}</div>
          {sub && <div className="figure-sub">{sub}</div>}
        </div>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center', flex: 'none' }}>
          {extra}
          {table && (
            <div className="toggle" role="group" aria-label="طريقة العرض">
              <button aria-pressed={!asTable} onClick={() => setAsTable(false)}>رسم</button>
              <button aria-pressed={asTable} onClick={() => setAsTable(true)}>جدول</button>
            </div>
          )}
        </div>
      </div>
      {legend && <div className="legend" style={{ marginBottom: 10 }}>{legend}</div>}
      {asTable && table ? <div style={{ overflowX: 'auto' }}>{table}</div> : children}
      {e && (
        <figcaption className="figure-foot">
          <button className="chip id" onClick={() => open(e.id)} title="افتح سلسلة الأدلة">{e.id} ←</button>
          <span>المصدر: {DS[e.dataset].title} ({DS[e.dataset].lab})</span>
          <span className="chip sim">{DS[e.dataset].nature}</span>
        </figcaption>
      )}
    </figure>
  )
}

export function Table({ cols, rows }: { cols: string[]; rows: (ReactNode)[][] }) {
  return (
    <table className="datatable">
      <thead><tr>{cols.map(c => <th key={c}>{c}</th>)}</tr></thead>
      <tbody>{rows.map((r, i) => <tr key={i}>{r.map((c, j) => <td key={j}>{c}</td>)}</tr>)}</tbody>
    </table>
  )
}
