import { XSignalDocumentSource } from '@domain/competitor-analysis/enterprise/entities/x-round-document'

export type XSynthesisReferences = {
  postKeys: Set<string>
  personPostKeys: Set<string>
  categoryPostKeys: Set<string>
  videoKeys: Set<string>
  mentionKeys: Set<string>
  quotableMentionKeys: Set<string>
  competitorSignalIds: Map<string, Set<string>>
  documentSignalIds: Record<
    XSignalDocumentSource.CREATORS | XSignalDocumentSource.CATEGORY,
    Set<string>
  >
  indicatorKeys: Set<string>
}
