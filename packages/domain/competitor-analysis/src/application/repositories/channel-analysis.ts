import { ID } from '@domain/base'
import {
  Channel,
  ChannelAnalysis,
  SeoScore,
} from '@domain/competitor-analysis/enterprise/entities/channel-analysis'

export abstract class ChannelAnalysisRepository {
  abstract replaceForChannel(
    analysis: ChannelAnalysis,
  ): Promise<{ analysis: ChannelAnalysis; wasCreated: boolean }>
  abstract findByChannel(input: { projectId: ID; channel: Channel }): Promise<ChannelAnalysis | null>
  abstract listCollected(projectId: ID): Promise<ChannelAnalysis[]>
  abstract findSeoScore(projectId: ID): Promise<SeoScore | null>
}
