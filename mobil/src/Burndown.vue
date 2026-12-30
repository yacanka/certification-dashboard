<script setup lang="ts">
import type { ChartData, ChartOptions, Plugin } from 'chart.js'
import { NCard, NEmpty, useThemeVars } from 'naive-ui'
import { computed } from 'vue'
import { Line } from 'vue-chartjs'
import { burndownSeries, epochDay, isoDay } from './chart-data'
import { dateLabel, integer } from './presentation'
import type { Timeline } from './snapshot'

const props = defineProps<{ timeline: Timeline; total: number }>()
const theme = useThemeVars()
const available = computed(() =>
  Boolean(
    props.timeline.scheduled.length ||
    props.timeline.revised_scheduled.length ||
    props.timeline.actual.length > 1 ||
    props.timeline.last_actual
  )
)
const series = computed(() => burndownSeries(props.timeline, props.total))
const chart = computed<ChartData<'line'>>(() => ({
  datasets: [
    {
      data: series.value.scheduled,
      label: 'Scheduled',
      borderDash: [6, 4],
      borderColor: theme.value.textColor2
    },
    {
      data: series.value.actual,
      label: 'Actual',
      borderColor: theme.value.infoColor
    },
    ...(series.value.revised_scheduled.length
      ? [
          {
            data: series.value.revised_scheduled,
            label: 'Revised scheduled',
            borderDash: [3, 4],
            borderColor: theme.value.warningColor
          }
        ]
      : [])
  ]
}))
const reportDateMarker: Plugin<'line'> = {
  id: 'reportDateMarker',
  afterDatasetsDraw({ ctx, chartArea, scales }) {
    const position = scales.x.getPixelForValue(epochDay(props.timeline.today[0].x))
    ctx.save()
    ctx.strokeStyle = theme.value.textColor3
    ctx.setLineDash([3, 3])
    ctx.beginPath()
    ctx.moveTo(position, chartArea.top)
    ctx.lineTo(position, chartArea.bottom)
    ctx.stroke()
    ctx.restore()
  }
}
const options = computed<ChartOptions<'line'>>(() => ({
  parsing: false,
  animation: false,
  locale: 'tr-TR',
  maintainAspectRatio: false,
  interaction: { mode: 'index', intersect: false, axis: 'x' },
  elements: {
    line: { stepped: 'before', borderWidth: 2 },
    point: { radius: 0, hoverRadius: 4 }
  },
  plugins: {
    legend: { labels: { color: theme.value.textColor1, boxWidth: 16 } },
    tooltip: {
      callbacks: {
        title: (items) => (items.length ? dateLabel(isoDay(items[0].parsed.x ?? 0)) : ''),
        label: (item) => `${item.dataset.label} · ${integer.format(item.parsed.y ?? 0)}`
      }
    }
  },
  scales: {
    x: {
      type: 'linear',
      grid: { display: false },
      ticks: {
        precision: 0,
        maxTicksLimit: 6,
        maxRotation: 0,
        color: theme.value.textColor2,
        callback: (value) => dateLabel(isoDay(Number(value)))
      }
    },
    y: {
      beginAtZero: true,
      suggestedMax: Math.max(props.total, 1),
      grid: { color: theme.value.dividerColor },
      ticks: { precision: 0, color: theme.value.textColor2 }
    }
  }
}))
</script>

<template>
  <NCard :bordered="false" class="dashboard-card">
    <h2>Schedule and delivery burndown</h2>
    <p class="card-description">
      Kalan belge sayısı<template v-if="available">
        · Rapor günü {{ dateLabel(timeline.today[0].x) }}</template
      >
    </p>
    <div v-if="available" class="line-chart">
      <Line
        :data="chart"
        :options="options"
        :plugins="[reportDateMarker]"
        role="img"
        aria-label="Burndown grafiği"
      />
    </div>
    <NEmpty v-else class="chart-empty" description="Planlama veya teslimat verisi yok." />
  </NCard>
</template>
