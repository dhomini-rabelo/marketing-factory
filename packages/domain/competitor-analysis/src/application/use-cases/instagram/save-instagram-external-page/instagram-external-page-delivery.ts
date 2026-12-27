import type {
  InstagramExternalFact,
  InstagramExternalPage,
} from '@domain/competitor-analysis/enterprise/entities/instagram-external-page'

type NullableFactFields = Pick<
  InstagramExternalFact,
  'figure' | 'sample' | 'publishedAt' | 'market' | 'isSelfDeclared' | 'brand' | 'subject' | 'subjectMentions'
>

export type InstagramExternalFactDelivery = Omit<InstagramExternalFact, keyof NullableFactFields> &
  Partial<NullableFactFields>

export type InstagramExternalPageDelivery = Pick<InstagramExternalPage, 'url' | 'kind'> &
  Partial<Pick<InstagramExternalPage, 'publisher' | 'unavailableReason' | 'notMeasured'>> & {
    readAt: string
    facts: InstagramExternalFactDelivery[]
  }
