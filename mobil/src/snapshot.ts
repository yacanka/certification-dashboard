export interface Point {
  x: string
  y: number
}

export interface Publication {
  total: number
  status_counts: Record<string, number>
}

export interface PerformanceMetric {
  filled: number
  percentage: number
}

export interface Timeline {
  scheduled: Point[]
  revised_scheduled: Point[]
  actual: Point[]
  today: [Point]
  last_actual: Point | null
}

export interface Analytics {
  total: number
  chart_status_counts: Record<string, number>
  cat_counts: Record<string, number>
  publication: { issued: Publication; not_issued: Publication }
  unissued_moc_counts: Record<string, number>
  timeline: Timeline
  performance: Record<'scheduled' | 'actual' | 'approved', PerformanceMetric>
}

export interface PanelRow {
  id: string
  panel: string
  ata: string[]
  analytics: Analytics
}

const demoProjectName = 'Proje İspanya'

export interface Project {
  id: string
  display_name?: typeof demoProjectName
  statuses: string[]
  analytics: Analytics
  panels: PanelRow[]
  panel_groups: PanelRow[]
}

export interface Snapshot {
  schema_version: 1
  generated_at: string
  projects: Project[]
}

export const SNAPSHOT_FILE = 'data/certification-dashboard.json'

export const STATUS_CODES = [
  'to_be_issued',
  'expected',
  'missing_target',
  'delayed',
  'to_be_updated',
  'airworthiness_review',
  'to_be_re-submitted',
  'authority_review',
  'authority_approved',
  'unknown'
] as const

const standardStatuses: ReadonlySet<string> = new Set(STATUS_CODES)
const projectAlias = /^project-[0-9]{2,}$/
const panelAlias = /^panel-[0-9]{2,}$/
const ataAlias = /^ata-[0-9]{2,}$/
const rowAlias = /^row-[0-9]{2,}$/
const statusAlias = /^status-[0-9]{2,}$/
const catAlias = /^(?:unspecified|cat-[0-9]{2,})$/
const mocAlias = /^(?:unspecified|moc-[0-9]{2,})$/
const isoDate = /^\d{4}-\d{2}-\d{2}$/
const isoStamp = /^(\d{4}-\d{2}-\d{2})T\d{2}:\d{2}:\d{2}(?:\.\d{1,6})?(?:Z|[+-]\d{2}:\d{2})$/

export class UnsupportedSnapshotVersion extends Error {
  constructor() {
    super('Unsupported dashboard snapshot version.')
  }
}

export function parseSnapshot(value: unknown): Snapshot {
  if (isRecord(value) && Object.hasOwn(value, 'schema_version') && value.schema_version !== 1) {
    throw new UnsupportedSnapshotVersion()
  }
  if (
    !hasFields(value, ['schema_version', 'generated_at', 'projects']) ||
    value.schema_version !== 1 ||
    !isTimestamp(value.generated_at) ||
    !isArrayOf(value.projects, isProject) ||
    !hasUniqueValues(value.projects.map(({ id }) => id))
  ) {
    throw new Error('Invalid dashboard snapshot.')
  }

  return { schema_version: 1, generated_at: value.generated_at, projects: value.projects }
}

function isProject(value: unknown): value is Project {
  const fields = ['id', 'statuses', 'analytics', 'panels', 'panel_groups'] as const
  if (
    !(hasFields(value, fields) ||
      (hasFields(value, [...fields, 'display_name']) && value.display_name === demoProjectName)) ||
    !matches(value.id, projectAlias) ||
    !isArrayOf(value.statuses, isStatus) ||
    !isAnalytics(value.analytics) ||
    !isArrayOf(value.panels, isPanelRow) ||
    !isArrayOf(value.panel_groups, isPanelGroup)
  ) {
    return false
  }
  return (
    hasUniqueValues(value.statuses) &&
    hasUniqueValues(value.panels.map(({ id }) => id)) &&
    hasUniqueValues(value.panel_groups.map(({ id }) => id))
  )
}

function isPanelRow(value: unknown): value is PanelRow {
  return isPanel(value) && rowAlias.test(value.id) && value.ata.length <= 1
}

function isPanelGroup(value: unknown): value is PanelRow {
  return isPanel(value) && value.id === value.panel
}

function isPanel(value: unknown): value is PanelRow {
  return (
    hasFields(value, ['id', 'panel', 'ata', 'analytics']) &&
    typeof value.id === 'string' &&
    (value.panel === 'unassigned' || matches(value.panel, panelAlias)) &&
    isArrayOf(value.ata, (code): code is string => matches(code, ataAlias)) &&
    hasUniqueValues(value.ata) &&
    isAnalytics(value.analytics)
  )
}

function isAnalytics(value: unknown): value is Analytics {
  return (
    hasFields(value, [
      'total',
      'chart_status_counts',
      'cat_counts',
      'publication',
      'unissued_moc_counts',
      'timeline',
      'performance'
    ]) &&
    isCount(value.total) &&
    isCounts(value.chart_status_counts, isStatus) &&
    isCounts(value.cat_counts, (key) => catAlias.test(key)) &&
    isCounts(value.unissued_moc_counts, (key) => mocAlias.test(key)) &&
    hasFields(value.publication, ['issued', 'not_issued']) &&
    isPublication(value.publication.issued) &&
    isPublication(value.publication.not_issued) &&
    isTimeline(value.timeline) &&
    hasFields(value.performance, ['scheduled', 'actual', 'approved']) &&
    isMetric(value.performance.scheduled) &&
    isMetric(value.performance.actual) &&
    isMetric(value.performance.approved)
  )
}

function isPublication(value: unknown): value is Publication {
  return (
    hasFields(value, ['total', 'status_counts']) &&
    isCount(value.total) &&
    isCounts(value.status_counts, isStatus)
  )
}

function isTimeline(value: unknown): value is Timeline {
  return (
    hasFields(value, ['scheduled', 'revised_scheduled', 'actual', 'today', 'last_actual']) &&
    isSeries(value.scheduled) &&
    isSeries(value.revised_scheduled) &&
    isSeries(value.actual) &&
    isArrayOf(value.today, isPoint) &&
    value.today.length === 1 &&
    (value.last_actual === null || isPoint(value.last_actual))
  )
}

function isSeries(value: unknown): value is Point[] {
  return (
    isArrayOf(value, isPoint) &&
    value.every(({ x }, index) => index === 0 || value[index - 1].x < x)
  )
}

function isPoint(value: unknown): value is Point {
  return hasFields(value, ['x', 'y']) && isDate(value.x) && isCount(value.y)
}

function isMetric(value: unknown): value is PerformanceMetric {
  return (
    hasFields(value, ['filled', 'percentage']) &&
    isCount(value.filled) &&
    isCount(value.percentage) &&
    value.percentage <= 100
  )
}

function isCounts(
  value: unknown,
  isKey: (key: string) => boolean
): value is Record<string, number> {
  return (
    isRecord(value) && Object.entries(value).every(([key, count]) => isKey(key) && isCount(count))
  )
}

function isStatus(value: unknown): value is string {
  return typeof value === 'string' && (standardStatuses.has(value) || statusAlias.test(value))
}

function isDate(value: unknown): value is string {
  if (!matches(value, isoDate)) return false
  const date = new Date(value)
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value
}

function isTimestamp(value: unknown): value is string {
  if (typeof value !== 'string') return false
  const match = isoStamp.exec(value)
  return !!match && isDate(match[1]) && Number.isFinite(Date.parse(value))
}

function isCount(value: unknown): value is number {
  return typeof value === 'number' && Number.isSafeInteger(value) && value >= 0
}

function matches(value: unknown, pattern: RegExp): value is string {
  return typeof value === 'string' && pattern.test(value)
}

function hasUniqueValues(values: string[]): boolean {
  return new Set(values).size === values.length
}

function isArrayOf<T>(value: unknown, isItem: (item: unknown) => item is T): value is T[] {
  return Array.isArray(value) && value.every(isItem)
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
}

function hasFields<K extends string>(value: unknown, keys: readonly K[]): value is Record<K, unknown> {
  return (
    isRecord(value) &&
    Object.keys(value).length === keys.length &&
    keys.every((key) => Object.hasOwn(value, key))
  )
}
