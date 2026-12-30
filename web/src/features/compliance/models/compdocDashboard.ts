export interface DashboardPoint {
  x: string
  y: number
}

export interface DashboardMetric {
  filled: number
  empty: number
  percentage: number
}

export type DashboardCategoryFilter = 'all' | 'issued' | 'remaining'

export type DashboardBreakdownMode = 'panel' | 'ata' | 'cover'

export interface DashboardPanel {
  id: string
  panel: string
  ata: string
  breakdown_counts?: Record<'document_name' | 'cover_page_no', Record<string, number>>
  analytics: DashboardAnalytics
}

export interface DashboardTimeline {
  scheduled: DashboardPoint[]
  revised_scheduled?: DashboardPoint[]
  actual: DashboardPoint[]
  today: DashboardPoint[]
  last_actual: DashboardPoint | null
}

export interface DashboardPublicationGroup {
  total: number
  cat_counts: Record<string, number>
  status_counts: Record<string, number>
}

export interface DashboardAnalytics {
  total: number
  chart_status_counts: Record<string, number>
  cat_counts: Record<string, number>
  publication: Record<'issued' | 'not_issued', DashboardPublicationGroup>
  unissued_moc_counts: Record<string, number>
  timeline: DashboardTimeline
  performance: Record<'scheduled' | 'actual' | 'approved', DashboardMetric>
  pending_days: Record<'authority' | 'ubm' | 'aw', number>
}

export interface CertificationTargets {
  tc_date: string | null
  stc_date: string | null
}

export interface CompDocDashboardSummary extends DashboardAnalytics {
  certification_targets?: CertificationTargets
  statuses?: Array<{ value: string; label: string }>
  panels: DashboardPanel[]
  panel_groups: DashboardPanel[]
  unassigned_ata_groups?: Array<{ ata: string; analytics: DashboardAnalytics }>
}
