import type { DashboardAnalytics } from './compdocDashboard'

export function scheduleVariance(scope: DashboardAnalytics) {
  return scope.performance.actual.filled - scope.performance.scheduled.filled
}
export function delayedCount(scope: DashboardAnalytics) {
  return scope.publication.not_issued.status_counts.delayed ?? 0
}
