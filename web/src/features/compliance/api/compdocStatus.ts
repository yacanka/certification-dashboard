import { errorText as t } from '../../../shared/api/errorLanguage.ts'

/** The team holding a workflow stage is separate from the document's named contacts. */
export function workflowHolder(status: string) {
  switch (status) {
    case 'to_be_issued':
    case 'expected':
    case 'delayed':
    case 'to_be_updated':
    case 'to_be_updated_to_be_re-submitted':
    case 'to_be_re-submitted':
      return t('Design', 'Tasarım')
    case 'missing_target':
    case 'aw-review':
    case 'aw_review':
    case 'airworthiness_review':
    case 'unknown':
      return t('Airworthiness', 'Uçuşa elverişlilik')
    case 'authority_review':
      return t('Authority', 'Otorite')
    case 'authority_approved':
      return t('None', 'Kimsede değil')
    default:
      return '—'
  }
}
