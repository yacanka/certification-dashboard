export function humanizeCompdocStatus(status: unknown, label?: string): string {
  if (status === 'expected' && (!label || ['expected', 'in design'].includes(label.toLowerCase())))
    return 'In design'
  if (label) return label
  if (status === 'to_be_issued') return 'In Design'
  if (status === 'missing_target') return 'In Design (date missing)'
  const words = String(status || 'unknown')
    .replaceAll('_', ' ')
    .replaceAll('-', ' ')
  return words.charAt(0).toUpperCase() + words.slice(1)
}
