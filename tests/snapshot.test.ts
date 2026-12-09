import assert from 'node:assert/strict'
import { test } from 'node:test'
import { parseSnapshot } from '../src/snapshot.ts'
import { syntheticSnapshot } from './synthetic.ts'

test('accepts only the versioned aggregate snapshot, including a project with no rows', () => {
  const snapshot = syntheticSnapshot()
  assert.equal(parseSnapshot(snapshot).projects[0].panel_groups[0].analytics.total, 2)
  snapshot.projects[0].panels = []
  snapshot.projects[0].panel_groups = []
  assert.deepEqual(parseSnapshot(snapshot).projects[0].panels, [])
})

test('rejects unknown versions, leaked fields and raw category keys in nested scope data', () => {
  const snapshot = syntheticSnapshot()
  assert.throws(() => parseSnapshot({ ...snapshot, schema_version: 2 }), /version/i)
  assert.throws(() => parseSnapshot({ ...snapshot, raw_projects: [] }), /invalid/i)
  Object.assign(snapshot.projects[0].panels[0].analytics, { risk: {} })
  assert.throws(() => parseSnapshot(snapshot), /invalid/i)
  const withRawKey = syntheticSnapshot()
  Object.assign(withRawKey.projects[0].analytics.cat_counts, { 'Private category': 2 })
  assert.throws(() => parseSnapshot(withRawKey), /invalid/i)
  Object.assign(withRawKey.projects[0].analytics.chart_status_counts, JSON.parse('{"__proto__":1}'))
  assert.throws(() => parseSnapshot(withRawKey), /invalid/i)
})

test('rejects malformed aliases, invalid dates and invalid numeric data', () => {
  const id = syntheticSnapshot()
  id.projects[0].id = 'actual-project'
  assert.throws(() => parseSnapshot(id), /invalid/i)

  const date = syntheticSnapshot()
  date.projects[0].analytics.timeline.today[0].x = '2026-02-31'
  assert.throws(() => parseSnapshot(date), /invalid/i)

  const count = syntheticSnapshot()
  count.projects[0].analytics.total = -1
  assert.throws(() => parseSnapshot(count), /invalid/i)
})

test('rejects identifying fields before publication', () => {
  for (const extra of [
    { name: 'project name' },
    { display_name: 'project name' },
    { family: 'family' },
    { documents: [] }
  ]) {
    const snapshot = syntheticSnapshot()
    Object.assign(snapshot.projects[0], extra)
    assert.throws(() => parseSnapshot(snapshot), /invalid/i)
  }
  const snapshot = syntheticSnapshot()
  Object.assign(snapshot.projects[0].analytics, { document_no: 'DOC-01' })
  assert.throws(() => parseSnapshot(snapshot), /invalid/i)
})

test('preserves the approved demo display name on its project', () => {
  const snapshot = syntheticSnapshot()
  Object.assign(snapshot.projects[0], { display_name: 'Proje İspanya' })

  const { projects } = parseSnapshot(snapshot)
  assert.equal(projects[0].display_name, 'Proje İspanya')
  assert.equal(projects[1].display_name, undefined)
})
