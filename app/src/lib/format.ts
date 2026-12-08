const nf = (d = 0) => new Intl.NumberFormat('en-US', { minimumFractionDigits: d, maximumFractionDigits: d })
export const fmt = (v: number | null | undefined, d = 0) => (v == null || Number.isNaN(v) ? '—' : nf(d).format(v))
export const pct = (v: number, d = 0) => `${fmt(v, d)}%`
export const signed = (v: number, d = 1) => `${v > 0 ? '+' : v < 0 ? '−' : ''}${fmt(Math.abs(v), d)}`
export const k = (v: number) => `${fmt(v / 1000, 0)} ألف`
