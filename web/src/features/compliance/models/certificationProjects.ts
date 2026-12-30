import type { Project as CertificationProject } from '@/snapshot'

export type CertificationCard = {
  artwork?: string
  key: string
  label: string
  grouped: boolean
  members: CertificationProject[]
}

export function certificationCards(projects: readonly CertificationProject[]): CertificationCard[] {
  const entries = [...projects].sort(
    (first, second) =>
      first.selection.order - second.selection.order ||
      (first.slug < second.slug ? -1 : first.slug > second.slug ? 1 : 0)
  )
  const cards = new Map<string, CertificationCard>()
  for (const project of entries) {
    const { selection } = project
    const key = selection.group ? `group:${selection.group.key}` : project.slug
    const card = cards.get(key)
    if (card) {
      card.members.push(project)
    } else {
      cards.set(key, {
        key,
        artwork: selection.artwork,
        label: selection.group?.label ?? selection.label,
        grouped: selection.group !== null,
        members: [project]
      })
    }
  }
  for (const card of cards.values()) {
    if (!card.grouped || card.members.length !== 1) continue
    const member = card.members[0]
    const label = member.selection.label
    if (card.label !== label) card.label += ' · ' + label
    card.grouped = false
  }
  return [...cards.values()]
}
