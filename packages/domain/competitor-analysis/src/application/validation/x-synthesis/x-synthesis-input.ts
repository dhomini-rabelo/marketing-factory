import type { XInput } from '@domain/competitor-analysis/application/types/x-input'
import type {
  XConclusion,
  XGap,
  XSaturatedItem,
  XSynthesisDocument,
} from '@domain/competitor-analysis/enterprise/entities/x-round-document'

export type XEvidenceInput = {
  kind: string
  url?: string
  source?: string
  competitor?: string | null
  id?: string
  key?: string
}

type XWithEvidenceInput<Item> = Omit<XInput<Item>, 'evidence'> & {
  evidence: XEvidenceInput[]
}

type XRequiredInput<Item> = { [Key in keyof Item]: NonNullable<Item[Key]> }

export type XSynthesisInput = Omit<
  XInput<XSynthesisDocument>,
  'conclusions' | 'publicQuotes' | 'gaps' | 'saturated'
> & {
  conclusions: XWithEvidenceInput<XRequiredInput<XConclusion>>[]
  publicQuotes: string[]
  gaps: XWithEvidenceInput<XRequiredInput<XGap>>[]
  saturated: XWithEvidenceInput<XSaturatedItem>[]
}
