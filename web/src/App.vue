<script setup lang="ts">
import { computed, ref, shallowRef, watchEffect } from 'vue'
import { darkTheme, dateTrTR, NConfigProvider, NGlobalStyle, trTR, useOsTheme } from 'naive-ui'
import { themeOverrides, type ThemeName } from './app/services/theme'
import { formatTurkishDateTime } from './shared/utils/time'
import type { Snapshot, Project } from './snapshot'
import CertificationProjectPicker from './features/compliance/components/CertificationProjectPicker.vue'
import CertificationProjectHeading from './features/compliance/components/CertificationProjectHeading.vue'
import Dashboard from './Dashboard.vue'
import {
  useDashboardSettings,
  type DashboardSettings
} from './features/compliance/composables/dashboardSettings'

const { snapshot } = defineProps<{ snapshot: Snapshot }>()
const selected = shallowRef<Project>()
const preference = ref<ThemeName | 'system'>('system')
const osTheme = useOsTheme()
const themeName = computed(() =>
  preference.value === 'system' ? (osTheme.value ?? 'light') : preference.value
)
watchEffect(() => {
  document.documentElement.dataset.theme = themeName.value
})
const options = [
  { label: 'Sistem', value: 'system' },
  { label: 'Açık', value: 'light' },
  { label: 'Koyu', value: 'dark' }
]
const updated = formatTurkishDateTime(snapshot.generated_at, true)
// Embedded dashboards also work when the host disallows browser storage.
const saved = new Map<string, DashboardSettings>()
const settings = useDashboardSettings(() => selected.value?.slug, {
  async read(slug) {
    return saved.get(slug) ?? { show_slice_labels: false }
  },
  async save(slug, value) {
    saved.set(slug, value)
  }
})
</script>
<template>
  <NConfigProvider
    :theme="themeName === 'dark' ? darkTheme : null"
    :theme-overrides="themeOverrides"
    :locale="trTR"
    :date-locale="dateTrTR"
  >
    <NGlobalStyle />
    <main>
      <template v-if="selected">
        <CertificationProjectHeading
          :project-name="selected.name"
          :settings="settings"
          @back="selected = undefined"
        >
          <template #viewer-settings>
            <n-flex align="center" justify="space-between">
              <span>Tema</span>
              <n-select
                v-model:value="preference"
                :input-props="{ 'aria-label': 'Tema' }"
                :options="options"
                style="width: 132px"
              />
            </n-flex>
          </template>
        </CertificationProjectHeading>
        <Dashboard
          :summary="selected.summary"
          :updated="updated"
          :theme-name="themeName"
          :settings="settings.state"
        />
      </template>
      <template v-else>
        <n-flex align="center" justify="space-between" class="picker-heading">
          <h1>Certification Dashboard</h1>
          <n-flex align="center">
            <n-text depth="3">Güncellendi {{ updated }}</n-text>
            <n-select
              v-model:value="preference"
              :input-props="{ 'aria-label': 'Tema' }"
              :options="options"
              style="width: 132px"
            />
          </n-flex>
        </n-flex>
        <CertificationProjectPicker
          :projects="snapshot.projects"
          :artwork="snapshot.artwork"
          @select="selected = $event"
        />
      </template>
    </main>
  </NConfigProvider>
</template>
<style scoped>
main {
  margin: 0 auto;
  max-width: var(--app-content-max-width);
  padding: var(--app-gutter);
}
.picker-heading {
  margin-bottom: 20px;
}
h1 {
  margin: 0;
  font-size: clamp(1.375rem, 3vw, 2rem);
  letter-spacing: -0.025em;
}
</style>
