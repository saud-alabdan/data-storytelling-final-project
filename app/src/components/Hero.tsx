import { motion, useScroll, useTransform } from 'motion/react'
import { useRef } from 'react'
import { Hl, MaskReveal, quintOut } from './motion'
import { QattBand } from './Qatt'
import { meta } from '../lib/data'
import { reduced } from '../lib/hooks'

/* صورة الهيرو اختيارية: أي ملف باسم hero في assets يُستخدم تلقائيًا، وإلا تظهر جبال مرسومة */
const found = import.meta.glob('../assets/hero.{jpg,jpeg,webp,avif}', { eager: true, query: '?url', import: 'default' }) as Record<string, string>
const HERO = Object.values(found)[0]

/* جبال مرسومة بطبقات تُستخدم عند غياب الصورة */
function Ridges() {
  const layers = [
    { d: 'M0 520 L120 430 L260 470 L380 360 L520 430 L640 330 L780 410 L900 300 L1040 390 L1180 320 L1320 400 L1440 350 L1440 900 L0 900 Z', f: '#2C5A4B', o: 0.55 },
    { d: 'M0 610 L140 520 L300 580 L420 490 L560 560 L700 470 L860 560 L980 500 L1120 580 L1260 510 L1440 570 L1440 900 L0 900 Z', f: '#1F4A3D', o: 0.8 },
    { d: 'M0 720 L160 640 L320 700 L480 620 L640 690 L820 610 L980 690 L1140 630 L1300 700 L1440 650 L1440 900 L0 900 Z', f: '#16382E', o: 1 },
  ]
  return (
    <svg viewBox="0 0 1440 900" preserveAspectRatio="xMidYMax slice" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
      <defs>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#3E6F5E" /><stop offset="1" stopColor="#A9BFB3" /></linearGradient>
      </defs>
      <rect width="1440" height="900" fill="url(#sky)" />
      {layers.map((l, i) => <path key={i} d={l.d} fill={l.f} opacity={l.o} />)}
    </svg>
  )
}

/* طبقة ضباب: سحب ضبابية واسعة تنساب أفقيًا ببطء */
function Fog({ duration, opacity, top, scale = 1, reverse = false }: { duration: number; opacity: number; top: string; scale?: number; reverse?: boolean }) {
  return (
    <motion.div
      aria-hidden
      style={{
        position: 'absolute', top, insetInline: '-60%', height: `${46 * scale}%`, opacity,
        background: 'radial-gradient(40% 55% at 20% 50%, rgba(238,242,238,.9), transparent 70%), radial-gradient(35% 50% at 55% 45%, rgba(238,242,238,.75), transparent 70%), radial-gradient(45% 60% at 85% 55%, rgba(238,242,238,.85), transparent 70%)',
        filter: 'blur(28px)', willChange: 'transform',
      }}
      initial={{ x: reverse ? '-12%' : '12%', opacity: 0 }}
      animate={{ x: reverse ? '12%' : '-12%', opacity }}
      transition={{ x: { duration, ease: 'linear', repeat: Infinity, repeatType: 'mirror' }, opacity: { duration: 2.4, delay: 0.8 } }}
    />
  )
}

export function CinematicHero({ lean = false }: { lean?: boolean }) {
  const ref = useRef<HTMLElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] })
  const y = useTransform(scrollYProgress, [0, 1], ['0%', '22%'])
  const fade = useTransform(scrollYProgress, [0, 0.85], [1, 0.25])
  const still = reduced()
  return (
    <section ref={ref} className="hero-cine">
      <motion.div className="hero-media" style={still ? undefined : { y, opacity: fade }}>
        {/* #027 الاقتراب: ظهور تدريجي ثم اقتراب بطيء جدًا */}
        <motion.div
          style={{ position: 'absolute', inset: 0 }}
          initial={{ opacity: 0, scale: 1.0 }}
          animate={{ opacity: 1, scale: still ? 1 : 1.12 }}
          transition={{ opacity: { duration: 1.6, delay: 0.3 }, scale: { duration: 26, ease: 'linear' } }}
        >
          {HERO
            ? <img src={HERO} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center 62%' }} />
            : <Ridges />}
        </motion.div>
        {!still && <>
          <Fog duration={60} opacity={0.42} top="38%" />
          <Fog duration={44} opacity={0.3} top="56%" scale={0.8} reverse />
        </>}
        <div className="hero-shade" />
      </motion.div>

      <div className="wrap hero-copy">
        {!lean && <motion.div className="eyebrow" style={{ color: '#E4EBE7' }} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.0 }}>
          {meta.course} · {meta.academy}
        </motion.div>}
        <h1 className="display" style={{ fontSize: 'clamp(46px, 7.6vw, 112px)', margin: '20px 0 0', lineHeight: 1.1, color: '#F6F4EE' }}>
          <MaskReveal as="div" delay={0.85}>السياحة الريفية</MaskReveal>
          <MaskReveal as="div" delay={1.0}><span style={{ color: 'var(--sand)' }}>{lean ? 'فـي أبـهـا' : 'في أبها'}</span></MaskReveal>
        </h1>
        <motion.p className="lede" style={{ marginTop: 26, color: '#E4EBE7', maxWidth: '46ch' }} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.8, duration: 0.8, ease: quintOut }}>
          {lean ? <>كيف نوزّع الطلب على السنة، ونرفع جودة التجربة؟</> : <>كيف نوزّع الطلب على السنة، ونرفع جودة التجربة؟ قراءة لبيانات تدريبية تنتهي إلى <Hl delay={2.4}>ثلاثة قرارات</Hl>.</>}
        </motion.p>
        {!lean && <motion.div style={{ display: 'flex', gap: 12, marginTop: 30, flexWrap: 'wrap', alignItems: 'center' }} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 2.2 }}>
          <a className="btn" href="#kpis" onClick={e => { e.preventDefault(); document.getElementById('kpis')?.scrollIntoView({ behavior: 'smooth' }) }} style={{ background: '#F6F4EE', color: 'var(--ink)', borderColor: '#F6F4EE' }}>ابدأ القراءة <span className="arrow">↓</span></a>
          {!lean && <a className="btn ghost" href="#/executive" style={{ color: '#F6F4EE', borderColor: 'rgba(246,244,238,.45)' }}>العرض التنفيذي</a>}
          <span className="chip sim" style={{ marginInlineStart: 6 }}>بيانات تدريبية</span>
        </motion.div>}
      </div>

      <div className="hero-qatt"><QattBand height={34} delay={2.0} play /></div>
    </section>
  )
}
