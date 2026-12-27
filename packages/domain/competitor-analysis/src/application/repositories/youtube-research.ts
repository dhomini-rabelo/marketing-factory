import { ID } from '@domain/base'
import { YoutubeResearch } from '@domain/competitor-analysis/enterprise/entities/youtube-research'

export abstract class YoutubeResearchRepository {
  abstract replaceForProject(
    research: YoutubeResearch,
  ): Promise<{ research: YoutubeResearch; wasCreated: boolean }>
  abstract findByProject(projectId: ID): Promise<YoutubeResearch | null>
}
