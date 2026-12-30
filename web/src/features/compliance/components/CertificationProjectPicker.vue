<script setup lang="ts">
import { computed, ref } from 'vue'
import { useThemeVars } from 'naive-ui'
import { ChevronRight20Regular, Image24Regular } from '@vicons/fluent'
import { certificationCards } from '../models/certificationProjects'
import type { Project } from '@/snapshot'
const props = defineProps<{ projects: Project[]; artwork: Record<string, string> }>()
defineEmits<{ select: [project: Project] }>()
const cards = computed(() => certificationCards(props.projects))
const theme = useThemeVars()
// Pass the theme values explicitly to the grid and the teleported branch list.
const pickerColors = computed(() => ({
  '--picker-surface': theme.value.cardColor,
  '--picker-border': theme.value.borderColor,
  '--picker-divider': theme.value.dividerColor,
  '--picker-accent': theme.value.primaryColor,
  '--picker-text': theme.value.textColor1,
  '--picker-muted': theme.value.textColor3,
  '--picker-info': theme.value.infoColor
}))
const openFamily = ref('')
const selected = computed(() => cards.value.find((c) => c.key === openFamily.value))
</script>
<template>
  <section class="certification" :style="pickerColors">
    <div class="project-grid">
      <div v-for="card in cards" :key="card.key" class="project-card-shell">
        <n-button
          class="project-card"
          text
          block
          :aria-haspopup="card.grouped ? 'dialog' : undefined"
          @click="card.grouped ? (openFamily = card.key) : $emit('select', card.members[0])"
          ><span class="project-artwork"
            ><img
              v-if="card.artwork"
              alt=""
              :src="'data:image/webp;base64,' + artwork[card.artwork]" /><n-icon
              v-else
              size="48"
              aria-hidden="true"
              ><Image24Regular /></n-icon></span
          ><span class="project-card-footer"
            ><span class="project-label">{{ card.label }}</span
            ><ChevronRight20Regular class="project-direction-icon" aria-hidden="true" /></span
        ></n-button>
      </div>
    </div>
  </section>
  <n-modal
    :show="!!selected"
    preset="card"
    :title="selected?.label"
    :aria-label="selected?.label"
    class="project-picker"
    @update:show="openFamily = ''"
    ><ul class="project-options" :style="pickerColors">
      <li v-for="item in selected?.members" :key="item.slug">
        <n-card
          tag="button"
          type="button"
          class="project-option"
          size="small"
          :bordered="false"
          @click="$emit('select', item)"
          ><span class="project-option-name">{{ item.selection.label }}</span
          ><ChevronRight20Regular class="project-direction-icon" aria-hidden="true"
        /></n-card>
      </li></ul
  ></n-modal>
</template>
<style scoped>
.certification {
  container-type: inline-size;
}
.project-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: clamp(10px, 1.8cqw, 20px);
}
.project-card-shell,
.project-option-shell {
  position: relative;
  display: grid;
  min-width: 0;
}
.project-card {
  overflow: hidden;
  height: 100%;
  border: 1px solid var(--picker-border);
  border-radius: 12px;
  background: var(--picker-surface);
  text-decoration: none;
  white-space: normal;
}
.project-card :deep(.n-button__content) {
  flex-direction: column;
  align-items: stretch;
  justify-content: start;
  width: 100%;
  height: 100%;
}
.project-card-footer {
  display: flex;
  flex: 1;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
  min-height: clamp(44px, 5.5cqw, 58px);
  padding: 8px clamp(9px, 1.5cqw, 16px);
  border-top: 1px solid var(--picker-divider);
  text-align: start;
}
.project-label {
  min-width: 0;
  color: var(--picker-text);
  font-size: clamp(0.875rem, 1.55cqw, 1.125rem);
  font-weight: 650;
  line-height: 1.25;
  overflow-wrap: anywhere;
}
.project-artwork {
  --artwork-surface: color-mix(in srgb, var(--picker-surface) 89%, var(--picker-info));
  --artwork-glow: color-mix(in srgb, var(--picker-surface) 76%, var(--picker-info));
  --artwork-shadow: color-mix(in srgb, var(--picker-text) 25%, transparent);
  display: grid;
  grid-template-rows: minmax(0, 1fr);
  width: 100%;
  place-items: center;
  aspect-ratio: 1.9;
  background: radial-gradient(ellipse at 50% 0%, var(--artwork-glow), var(--artwork-surface) 82%);
  color: var(--picker-muted);
}
.project-options {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 8px;
  margin: 0;
  padding: 0;
  list-style: none;
}
.project-options .project-option {
  min-width: 0;
  min-height: 64px;
  border: 1px solid var(--picker-divider);
  border-radius: 10px;
  background: color-mix(in srgb, var(--picker-surface) 95%, var(--picker-text));
  text-decoration: none;
  transition: none;
}
.project-card:is(:hover, :focus-visible),
.project-options .project-option:is(:hover, :focus-visible) {
  border-color: var(--picker-accent);
  background: color-mix(in srgb, var(--picker-surface) 94%, var(--picker-accent));
}
.project-card:focus-visible,
.project-option:focus-visible {
  outline: 2px solid var(--picker-accent);
  outline-offset: 2px;
}
.project-option :deep(.n-card__content) {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding-block: 12px;
}
.project-option-name {
  min-width: 0;
  color: var(--picker-text);
  font-size: 1rem;
  font-weight: 600;
  overflow-wrap: anywhere;
}
.project-direction-icon {
  flex: none;
  width: 1.125rem;
  height: 1.125rem;
  color: var(--picker-muted);
}
.project-card:is(:hover, :focus-visible) .project-direction-icon,
.project-option:is(:hover, :focus-visible) .project-direction-icon {
  color: var(--picker-accent);
}
:global(.project-picker) {
  width: min(30rem, calc(100vw - 32px));
}
@container (max-width: 650px) {
  .project-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
@container (max-width: 270px) {
  .project-grid {
    grid-template-columns: minmax(0, 1fr);
  }
}
.project-artwork img {
  width: 100%;
  height: 100%;
  min-height: 0;
  object-fit: contain;
  padding: 4% 6%;
  filter: drop-shadow(0 4px 5px var(--artwork-shadow));
}
.project-option {
  cursor: pointer;
  text-align: start;
}
</style>
