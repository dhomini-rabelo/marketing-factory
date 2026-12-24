import { XSignalDocumentSource } from '@domain/competitor-analysis/enterprise/entities/x-round-document'

export type XSynthesisReferences = {
  postKeys: Set<string>
  videoKeys: Set<string>
  mentionKeys: Set<string>
  conversationKeys: Set<string>
  competitorSignalIds: Map<string, Set<string>>
  documentSignalIds: Record<
    XSignalDocumentSource.CREATORS | XSignalDocumentSource.CATEGORY,
    Set<string>
  >
  indicatorKeys: Set<string>
  creatorHandles: Set<string>
}
