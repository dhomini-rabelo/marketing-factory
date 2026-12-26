import type { LinkedinAnalysis, LinkedinAnalysisPayload } from '@domain/competitor-analysis'

export type LinkedinAnalysisHttp = LinkedinAnalysisPayload & { savedAt: string }

export class LinkedinAnalysisPresenter {
  static toHttp(analysis: LinkedinAnalysis): LinkedinAnalysisHttp {
    return { ...analysis.props.data, savedAt: analysis.props.savedAt }
  }
}
