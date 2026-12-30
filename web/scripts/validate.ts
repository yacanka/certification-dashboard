import type { Snapshot } from '../src/snapshot.ts'

type Check = (value: unknown) => boolean
type Row = Record<string, unknown>
const record = (value: unknown): value is Row =>
  typeof value === 'object' && value !== null && !Array.isArray(value)
const text = (v: unknown): v is string => typeof v === 'string'
const label: Check = (v) => text(v) && v.trim().length > 0
const count: Check = (v) => typeof v === 'number' && Number.isSafeInteger(v) && v >= 0
const nullable =
  (check: Check): Check =>
  (v) =>
    v === null || check(v)
const list =
  (check: Check): Check =>
  (v) =>
    Array.isArray(v) && v.every(check)
const date: Check = (v) =>
  text(v) &&
  /^\d{4}-\d{2}-\d{2}$/.test(v) &&
  Number.isFinite(Date.parse(v)) &&
  new Date(v).toISOString().startsWith(v)
const counts: Check = (v) => record(v) && Object.values(v).every(count)

// Reject extra fields at every level. Never embed an API response or a private register by mistake.
function shape(fields: Record<string, Check>): Check {
  return (v) =>
    record(v) &&
    Object.keys(v).length === Object.keys(fields).length &&
    Object.entries(fields).every(([name, check]) => Object.hasOwn(v, name) && check(v[name]))
}
const metric = shape({
  filled: count,
  empty: count,
  percentage: (v) => count(v) && Number(v) <= 100
})
const point = shape({ x: date, y: count })
const publication = shape({ total: count, status_counts: counts, cat_counts: counts })
const analytics = {
  total: count,
  chart_status_counts: counts,
  cat_counts: counts,
  unissued_moc_counts: counts,
  publication: shape({ issued: publication, not_issued: publication }),
  performance: shape({ scheduled: metric, actual: metric, approved: metric }),
  pending_days: shape({ ubm: count, aw: count, authority: count }),
  timeline: shape({
    scheduled: list(point),
    revised_scheduled: list(point),
    actual: list(point),
    today: (v) => Array.isArray(v) && v.length === 1 && point(v[0]),
    last_actual: nullable(point)
  })
}
const panel = { id: label, panel: label, ata: text, analytics: shape(analytics) }
const summary = shape({
  ...analytics,
  certification_targets: shape({ tc_date: nullable(date), stc_date: nullable(date) }),
  statuses: list(shape({ value: label, label: text })),
  panels: list(shape(panel)),
  panel_groups: list(
    shape({ ...panel, breakdown_counts: shape({ document_name: counts, cover_page_no: counts }) })
  ),
  unassigned_ata_groups: list(shape({ ata: label, analytics: shape(analytics) }))
})
const artworkKey: Check = (v) => text(v) && /^img-[a-f0-9]{28}$/.test(v)
const card = { label, order: count, group: nullable(shape({ key: label, label })) }
const cardWithoutImage = shape(card)
const cardWithImage = shape({ ...card, artwork: artworkKey })
const project = shape({
  slug: (v) => text(v) && /^[\w-]{1,50}$/.test(v),
  name: label,
  selection: (v) => cardWithoutImage(v) || cardWithImage(v),
  summary
})

function webp(value: unknown) {
  if (!text(value) || value.length > 700000) return false
  const bytes = Buffer.from(value, 'base64')
  return (
    bytes.length <= 512 * 1024 &&
    bytes.toString('base64') === value &&
    bytes.toString('latin1', 0, 4) === 'RIFF' &&
    bytes.toString('latin1', 8, 12) === 'WEBP'
  )
}
const snapshot = shape({
  format: (v) => v === 'certification-dashboard-web',
  schema_version: (v) => v === 1,
  generated_at: (v) =>
    text(v) &&
    date(v.slice(0, 10)) &&
    /T\d\d:\d\d:\d\d(?:\.\d+)?(?:Z|[+-]\d\d:\d\d)$/.test(v) &&
    Number.isFinite(Date.parse(v)),
  artwork: (v) =>
    record(v) && Object.entries(v).every(([key, data]) => artworkKey(key) && webp(data)),
  projects: list(project)
})
export function validate(value: unknown): Snapshot {
  if (!snapshot(value))
    throw new Error('Expected an AW Center Web Dashboard JSON export (version 1).')
  const data = value as Snapshot
  const ids = new Set<string>()
  const images = new Set<string>()
  for (const item of data.projects) {
    if (ids.has(item.slug)) throw new Error('Duplicate project.')
    ids.add(item.slug)
    const key = item.selection.artwork
    if (key) images.add(key)
    const s = item.summary
    for (const scope of [
      s,
      ...s.panels.map((p) => p.analytics),
      ...s.panel_groups.map((p) => p.analytics),
      ...(s.unassigned_ata_groups ?? []).map((p) => p.analytics)
    ]) {
      if (
        scope.publication.issued.total + scope.publication.not_issued.total !== scope.total ||
        Object.values(scope.performance).some((m) => m.filled + m.empty !== scope.total)
      )
        throw new Error('Inconsistent dashboard totals.')
    }
  }
  if (!ids.size) throw new Error('No projects in export.')
  if (
    images.size !== Object.keys(data.artwork).length ||
    [...images].some((k) => !Object.hasOwn(data.artwork, k))
  )
    throw new Error('Project artwork does not match the catalog.')
  return data
}
