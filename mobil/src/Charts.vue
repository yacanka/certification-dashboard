<script setup lang="ts">
import {
  ArcElement,
  Chart,
  DoughnutController,
  Legend,
  LineController,
  LineElement,
  LinearScale,
  PointElement,
  Tooltip
} from 'chart.js'
import { NCard, NProgress } from 'naive-ui'
import { computed } from 'vue'
import Burndown from './Burndown.vue'
import Distribution from './Distribution.vue'
import { distribution } from './chart-data'
import { integer, percentage } from './presentation'
import type { Analytics } from './snapshot'

Chart.register(
  ArcElement,
  DoughnutController,
  Legend,
  LineController,
  LineElement,
  LinearScale,
  PointElement,
  Tooltip
)

const props = defineProps<{ analytics: Analytics; statuses: string[] }>()
const publication = computed(() => {
  const { issued, not_issued } = props.analytics.publication
  return [
    {
      title: 'Issued',
      total: issued.total,
      rows: distribution(issued.status_counts, props.statuses, props.analytics.total)
    },
    {
      title: 'Not issued',
      total: not_issued.total,
      rows: distribution(
        not_issued.status_counts,
        ['delayed', 'expected', 'missing_target'],
        props.analytics.total
      )
    }
  ]
})
const categories = computed(() => [
  {
    rows: distribution(
      props.analytics.cat_counts,
      Object.keys(props.analytics.cat_counts).sort(),
      props.analytics.total,
      'CAT'
    )
  }
])
const methods = computed(() =>
  distribution(
    props.analytics.unissued_moc_counts,
    Object.keys(props.analytics.unissued_moc_counts).sort(),
    props.analytics.publication.not_issued.total,
    'MoC'
  )
)

const flow = [
  { key: 'scheduled', label: 'Scheduled', type: 'info' },
  { key: 'actual', label: 'Issued', type: 'info' },
  { key: 'approved', label: 'Authority approved', type: 'success' }
] as const
</script>

<template>
  <div class="chart-grid">
    <div class="chart-column">
      <Distribution
        heading="Delivery status"
        description="Tüm kapsamdaki belge sayıları ve oranları"
        chart-label="Yayın durumu dağılım grafiği"
        :groups="publication"
      />
      <Distribution
        heading="Document CAT"
        description="Kategori dağılımı"
        chart-label="CAT dağılım grafiği"
        :groups="categories"
      >
        <div class="distribution-group distribution-extra">
          <h3>Not issued by MoC</h3>
          <ul v-if="methods.length" class="distribution-list">
            <li v-for="row in methods" :key="row.code">
              <i class="status-dot" :style="{ backgroundColor: row.color }" aria-hidden="true" />
              <span>{{ row.name }}</span>
              <strong>{{ integer.format(row.count) }}</strong>
              <span class="muted">{{ percentage.format(row.percent) }}</span>
            </li>
          </ul>
          <p v-else class="muted">Yayımlanmamış belge yok.</p>
        </div>
      </Distribution>
    </div>

    <div class="chart-column">
      <Burndown :timeline="analytics.timeline" :total="analytics.total" />
      <NCard :bordered="false" class="dashboard-card">
        <h2>Flow performance</h2>
        <div v-for="metric in flow" :key="metric.key" class="flow-metric">
          <div>
            <h3>{{ metric.label }}</h3>
            <strong>{{
              percentage.format(analytics.performance[metric.key].percentage / 100)
            }}</strong>
          </div>
          <NProgress
            :status="metric.type"
            :percentage="analytics.performance[metric.key].percentage"
            :show-indicator="false"
            :aria-label="metric.label"
            :height="8"
          />
          <p class="muted">
            {{ integer.format(analytics.performance[metric.key].filled) }} /
            {{ integer.format(analytics.total) }} belge
          </p>
        </div>
      </NCard>
    </div>
  </div>
</template>
