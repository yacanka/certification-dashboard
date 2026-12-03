<script setup lang="ts">
import {
  computed,
  defineAsyncComponent,
  nextTick,
  onMounted,
  onUnmounted,
  ref,
  shallowRef
} from 'vue'
import { NAlert, NButton, NEmpty, NSpin, useThemeVars } from 'naive-ui'
import ProjectPicker from './ProjectPicker.vue'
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

async function readLocation() {
  const previous = selection.value
  const id = window.location.hash.slice(1)
  selection.value = snapshot.value?.projects.find((item) => item.id === id)?.id ?? ''
  mode.value = 'panel'
  selectedRow.value = null
  await nextTick()
  if (selection.value) {
    document.getElementById('project-title')?.focus()
  } else if (previous) {
    document.querySelector<HTMLAnchorElement>(`.project-card[href="#${previous}"]`)?.focus()
  }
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
    state.value = 'ready'
    await readLocation()
  } catch {
    errorMessage.value = 'Dashboard verisi yüklenemedi.'
    state.value = 'error'
  }
}

onMounted(() => {
  window.addEventListener('hashchange', readLocation)
  void loadSnapshot()
})
onUnmounted(() => window.removeEventListener('hashchange', readLocation))
</script>

<template>
  <main class="site" :style="tokens">
    <div class="workspace">
      <header v-if="project || state !== 'ready' || !snapshot?.projects.length" class="site-header">
        <h1 id="project-title" tabindex="-1">
          {{ project ? projectLabel(project.id) + ' · ' : '' }}Certification Dashboard
        </h1>
        <NButton v-if="project" tag="a" href="#" tertiary>Proje seçimi</NButton>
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
      <div v-else-if="!snapshot?.projects.length" class="state-panel">
        <NEmpty description="Yayımlanan dosyada proje bulunmuyor." />
      </div>
      <ProjectPicker v-else-if="!project || !analytics" :projects="snapshot.projects" />
      <template v-else>
        <div class="scope-line">
          <p aria-label="Grafik kapsamı" aria-live="polite">
            {{ focusedPanel }} · {{ integer.format(analytics.total) }} belge
          </p>
          <NButton v-if="selectedRow" size="small" @click="selectedRow = null"
            >Seçimi temizle</NButton
          >
        </div>
        <section class="chart-section" aria-label="Grafikler">
          <Charts :analytics="analytics" :statuses="project.statuses" />
        </section>
        <PanelBreakdown
          :project="project"
          :mode="mode"
          :selected-id="selectedRow?.id"
          @select="toggleRow"
          @update:mode="changeMode"
        />
      </template>
      <p v-if="state === 'ready' && snapshot" class="report-stamp">
        Rapor tarihi <time :datetime="snapshot.generated_at">{{ stamp }}</time>
      </p>
    </div>
  </main>
</template>
