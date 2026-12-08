import { motion } from 'motion/react'
import { useId } from 'react'
import { useSeen } from '../lib/hooks'

/*
 * شريط مستوحى من هندسة القط العسيري: أشرطة أفقية متوازية من المثلثات والخطوط المتعرجة،
 * بألوان هوية المشروع. يُرسم من اليمين إلى اليسار (حركة المسح #045 معكوسة للعربية).
 */
const C = { green: '#21664F', sage: '#79A892', sand: '#C3A675', clay: '#92522B', ink: '#173B32' }

export function QattBand({ height = 34, delay = 0, play, tone = 'paper' }: { height?: number; delay?: number; play?: boolean; tone?: 'paper' | 'stage' }) {
  const id = useId().replace(/:/g, '')
  const [ref, seen] = useSeen<HTMLDivElement>()
  const on = play ?? seen
  const u = height / 34
  const bg = tone === 'stage' ? '#0F2A22' : '#F6F4EE'
  return (
    <div ref={ref} aria-hidden style={{ height, overflow: 'hidden', lineHeight: 0 }}>
      <svg width="100%" height={height} preserveAspectRatio="none" style={{ display: 'block' }}>
        <defs>
          <pattern id={`q${id}`} width={24 * u} height={height} patternUnits="userSpaceOnUse">
            <rect width={24 * u} height={height} fill={bg} />
            <rect y={0} width={24 * u} height={3 * u} fill={C.ink} />
            {/* مثلثات علوية */}
            <path d={`M0 ${3 * u} L${12 * u} ${13 * u} L${24 * u} ${3 * u} Z`} fill={C.green} />
            <path d={`M${6 * u} ${3 * u} L${12 * u} ${8 * u} L${18 * u} ${3 * u} Z`} fill={C.sand} />
            {/* شريط متعرج */}
            <path d={`M0 ${19 * u} L${6 * u} ${15 * u} L${12 * u} ${19 * u} L${18 * u} ${15 * u} L${24 * u} ${19 * u}`} stroke={C.clay} strokeWidth={2 * u} fill="none" />
            {/* مثلثات سفلية معكوسة */}
            <path d={`M0 ${height - 3 * u} L${12 * u} ${23 * u} L${24 * u} ${height - 3 * u} Z`} fill={C.sage} />
            <rect y={height - 3 * u} width={24 * u} height={3 * u} fill={C.ink} />
          </pattern>
        </defs>
        <motion.rect
          height={height} fill={`url(#q${id})`}
          initial={{ width: '0%', x: '100%' }}
          animate={on ? { width: '100%', x: '0%' } : {}}
          transition={{ duration: 1.4, delay, ease: [0.86, 0, 0.14, 1] }}
        />
      </svg>
    </div>
  )
}

/* فاصل رفيع بين الأقسام */
export function QattRule({ tone = 'paper' }: { tone?: 'paper' | 'stage' }) {
  return <QattBand height={14} tone={tone} />
}
