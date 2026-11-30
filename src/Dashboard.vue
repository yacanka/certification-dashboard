<script setup lang="ts">
import { computed, defineAsyncComponent, onMounted, ref, shallowRef } from 'vue'
import { NAlert, NButton, NEmpty, NSpin, useThemeVars } from 'naive-ui'
import PanelBreakdown from './PanelBreakdown.vue'
import { ataLabel, formatTimestamp, integer, panelLabel, projectLabel } from './presentation'
import {
  parseSnapshot,
  SNAPSHOT_FILE,
  UnsupportedSnapshotVersion,
  type PanelRow,
  type Snapshot
} from './snapshot'

const props = defineProps<{ isDark: boolean }>()
const Charts = defineAsyncComponent(() => import('./Charts.vue'))
const theme = useThemeVars()
const snapshot = shallowRef<Snapshot | null>(null)
const selection = ref('')
const mode = ref<'panel' | 'ata'>('panel')
const selectedRow = shallowRef<PanelRow | null>(null)
const state = ref<'loading' | 'missing' | 'error' | 'ready'>('loading')
const errorMessage = ref('')

const projectOptions = computed(
  () =>
    snapshot.value?.projects.map(({ id }) => ({
      label: projectLabel(id),
      value: id
    })) ?? []
)
const project = computed(() => snapshot.value?.projects.find(({ id }) => id === selection.value))
const analytics = computed(() => selectedRow.value?.analytics ?? project.value?.analytics)
const stamp = computed(() => (snapshot.value ? formatTimestamp(snapshot.value.generated_at) : ''))
const focusedPanel = computed(() => {
  const row = selectedRow.value
  if (!row) return 'Tüm paneller'
  const name = panelLabel(row.panel)
  return mode.value === 'ata' && row.ata[0] ? `${name} · ${ataLabel(row.ata[0])}` : name
})

const tokens = computed(() => ({
  'color-scheme': props.isDark ? 'dark' : 'light',
  '--surface': theme.value.bodyColor,
  '--card': theme.value.cardColor,
  '--ink': theme.value.textColor1,
  '--muted': theme.value.textColor2,
  '--border': theme.value.dividerColor,
  '--hover': theme.value.hoverColor,
  '--primary': theme.value.primaryColor
}))

function changeProject(id: string) {
  selection.value = id
  mode.value = 'panel'
  selectedRow.value = null
}

function selectProject(event: Event) {
  if (event.target instanceof HTMLSelectElement) changeProject(event.target.value)
}

function changeMode(value: 'panel' | 'ata') {
  if (mode.value === value) return
  mode.value = value
  selectedRow.value = null
}

function toggleRow(row: PanelRow) {
  selectedRow.value = selectedRow.value?.id === row.id ? null : row
}

async function loadSnapshot() {
  state.value = 'loading'
  errorMessage.value = ''
  try {
    const response = await fetch(`${import.meta.env.BASE_URL}${SNAPSHOT_FILE}`, {
      cache: 'no-cache'
    })
    if (response.status === 404) {
      state.value = 'missing'
      return
    }
    if (!response.ok) throw new Error('Snapshot fetch failed')
    try {
      snapshot.value = parseSnapshot(await response.json())
    } catch (error) {
      errorMessage.value =
        error instanceof UnsupportedSnapshotVersion
          ? 'Bu dashboard dosyasının sürümü desteklenmiyor.'
          : 'Yayımlanan dashboard dosyası geçersiz.'
      state.value = 'error'
      return
    }
    changeProject(snapshot.value.projects[0]?.id ?? '')
    state.value = 'ready'
  } catch {
    errorMessage.value = 'Dashboard verisi yüklenemedi.'
    state.value = 'error'
  }
}

onMounted(() => void loadSnapshot())
</script>

<template>
  <main class="site" :style="tokens">
    <div class="workspace">
      <header class="site-header">
        <div>
          <h1>Certification Dashboard</h1>
          <p v-if="state === 'ready' && snapshot">
            Rapor tarihi <time :datetime="snapshot.generated_at">{{ stamp }}</time>
          </p>
        </div>
        <div v-if="state === 'ready' && projectOptions.length" class="project-picker">
          <label for="project-picker">Proje</label>
          <select id="project-picker" :value="selection" @change="selectProject">
            <option v-for="option in projectOptions" :key="option.value" :value="option.value">
              {{ option.label }}
            </option>
          </select>
        </div>
      </header>

      <div v-if="state === 'loading'" class="state-panel" role="status">
        <NSpin size="small" />
        <span>Dashboard verisi yükleniyor.</span>
      </div>
      <div v-else-if="state === 'missing'" class="state-panel">
        <NEmpty description="Henüz yayımlanmış bir dashboard verisi yok." />
      </div>
      <NAlert v-else-if="state === 'error'" type="error" title="Veri açılamadı">
        <p class="error-message">{{ errorMessage }}</p>
        <NButton size="small" @click="loadSnapshot">Tekrar dene</NButton>
      </NAlert>
      <div v-else-if="!project || !analytics" class="state-panel">
        <NEmpty description="Yayımlanan dosyada proje bulunmuyor." />
      </div>
      <template v-else>
        <PanelBreakdown
          :project="project"
          :mode="mode"
          :selected-id="selectedRow?.id"
          @select="toggleRow"
          @update:mode="changeMode"
        />
        <section class="chart-section" aria-label="Grafikler">
          <div class="scope-line">
            <p aria-label="Grafik kapsamı" aria-live="polite">
              {{ focusedPanel }} · {{ integer.format(analytics.total) }} belge
            </p>
            <NButton v-if="selectedRow" size="small" @click="selectedRow = null"
              >Seçimi temizle</NButton
            >
          </div>
          <Charts :analytics="analytics" :statuses="project.statuses" />
        </section>
      </template>
    </div>
  </main>
</template>
