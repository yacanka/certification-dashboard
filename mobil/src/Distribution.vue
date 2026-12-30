<script setup lang="ts">
import type { ChartData, ChartOptions } from 'chart.js'
import { NCard, NEmpty, useThemeVars } from 'naive-ui'
import { computed } from 'vue'
import { Doughnut } from 'vue-chartjs'
import type { DistributionRow } from './chart-data'
import { integer, percentage } from './presentation'

const props = defineProps<{
  heading: string
  description: string
  chartLabel: string
  groups: Array<{ title?: string; total?: number; rows: DistributionRow[] }>
}>()

const theme = useThemeVars()
const rows = computed(() =>
  props.groups.flatMap(({ title, rows: items }) =>
    items.map((row) => ({ ...row, name: title ? `${title} · ${row.name}` : row.name }))
  )
)
const chart = computed<ChartData<'doughnut'>>(() => ({
  labels: rows.value.map(({ name }) => name),
  datasets: [
    {
      data: rows.value.map(({ count }) => count),
      backgroundColor: rows.value.map(({ color }) => color),
      borderColor: theme.value.cardColor,
      borderWidth: 2,
      hoverOffset: 5
    }
  ]
}))
const options: ChartOptions<'doughnut'> = {
  animation: false,
  locale: 'tr-TR',
  maintainAspectRatio: false,
  cutout: '70%',
  plugins: { legend: { display: false } }
}
</script>

<template>
  <NCard :bordered="false" class="dashboard-card">
    <h2>{{ heading }}</h2>
    <p class="card-description">{{ description }}</p>
    <div v-if="rows.length" class="ring-chart">
      <Doughnut :data="chart" :options="options" role="img" :aria-label="chartLabel" />
    </div>
    <NEmpty v-else class="chart-empty" description="Gösterilecek belge yok." size="small" />
    <div v-for="(group, index) in groups" :key="index" class="distribution-group">
      <h3 v-if="group.title">
        {{ group.title }} <span>{{ integer.format(group.total ?? 0) }}</span>
      </h3>
      <ul v-if="group.rows.length" class="distribution-list">
        <li v-for="row in group.rows" :key="row.code">
          <i class="status-dot" :style="{ backgroundColor: row.color }" aria-hidden="true" />
          <span>{{ row.name }}</span>
          <strong>{{ integer.format(row.count) }}</strong>
          <span class="muted">{{ percentage.format(row.percent) }}</span>
        </li>
      </ul>
      <p v-else-if="group.title" class="muted">Belge yok.</p>
    </div>
    <slot />
  </NCard>
</template>
