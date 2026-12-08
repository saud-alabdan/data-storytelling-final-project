/*
 * حركات الهوية، منقولة من مكتبة Motion Prompt بأرقامها الأصلية
 * Motion Prompt #005 · #007 · #080 · #045 · #018 · #002 · #004 · #009 — MIT License (c) 2026 Shohei Ohtaki
 * https://showheyohtaki.github.io/motion-prompt/
 * التعديلات: الاتجاه معكوس ليبدأ من اليمين (RTL)، والحركة على مستوى الكلمة، والألوان من هوية المشروع.
 */
import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { useSeen, reduced } from '../lib/hooks'
import { fmt } from '../lib/format'

/* منحنيات التليين */
export const quintOut = [0.22, 1, 0.36, 1] as const           // quintic ease-out (#005)
export const cubicInOut = [0.65, 0, 0.35, 1] as const         // cubic ease-in-out (#004 · #045 · #018)
export const easeSig = [0.86, 0, 0.14, 1] as const            // #009
export const backOut = (s = 2.6) => (t: number) => 1 + (s + 1) * Math.pow(t - 1, 3) + s * Math.pow(t - 1, 2) // #002

/* -------------------------------------------------------------------------
 * #005 الكشف بالقناع: السطر يصعد من خلف حافة غير مرئية
 * الدخول 0.35–1.0 ث، من 120px تحت الموضع (نسبيًا: 110%)، quintic ease-out
 * ---------------------------------------------------------------------- */
export function MaskReveal({ children, delay = 0, as: Tag = 'span', className, play = true }:
  { children: ReactNode; delay?: number; as?: 'span' | 'div'; className?: string; play?: boolean }) {
  const [ref, seen] = useSeen<HTMLSpanElement>('0px')
  const go = play && seen
  return (
    <Tag ref={ref as never} className={className} style={{ display: Tag === 'span' ? 'inline-block' : 'block', overflow: 'hidden', verticalAlign: 'bottom', paddingBottom: '0.08em' }}>
      <motion.span
        style={{ display: 'inline-block' }}
        initial={{ y: '110%' }}
        animate={{ y: go ? '0%' : '110%' }}
        transition={{ duration: 0.65, delay: 0.35 + delay, ease: quintOut }}
      >
        {children}
      </motion.span>
    </Tag>
  )
}

/* -------------------------------------------------------------------------
 * #007 العدّ التصاعدي
 * القيمة = الهدف × (1 − (1 − p)^4) خلال 2.45 ث، ثم ارتداد صغير 1 + 0.07·e^(−7t)·cos(15t)
 * ---------------------------------------------------------------------- */
export function CountUp({ value, decimals = 0, duration = 2.45, prefix = '', suffix = '', className, accent }:
  { value: number; decimals?: number; duration?: number; prefix?: string; suffix?: string; className?: string; accent?: string }) {
  const [ref, seen] = useSeen<HTMLSpanElement>('0px')
  const [shown, setShown] = useState(reduced() ? value : 0)
  const [landed, setLanded] = useState(false)
  const [scale, setScale] = useState(1)
  useEffect(() => {
    if (!seen || reduced()) { if (seen) setLanded(true); return }
    let raf = 0
    const t0 = performance.now()
    const tick = (now: number) => {
      const t = (now - t0) / 1000
      const p = Math.min(1, t / duration)
      setShown(value * (1 - Math.pow(1 - p, 4)))
      if (p >= 1) {
        setLanded(true)
        const tb = t - duration
        if (tb < 0.8) { setScale(1 + 0.07 * Math.exp(-7 * tb) * Math.cos(15 * tb)); raf = requestAnimationFrame(tick) }
        else setScale(1)
        return
      }
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [seen, value, duration])
  return (
    <span ref={ref} className={className} style={{ display: 'inline-block', transform: `scale(${scale})`, transformOrigin: 'right bottom', color: landed && accent ? accent : undefined, transition: 'color .3s', direction: 'ltr', unicodeBidi: 'isolate', fontVariantNumeric: 'lining-nums' }}>
      {prefix}{fmt(shown, decimals)}{suffix}
    </span>
  )
}

/* -------------------------------------------------------------------------
 * #080 قلم التظليل: يُرسم من اليمين تحت الكلمة المفتاحية عند دخولها الشاشة (0.8 ث)
 * ---------------------------------------------------------------------- */
export function Hl({ children, delay = 0 }: { children: ReactNode; delay?: number }) {
  const [ref, seen] = useSeen<HTMLSpanElement>('-20% 0px')
  const [on, setOn] = useState(false)
  useEffect(() => { if (seen) { const t = setTimeout(() => setOn(true), delay * 1000); return () => clearTimeout(t) } }, [seen, delay])
  return <span ref={ref} className={`hl ${on ? 'on' : ''}`}>{children}</span>
}

/* -------------------------------------------------------------------------
 * #002 التتابع: تأخير 0.15 + 0.12·i ث، ومدة 0.5 ث بتليين backOut (s = 2.6)
 * ---------------------------------------------------------------------- */
export const stagger = (i: number, base = 0.15, step = 0.12) => ({ duration: 0.5, delay: base + step * i, ease: backOut(2.6) })

export function Rise({ children, i = 0, className, y = 18 }: { children: ReactNode; i?: number; className?: string; y?: number }) {
  const [ref, seen] = useSeen<HTMLDivElement>()
  return (
    <motion.div ref={ref} className={className} initial={{ opacity: 0, y }} animate={seen ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.7, delay: 0.08 * i, ease: quintOut }}>
      {children}
    </motion.div>
  )
}

/* -------------------------------------------------------------------------
 * #045 المسح: حافة رأسية تتحرك من اليمين إلى اليسار وتكشف الصورة التالية خلفها
 * 1.1 ث، cubic-bezier(0.65,0,0.35,1)، حافة 4px تظهر أثناء الحركة فقط
 * ---------------------------------------------------------------------- */
export function Wipe({ a, b, showB, edge = 'var(--clay)' }: { a: ReactNode; b: ReactNode; showB: boolean; edge?: string }) {
  const [p, setP] = useState(showB ? 1 : 0)
  const [moving, setMoving] = useState(false)
  const first = useRef(true)
  useEffect(() => {
    if (first.current) { first.current = false; return }
    if (reduced()) { setP(showB ? 1 : 0); return }
    let raf = 0
    const from = showB ? 0 : 1, to = showB ? 1 : 0
    const t0 = performance.now()
    const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)
    setMoving(true)
    const tick = (now: number) => {
      const t = Math.min(1, (now - t0) / 1100)
      setP(from + (to - from) * ease(t))
      if (t < 1) raf = requestAnimationFrame(tick); else setMoving(false)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [showB])
  const cut = `${(1 - p) * 100}%`
  return (
    <div style={{ position: 'relative', display: 'grid' }}>
      <div style={{ gridArea: '1/1', clipPath: `inset(0 ${p * 100}% 0 0)` }}>{a}</div>
      <div style={{ gridArea: '1/1', clipPath: `inset(0 0 0 ${cut})` }} aria-hidden={!showB}>{b}</div>
      {moving && <div style={{ position: 'absolute', top: 0, bottom: 0, left: cut, width: 4, marginLeft: -2, background: edge, pointerEvents: 'none' }} />}
    </div>
  )
}

/* -------------------------------------------------------------------------
 * #018 الانتقال بالأشرطة: أربعة أشرطة مائلة تغطي الإطار ثم تنكشف عن المشهد التالي
 * التغطية 0.62 ث، تأخير كل شريط 14% من المرحلة، cubic ease-in-out على 58% من المرحلة
 * ---------------------------------------------------------------------- */
export function BandTransition({ trigger, colors }: { trigger: number; colors: string[] }) {
  const [run, setRun] = useState(0)
  const first = useRef(true)
  useEffect(() => { if (first.current) { first.current = false; return } if (!reduced()) setRun(r => r + 1) }, [trigger])
  const phase = 0.62
  return (
    <AnimatePresence>
      {run > 0 && (
        <motion.div key={run} style={{ position: 'fixed', inset: 0, zIndex: 60, pointerEvents: 'none', display: 'grid', gridTemplateRows: 'repeat(4, 1fr)' }}
          initial={{ opacity: 1 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onAnimationComplete={() => setTimeout(() => setRun(0), 1300)}>
          {colors.map((c, i) => (
            <motion.div key={i} style={{ background: c, clipPath: 'polygon(6% 0, 100% 0, 100% 100%, 0 100%)' }}
              initial={{ x: '110%' }}
              animate={{ x: ['110%', '0%', '0%', '-110%'] }}
              transition={{ duration: phase * 2 + 0.12, times: [0, 0.48, 0.55, 1], delay: phase * 0.14 * i * 0.5, ease: cubicInOut }} />
          ))}
        </motion.div>
      )}
    </AnimatePresence>
  )
}

/* -------------------------------------------------------------------------
 * #004 رسم الخط: المسار يُرسم من بدايته، cubic ease-in-out، 1.55 ث
 * ---------------------------------------------------------------------- */
export function DrawPath({ d, stroke, width = 2, delay = 0, play = true, dash }: { d: string; stroke: string; width?: number; delay?: number; play?: boolean; dash?: string }) {
  return (
    <motion.path d={d} fill="none" stroke={stroke} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={dash}
      initial={{ pathLength: dash ? 1 : 0, opacity: dash ? 0 : 1 }}
      animate={play ? { pathLength: 1, opacity: 1 } : {}}
      transition={{ duration: 1.55, delay: 0.4 + delay, ease: cubicInOut }} />
  )
}
