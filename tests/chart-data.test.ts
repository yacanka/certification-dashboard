import assert from 'node:assert/strict'
import { test } from 'node:test'
import { burndownSeries, distribution } from '../src/chart-data.ts'
import { parseSnapshot } from '../src/snapshot.ts'
import { syntheticSnapshot } from './synthetic.ts'

test('chart labels show positive aggregate counts over the same denominator as the dashboard', () => {
  const rows = distribution(
    { authority_approved: 2, delayed: 0 },
    ['delayed', 'authority_approved'],
    5
  )
  assert.deepEqual(rows, [
    {
      code: 'authority_approved',
      name: 'Authority Approved',
      color: '#67bb85',
      count: 2,
      percent: 0.4
    }
  ])
})

test('burndown preserves daily values, initial count and the actual cutoff', () => {
  const { timeline } = parseSnapshot(syntheticSnapshot()).projects[0].analytics
  timeline.scheduled.push({ x: '2026-12-01', y: 0 })
  const rows = burndownSeries(timeline, 5)
  assert.deepEqual(
    rows.scheduled.map(({ y }) => y),
    [5, 0, 0, 0]
  )
  assert.deepEqual(
    rows.actual.map(({ y }) => y),
    [5, 5, 0]
  )
  assert.deepEqual(
    rows.revised_scheduled.map(({ y }) => y),
    [5, 5, 0, 0]
  )
  assert.equal(rows.actual.at(-1)?.x, Date.parse('2026-11-30') / 86_400_000)
})
