import {
  XAffiliationEvidenceType,
  type XRepresentative,
  type XRepresentativePost,
} from '@/api/models/x-competitor'
import { getXInteractions } from './x-mentions'

export const X_PEOPLE_LIMIT = 10
export const X_VISIBLE_PERSON_POSTS = 3

export const X_EVIDENCE_TYPE_LABELS: Record<XAffiliationEvidenceType, string> = {
  [XAffiliationEvidenceType.BIO]: 'Bio do perfil',
  [XAffiliationEvidenceType.AFFILIATE_BADGE]: 'Selo de afiliado',
  [XAffiliationEvidenceType.COMPANY_POST]: 'Post da empresa',
}

export function rankXRepresentatives(people: XRepresentative[]): XRepresentative[] {
  return [...people].sort((first, second) => (second.followers ?? -1) - (first.followers ?? -1))
}

export function rankXPersonPosts(posts: XRepresentativePost[]): XRepresentativePost[] {
  return [...posts].sort(
    (first, second) => (getXInteractions(second) ?? -1) - (getXInteractions(first) ?? -1),
  )
}
