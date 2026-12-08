/* شعار «مدرجات»: ثلاث مصاطب زراعية فوق خط الجبل */
export function Mark({ className, light = false }: { className?: string; light?: boolean }) {
  const a = light ? '#EEF1EA' : '#21664F'
  return (
    <svg className={className} viewBox="0 0 32 32" aria-hidden="true">
      <rect width="32" height="32" rx="8" fill={a} />
      <path d="M5 22 L12.5 11 L17 17 L20.5 13 L27 22" fill="none" stroke={light ? '#0F2A22' : '#F6F4EE'} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
      <path d="M8 25.5 H24" stroke="#C3A675" strokeWidth="2" strokeLinecap="round" />
    </svg>
  )
}

/* خطوط المدرجات: زخرفة طبوغرافية متدرجة تُستخدم في الغلاف */
export function Terraces({ color = 'var(--green)', opacity = 0.14, count = 14 }: { color?: string; opacity?: number; count?: number }) {
  const lines = Array.from({ length: count }, (_, i) => {
    const y = 40 + i * 34
    const amp = 18 + i * 2.2
    const d = `M-20 ${y} C 180 ${y - amp}, 320 ${y + amp * 0.6}, 520 ${y - amp * 0.3} S 860 ${y + amp}, 1040 ${y - amp * 0.4} S 1300 ${y + amp * 0.5}, 1460 ${y}`
    return <path key={i} d={d} fill="none" stroke={color} strokeWidth={i % 4 === 0 ? 1.4 : 0.8} opacity={opacity * (i % 4 === 0 ? 1.6 : 1)} />
  })
  return <svg viewBox="0 0 1440 520" preserveAspectRatio="xMidYMid slice" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }} aria-hidden="true">{lines}</svg>
}
