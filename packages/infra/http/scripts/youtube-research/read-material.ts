import type { ResearchMaterialItem } from '@domain/competitor-analysis'
import { readChannelMaterial } from './read-channel-material'
import { readSearchMaterial } from './read-search-material'
import { readVideoMaterial } from './read-video-material'
import type { ResearchSource } from './research-source'
import type { StructuredResearch } from './utils/structured-research'

export function readMaterial(source: ResearchSource, research: StructuredResearch): ResearchMaterialItem[] {
  return [
    ...readVideoMaterial(source, research),
    ...readChannelMaterial(source, research),
    ...readSearchMaterial(source),
  ]
}
