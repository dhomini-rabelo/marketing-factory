import type { ChannelAnalysisRepository } from '@domain/competitor-analysis/application/repositories/channel-analysis'
import type { CompetitorRepository } from '@domain/competitor-analysis/application/repositories/competitor'
import type { InstagramAnswerRepository } from '@domain/competitor-analysis/application/repositories/instagram-answer'
import type { InstagramCollectionRepository } from '@domain/competitor-analysis/application/repositories/instagram-collection'
import type { InstagramCommentReadingRepository } from '@domain/competitor-analysis/application/repositories/instagram-comment-reading'
import type { InstagramCreatorRepository } from '@domain/competitor-analysis/application/repositories/instagram-creator'
import type { InstagramExternalPageRepository } from '@domain/competitor-analysis/application/repositories/instagram-external-page'
import type { InstagramPostRepository } from '@domain/competitor-analysis/application/repositories/instagram-post'
import type { InstagramSessionRepository } from '@domain/competitor-analysis/application/repositories/instagram-session'
import type { InstagramSummaryRepository } from '@domain/competitor-analysis/application/repositories/instagram-summary'
import type { LinkedinAnalysisRepository } from '@domain/competitor-analysis/application/repositories/linkedin-analysis'
import type { LinkedinCompetitorRepository } from '@domain/competitor-analysis/application/repositories/linkedin-competitor'
import type { MarketResearchRepository } from '@domain/competitor-analysis/application/repositories/market-research'
import type { ResearchMaterialRepository } from '@domain/competitor-analysis/application/repositories/research-material'
import type { SeoRoundRepository } from '@domain/competitor-analysis/application/repositories/seo-round'
import type { TiktokRoundRepository } from '@domain/competitor-analysis/application/repositories/tiktok-round'
import type { XRoundRepository } from '@domain/competitor-analysis/application/repositories/x-round'
import type { YoutubeCollectionRepository } from '@domain/competitor-analysis/application/repositories/youtube-collection'
import type { YoutubeResearchRepository } from '@domain/competitor-analysis/application/repositories/youtube-research'
import type { ProjectRepository } from '@domain/projects'

export type CompetitorAnalysisRepos = {
  project: ProjectRepository
  channelAnalysis: ChannelAnalysisRepository
  competitor: CompetitorRepository
  instagramAnswer: InstagramAnswerRepository
  instagramCollection: InstagramCollectionRepository
  instagramCommentReading: InstagramCommentReadingRepository
  instagramCreator: InstagramCreatorRepository
  instagramExternalPage: InstagramExternalPageRepository
  instagramPost: InstagramPostRepository
  instagramSession: InstagramSessionRepository
  instagramSummary: InstagramSummaryRepository
  linkedinAnalysis: LinkedinAnalysisRepository
  linkedinCompetitor: LinkedinCompetitorRepository
  marketResearch: MarketResearchRepository
  researchMaterial: ResearchMaterialRepository
  seoRound: SeoRoundRepository
  tiktokRound: TiktokRoundRepository
  xRound: XRoundRepository
  youtubeCollection: YoutubeCollectionRepository
  youtubeResearch: YoutubeResearchRepository
}
