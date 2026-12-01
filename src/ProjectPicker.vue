<script setup lang="ts">
import { NButton, useThemeVars } from 'naive-ui'
import mountainSky from './assets/mountain-sky.webp'
import { projectLabel } from './presentation'
import type { Project } from './snapshot'

defineProps<{ projects: Project[] }>()
const theme = useThemeVars()
</script>

<template>
  <section class="certification" aria-labelledby="picker-title">
    <h1 id="picker-title">Certification Dashboard</h1>
    <div class="project-grid">
      <NButton
        v-for="project in projects"
        :key="project.id"
        tag="a"
        :href="`#${project.id}`"
        text
        block
        class="project-card"
      >
        <img :src="mountainSky" alt="" decoding="async" />
        <span class="project-label">{{ projectLabel(project.id) }}</span>
      </NButton>
    </div>
  </section>
</template>

<style scoped>
.certification {
  container-type: inline-size;
  padding: clamp(12px, 3.5vw, 48px);
  border-radius: v-bind('theme.borderRadius');
  --board-surface: color-mix(
    in srgb,
    light-dark(v-bind('theme.invertedColor'), v-bind('theme.cardColor')) 85%,
    v-bind('theme.infoColor')
  );
  --board-text: light-dark(v-bind('theme.baseColor'), v-bind('theme.textColorBase'));
  --board-shadow: color-mix(in srgb, var(--board-surface) 50%, transparent);
  background:
    linear-gradient(180deg, var(--board-shadow), var(--board-surface)),
    center top / cover url('./assets/mountain-sky.webp') var(--board-surface);
}
h1,
.project-label {
  color: var(--board-text);
  background: var(--board-surface);
}
h1 {
  margin: 0 0 clamp(18px, 3.3cqw, 46px);
  padding: 0.55em 0.7em;
  border: 2px solid currentColor;
  border-radius: 0.5em;
  text-align: center;
  text-transform: uppercase;
  font-size: clamp(1.25rem, 3.5cqw, 2.75rem);
  line-height: 1.15;
  letter-spacing: normal;
}
.project-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: clamp(14px, 2.7cqw, 36px);
}
.project-card {
  border-radius: 12px;
  white-space: normal;
}
.project-card :deep(.n-button__content) {
  width: 100%;
  flex-direction: column;
  gap: clamp(6px, 1.2cqw, 12px);
}
.project-card img {
  width: 74%;
  aspect-ratio: 1.2;
  object-fit: cover;
  border: 2px solid var(--board-text);
  border-radius: clamp(16px, 4cqw, 48px);
  box-shadow: 0 6px 16px var(--board-shadow);
}
.project-label {
  padding: 0.28em 0.65em;
  border-radius: 0.3em;
  font-size: clamp(0.875rem, 1.65cqw, 1.375rem);
  font-weight: 700;
  line-height: 1.2;
}
.project-card:is(:hover, :focus-visible) .project-label {
  text-decoration: underline;
}
.project-card:focus-visible {
  outline: 3px solid var(--board-text);
  outline-offset: 2px;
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
</style>
