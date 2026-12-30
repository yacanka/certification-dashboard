import { categoryLabel, statusColor, statusLabel } from './presentation.ts'
import type { Point, Timeline } from './snapshot.ts'

export interface DistributionRow {
  code: string
  name: string
  color: string
  count: number
  percent: number
}

const palette = ['#5296df', '#46a275', '#d79241', '#9779dc', '#dc7b91', '#4ca9ad']
const dayLength = 86_400_000

export function distribution(
  counts: Record<string, number>,
  order: string[],
  denominator: number,
  category?: 'CAT' | 'MoC'
): DistributionRow[] {
  const colors = new Map(order.map((key, index) => [key, palette[index % palette.length]]))
  const visible = new Set([...order, ...Object.keys(counts)])
  return [...visible].flatMap((code) => {
    const count = counts[code] ?? 0
    if (!count) return []
    const fallback = colors.get(code) ?? palette[0]
    return [
      {
        code,
        name: category ? categoryLabel(code, category) : statusLabel(code),
        color: category ? fallback : statusColor(code, fallback),
        count,
        percent: denominator ? count / denominator : 0
      }
    ]
  })
}

export function epochDay(date: string): number {
  return Date.parse(date) / dayLength
}

export function isoDay(day: number): string {
  return new Date(day * dayLength).toISOString().slice(0, 10)
}

export function burndownSeries(timeline: Timeline, total: number) {
  const today = epochDay(timeline.today[0].x)
  const dates = new Set([today])
  for (const series of [timeline.scheduled, timeline.revised_scheduled, timeline.actual]) {
    for (const point of series) dates.add(epochDay(point.x))
  }
  const days = [...dates].sort((first, second) => first - second)
  days.unshift(days[0] - 1)
  return {
    scheduled: steps(timeline.scheduled, days, total),
    revised_scheduled: timeline.revised_scheduled.length
      ? steps(timeline.revised_scheduled, days, total)
      : [],
    actual: steps(
      timeline.actual,
      days.filter((day) => day <= today),
      total
    )
  }
}

function steps(series: Point[], days: number[], total: number) {
  const milestones = new Map(series.map(({ x, y }) => [epochDay(x), y]))
  let remaining = total
  return days.map((day) => {
    remaining = milestones.get(day) ?? remaining
    return { x: day, y: remaining }
  })
}
