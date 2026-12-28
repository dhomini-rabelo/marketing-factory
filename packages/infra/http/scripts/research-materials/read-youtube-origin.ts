import { createID } from '@domain/base'
import { ResearchName } from '@domain/competitor-analysis'
import { SqliteYoutubeResearchRepository } from '@infra/db'
import { readCommentsWithoutQuoteFile } from '../youtube-research/curated-data'
import { readMaterial } from '../youtube-research/read-material'
import { ResearchSource } from '../youtube-research/research-source'
import type { Database } from './utils/database'
import { ImportRefusal } from './utils/import-refusal'
import type { OriginReading } from './utils/origin-reading'
import type { Manifest } from './read-manifest'

type Options = {
  database: Database
  projectId: string
  origin: NonNullable<Manifest['youtube']>
}

export async function readYoutubeOrigin({ database, projectId, origin }: Options): Promise<OriginReading> {
  const repository = new SqliteYoutubeResearchRepository(database)
  const saved = await repository.findByProject(createID(projectId))

  if (!saved) {
    throw new ImportRefusal('O projeto não tem pesquisa do YouTube gravada no banco')
  }

  const withoutQuote = readCommentsWithoutQuoteFile(origin.commentsWithoutQuote)
  const source = new ResearchSource(origin.collection)

  try {
    const { items, withheldComments, withheldCopies } = readMaterial(
      source,
      saved.props.document,
      withoutQuote,
    )

    return {
      research: ResearchName.YOUTUBE,
      items,
      withheld: withheldComments,
      withheldCopies,
      emptyRows: 0,
    }
  } finally {
    source.close()
  }
}
