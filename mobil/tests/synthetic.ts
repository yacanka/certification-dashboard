// Fictional aggregate data for tests. This file is outside the production entry graph.
function analytics(total: number) {
  return {
    total,
    chart_status_counts: { authority_approved: total, expected: 0 },
    cat_counts: { 'cat-01': total },
    publication: {
      issued: { total, status_counts: { authority_approved: total } },
      not_issued: { total: 0, status_counts: {} }
    },
    unissued_moc_counts: {},
    timeline: {
      scheduled: [{ x: '2026-11-29', y: 0 }],
      revised_scheduled: [{ x: '2026-11-30', y: 0 }],
      actual: [{ x: '2026-11-30', y: 0 }],
      today: [{ x: '2026-11-30', y: 0 }],
      last_actual: { x: '2026-11-30', y: 0 }
    },
    performance: {
      scheduled: { filled: total, percentage: 100 },
      actual: { filled: total, percentage: 100 },
      approved: { filled: total, percentage: 100 }
    }
  }
}

export function syntheticSnapshot() {
  return {
    schema_version: 1,
    generated_at: '2026-11-30T01:30:00+00:00',
    projects: [
      {
        id: 'project-01',
        statuses: ['unknown', 'authority_approved', 'expected'],
        analytics: analytics(5),
        panels: [
          { id: 'row-01', panel: 'panel-01', ata: ['ata-01'], analytics: analytics(2) },
          { id: 'row-02', panel: 'panel-02', ata: ['ata-02'], analytics: analytics(3) }
        ],
        panel_groups: [
          { id: 'panel-01', panel: 'panel-01', ata: ['ata-01'], analytics: analytics(2) },
          { id: 'panel-02', panel: 'panel-02', ata: ['ata-02'], analytics: analytics(3) }
        ]
      },
      {
        id: 'project-02',
        statuses: ['authority_approved'],
        analytics: analytics(1),
        panels: [{ id: 'row-01', panel: 'unassigned', ata: [], analytics: analytics(1) }],
        panel_groups: [{ id: 'unassigned', panel: 'unassigned', ata: [], analytics: analytics(1) }]
      }
    ]
  }
}
