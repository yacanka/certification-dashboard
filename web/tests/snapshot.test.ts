import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { validate } from '../scripts/validate.ts'

const demo = () => JSON.parse(readFileSync(new URL('./demo.json', import.meta.url), 'utf8'))
test('accepts scoped analytics, empty projects, artwork and labels with markup as text', () => {
  const data = demo()
  const key = 'img-' + 'a'.repeat(28)
  data.artwork[key] = Buffer.from('RIFF1234WEBP').toString('base64')
  data.projects[0].selection.artwork = key
  const result = validate(data)
  assert.equal(result.projects.length, 3)
  assert.equal(result.projects[1].summary.panel_groups[0].analytics.total, 3)
})
test('rejects private details, anonymous format and invalid snapshots before rendering', () => {
  const invalid = demo()
  invalid.projects[1].summary.panels[0].analytics.risk = { priorities: [] }
  assert.throws(() => validate(invalid))
  for (const bad of [
    { schema_version: 2 },
    { format: undefined },
    { projects: [] },
    { generated_at: '2026-02-31T10:00:00Z' }
  ]) {
    assert.throws(() => validate({ ...demo(), ...bad }))
  }
  const duplicate = demo()
  duplicate.projects.push(duplicate.projects[0])
  assert.throws(() => validate(duplicate))
  const missing = demo()
  missing.projects[0].selection.artwork = 'img-' + 'b'.repeat(28)
  assert.throws(() => validate(missing))
  const broken = demo()
  broken.projects[0].summary.total = 1
  assert.throws(() => validate(broken))
})
