import type { ResearchMaterialItem } from '@domain/competitor-analysis'
import { readChannelMaterial } from './read-channel-material'
import { readSearchMaterial } from './read-search-material'
import { readTextMaterial } from './read-text-material'
import { readVideoMaterial } from './read-video-material'
import type { ResearchSource } from './research-source'
import type { StructuredResearch } from './utils/structured-research'

export function readMaterial(
  source: ResearchSource,
  research: StructuredResearch,
  withoutQuote: Set<string>,
) {
  const texts = readTextMaterial(source, research, withoutQuote)
  const items: ResearchMaterialItem[] = [
    ...readVideoMaterial(source, research),
    ...readChannelMaterial(source, research),
    ...readSearchMaterial(source),
    ...texts.items,
  ]

  return { items, withheldComments: texts.withheldComments }
}
