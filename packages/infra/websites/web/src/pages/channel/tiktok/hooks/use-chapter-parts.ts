import type { TiktokRoundSummary } from '@/api/models/tiktok'
import { useOpenRound } from '@/pages/channel/tiktok/hooks/use-open-round'
import { CHAPTER_PARTS, listChapterParts } from '@/pages/channel/tiktok/utils/page-parts'

export function useChapterParts(projectId: string, rounds: TiktokRoundSummary[]) {
  const { round } = useOpenRound(projectId, rounds).state

  return { state: { parts: round ? listChapterParts(round.data) : CHAPTER_PARTS } }
}
