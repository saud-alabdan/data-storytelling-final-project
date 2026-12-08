import raw from '../data/abha.json'

/* eslint-disable @typescript-eslint/no-explicit-any */
export interface Dataset { id: string; title: string; lab: string; cells: number[]; nature: string; grain: string; rows: number; fields: string[]; limits: string }
export interface Evidence { id: string; dataset: string; chart: string; concept: string; title: string; method: string; value: number }
export interface Insight { id: string; evidence: string[]; confidence: string; title: string; text: string }
export interface Recommendation { id: string; insights: string[]; impact: string; effort: string; horizon: string; title: string; action: string }
export interface Decision { id: string; recommendations: string[]; ask: string; title: string; why: string }

export const D = raw as any
export const labs = D.labs as Record<string, any>
export const datasets = D.datasets as Dataset[]
export const evidence = D.evidence as Evidence[]
export const insights = D.insights as Insight[]
export const recommendations = D.recommendations as Recommendation[]
export const decisions = D.decisions as Decision[]
export const meta = D.meta as { title: string; subtitle: string; course: string; academy: string; author: string; notebook: string; data_note: string; checks: { name: string; value: number }[] }

const by = <T extends { id: string }>(xs: T[]) => Object.fromEntries(xs.map(x => [x.id, x])) as Record<string, T>
export const DS = by(datasets), EV = by(evidence), IN = by(insights), RC = by(recommendations), DC = by(decisions)

/** كل العقد المتصلة بعقدة ما، صعودًا ونزولًا في السلسلة */
export function connected(id: string): Set<string> {
  const out = new Set<string>([id])
  const down = (x: string) => {
    out.add(x)
    if (DC[x]) DC[x].recommendations.forEach(down)
    if (RC[x]) RC[x].insights.forEach(down)
    if (IN[x]) IN[x].evidence.forEach(down)
    if (EV[x]) out.add(EV[x].dataset)
  }
  const up = (x: string) => {
    out.add(x)
    if (x.startsWith('DS')) evidence.filter(e => e.dataset === x).forEach(e => up(e.id))
    if (EV[x]) insights.filter(i => i.evidence.includes(x)).forEach(i => up(i.id))
    if (IN[x]) recommendations.filter(r => r.insights.includes(x)).forEach(r => up(r.id))
    if (RC[x]) decisions.filter(d => d.recommendations.includes(x)).forEach(d => up(d.id))
  }
  down(id); up(id)
  return out
}

/** السلسلة الصاعدة من دليل إلى القرارات */
export function chainFor(id: string) {
  const ids = connected(id)
  return {
    decisions: decisions.filter(d => ids.has(d.id)),
    recommendations: recommendations.filter(r => ids.has(r.id)),
    insights: insights.filter(i => ids.has(i.id)),
    evidence: evidence.filter(e => ids.has(e.id)),
    datasets: datasets.filter(d => ids.has(d.id)),
  }
}
