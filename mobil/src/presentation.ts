import type { Project } from './snapshot'

const statuses: Record<string, { name: string; color: string }> = {
  to_be_issued: { name: 'In Design', color: '#94a3b8' },
  expected: { name: 'In Design', color: '#94a3b8' },
  missing_target: { name: 'In Design (date missing)', color: '#64748b' },
  delayed: { name: 'Delayed', color: '#ef8694' },
  to_be_updated: { name: 'To be Updated', color: '#3b82f6' },
  airworthiness_review: { name: 'Aw Review', color: '#c2410c' },
  'to_be_re-submitted': { name: 'To be Re-Submitted', color: '#2563eb' },
  authority_review: { name: 'Authority Review', color: '#c4a233' },
  authority_approved: { name: 'Authority Approved', color: '#67bb85' },
  unknown: { name: 'Unknown', color: '#64748b' }
}

export const integer = new Intl.NumberFormat('tr-TR')
export const percentage = new Intl.NumberFormat('tr-TR', { style: 'percent' })

const timestamp = new Intl.DateTimeFormat('tr-TR', {
  timeZone: 'Europe/Istanbul',
  dateStyle: 'short',
  timeStyle: 'short',
  hourCycle: 'h23'
})

export function formatTimestamp(value: string): string {
  return timestamp.format(new Date(value))
}

export function dateLabel(date: string) {
  return date.split('-').reverse().join('.')
}

export function projectLabel({ id, display_name }: Project) {
  return display_name ?? `Proje ${id.slice('project-'.length)}`
}

export function panelLabel(code: string) {
  return code === 'unassigned' ? 'Atanmamış' : `Panel ${code.slice('panel-'.length)}`
}

export function ataLabel(code: string) {
  return `ATA Grubu ${code.slice('ata-'.length)}`
}

export function statusLabel(code: string) {
  return statuses[code]?.name ?? `Özel Durum ${code.slice('status-'.length)}`
}

export function statusColor(code: string, fallback: string) {
  return statuses[code]?.color ?? fallback
}

export function categoryLabel(code: string, category: 'CAT' | 'MoC') {
  return code === 'unspecified' ? 'Belirtilmemiş' : `${category} ${code.slice(4)}`
}
