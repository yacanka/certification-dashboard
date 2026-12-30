export interface CompdocOption {
  value: string
  label: string
}

export interface StatusColorSet {
  color: string
  color25: string
  color50: string
  color75: string
}

const design = colorSet('#ffc000')
const awReview = colorSet('#91ead2')

export const statusColors: Record<string, StatusColorSet> = {
  to_be_issued: design,
  expected: colorSet('#94a3b8'),
  unknown: colorSet('#94a3b8'),
  missing_target: colorSet('#64748b'),
  airworthiness_review: awReview,
  'aw-review': awReview,
  aw_review: awReview,
  'to_be_re-submitted': design,
  to_be_updated: design,
  'to_be_updated_to_be_re-submitted': design,
  authority_review: colorSet('#e98960'),
  authority_approved: colorSet('#92d050'),
  delayed: colorSet('#FFC7CE')
}

function colorSet(color: string): StatusColorSet {
  return { color, color25: `${color}40`, color50: `${color}80`, color75: `${color}bf` }
}
