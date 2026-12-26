import type { ChannelAnalysisRepository } from '@domain/competitor-analysis/application/repositories/channel-analysis'
import type { CompetitorRepository } from '@domain/competitor-analysis/application/repositories/competitor'
import type { LinkedinAnalysisRepository } from '@domain/competitor-analysis/application/repositories/linkedin-analysis'
import type { LinkedinCompetitorRepository } from '@domain/competitor-analysis/application/repositories/linkedin-competitor'
import type { MarketResearchRepository } from '@domain/competitor-analysis/application/repositories/market-research'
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
  linkedinAnalysis: LinkedinAnalysisRepository
  linkedinCompetitor: LinkedinCompetitorRepository
  marketResearch: MarketResearchRepository
  seoRound: SeoRoundRepository
  tiktokRound: TiktokRoundRepository
  xRound: XRoundRepository
  youtubeCollection: YoutubeCollectionRepository
  youtubeResearch: YoutubeResearchRepository
}
