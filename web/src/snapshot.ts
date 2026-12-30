import type { CompDocDashboardSummary } from './features/compliance/models/compdocDashboard'

export interface Project {
  slug: string
  name: string
  selection: {
    label: string
    order: number
    artwork?: string
    group: { key: string; label: string } | null
  }
  summary: CompDocDashboardSummary
}

export interface Snapshot {
  format: 'certification-dashboard-web'
  schema_version: 1
  generated_at: string
  projects: Project[]
  artwork: Record<string, string>
}
