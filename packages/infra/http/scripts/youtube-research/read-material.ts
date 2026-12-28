import type { ResearchMaterialItem } from '@domain/competitor-analysis'
import { readChannelMaterial } from './read-channel-material'
import { readSearchMaterial } from './read-search-material'
import { readTextMaterial, readWithheldComments } from './read-text-material'
import { readVideoMaterial } from './read-video-material'
import type { ResearchSource } from './research-source'
import type { StructuredResearch } from './utils/structured-research'
import { createCopyWithholding } from './utils/withheld-copies'

export function readMaterial(
  source: ResearchSource,
  research: StructuredResearch,
  withoutQuote: Set<string>,
) {
  const copies = createCopyWithholding(source, readWithheldComments(source, withoutQuote))
  const texts = readTextMaterial({ source, research, withoutQuote, copies })
  const items: ResearchMaterialItem[] = [
    ...readVideoMaterial({ source, research, copies }),
    ...readChannelMaterial(source, research),
    ...readSearchMaterial(source),
    ...texts.items,
  ]

  return { items, withheldComments: texts.withheldComments, withheldCopies: copies.count() }
}
