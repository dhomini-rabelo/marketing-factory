import type { YoutubeResearch, YoutubeResearchDocument } from '@domain/competitor-analysis'

export type YoutubeResearchHttp = YoutubeResearchDocument

export class YoutubeResearchPresenter {
  static toHttp(research: YoutubeResearch): YoutubeResearchHttp {
    return research.props.document
  }
}
