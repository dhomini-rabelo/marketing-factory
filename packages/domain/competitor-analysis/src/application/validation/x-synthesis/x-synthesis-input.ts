import type { XInput } from '@domain/competitor-analysis/application/types/x-input'
import type {
  XAgendaItem,
  XAvoidItem,
  XConclusion,
  XGap,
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

export type XSynthesisInput = Omit<
  XInput<XSynthesisDocument>,
  'conclusions' | 'gaps' | 'agenda' | 'avoid'
> & {
  conclusions: XWithEvidenceInput<XConclusion>[]
  gaps: XWithEvidenceInput<XGap>[]
  agenda: XWithEvidenceInput<XAgendaItem>[]
  avoid: XWithEvidenceInput<XAvoidItem>[]
}
