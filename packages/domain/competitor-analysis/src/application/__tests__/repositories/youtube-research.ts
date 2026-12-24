import { ID } from '@domain/base'
import { YoutubeResearchRepository } from '@domain/competitor-analysis/application/repositories/youtube-research'
import { YoutubeResearch } from '@domain/competitor-analysis/enterprise/entities/youtube-research'

export class InMemoryYoutubeResearchRepository extends YoutubeResearchRepository {
  public items: YoutubeResearch[] = []

  async replaceForProject(
    research: YoutubeResearch,
  ): Promise<{ research: YoutubeResearch; wasCreated: boolean }> {
    const index = this.items.findIndex((item) => item.props.projectId.isEqual(research.props.projectId))

    if (index === -1) {
      this.items.push(research)
      return { research, wasCreated: true }
    }

    const replaced = YoutubeResearch.reference(this.items[index].id, research.props)
    this.items[index] = replaced

    return { research: replaced, wasCreated: false }
  }

  async findByProject(projectId: ID): Promise<YoutubeResearch | null> {
    return this.items.find((item) => item.props.projectId.isEqual(projectId)) ?? null
  }
}
