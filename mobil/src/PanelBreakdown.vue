<script setup lang="ts">
import { computed } from 'vue'
import { NButton, NButtonGroup, NCard, NEmpty } from 'naive-ui'
import { ataLabel, integer, panelLabel, statusColor, statusLabel } from './presentation'
import type { PanelRow, Project } from './snapshot'

const props = defineProps<{
  project: Project
  mode: 'panel' | 'ata'
  selectedId?: string
}>()
const emit = defineEmits<{ select: [PanelRow]; 'update:mode': ['panel' | 'ata'] }>()

const rows = computed(() =>
  props.mode === 'panel' ? props.project.panel_groups : props.project.panels
)
const statuses = computed(() =>
  Array.from(
    new Set([
      ...props.project.statuses,
      ...rows.value.flatMap((row) => Object.keys(row.analytics.chart_status_counts))
    ])
  )
)

function selectionLabel(row: PanelRow) {
  const panel = panelLabel(row.panel)
  return props.mode === 'ata' && row.ata[0] ? `${panel} · ${ataLabel(row.ata[0])}` : panel
}
</script>

<template>
  <NCard :bordered="false" class="dashboard-card breakdown">
    <h2>Panel kırılımı</h2>
    <NButtonGroup role="group" aria-label="Kırılım türü">
      <NButton
        secondary
        :type="mode === 'panel' ? 'primary' : 'default'"
        :aria-pressed="mode === 'panel'"
        @click="emit('update:mode', 'panel')"
        >Panel bazlı</NButton
      >
      <NButton
        secondary
        :type="mode === 'ata' ? 'primary' : 'default'"
        :aria-pressed="mode === 'ata'"
        @click="emit('update:mode', 'ata')"
        >ATA bazlı</NButton
      >
    </NButtonGroup>
    <NEmpty v-if="!rows.length" class="table-empty" description="Bu proje için panel verisi yok." />
    <div v-else class="table-scroll" role="region" aria-label="Panel kırılım tablosu" tabindex="0">
      <table>
        <thead>
          <tr>
            <th scope="col">Panel</th>
            <th scope="col">ATA</th>
            <th v-for="status in statuses" :key="status" scope="col">
              <span
                class="status-dot"
                :style="{ backgroundColor: statusColor(status, 'var(--muted)') }"
              />
              {{ statusLabel(status) }}
            </th>
            <th scope="col">Toplam</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="row in rows" :key="row.id" :class="{ 'selected-row': selectedId === row.id }">
            <th scope="row">
              <NButton
                size="small"
                text
                :aria-label="selectionLabel(row)"
                :aria-pressed="selectedId === row.id"
                @click="emit('select', row)"
                >{{ panelLabel(row.panel) }}</NButton
              >
            </th>
            <td>{{ row.ata.map(ataLabel).join(', ') || '—' }}</td>
            <td v-for="status in statuses" :key="status">
              {{ integer.format(row.analytics.chart_status_counts[status] ?? 0) }}
            </td>
            <td class="row-total">{{ integer.format(row.analytics.total) }}</td>
          </tr>
        </tbody>
      </table>
    </div>
  </NCard>
</template>
