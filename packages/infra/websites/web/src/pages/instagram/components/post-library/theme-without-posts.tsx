import type { InstagramTopicSummary } from '@/api/models/instagram'
import { countOutOfLibrary, describeOutReasons } from '@/pages/instagram/utils/library-counts'
import { describeCheckedLinks, wasThemeSearched } from '@/pages/instagram/utils/theme-summary'
import { TOPIC_LABELS } from '@/pages/instagram/utils/topic-labels'

type ThemeWithoutPostsProps = {
  summary: InstagramTopicSummary
}

export function ThemeWithoutPosts({ summary }: ThemeWithoutPostsProps) {
  const isSearched = wasThemeSearched(summary)
  const outReasons = describeOutReasons(countOutOfLibrary([summary]))

  return (
    <li className="flex flex-wrap items-baseline gap-x-2 rounded-3 border border-dashed border-line px-3.5 py-2">
      <span className="text-[13.5px] font-semibold text-ink-2">{TOPIC_LABELS[summary.topic]}</span>
      <span className="text-[12px] text-ink-3">
        {isSearched ? 'nenhum post no acervo' : 'ainda sem coleta'}
      </span>
      {isSearched && <span className="text-[12px] text-ink-3">{describeCheckedLinks(summary)}</span>}
      {outReasons && (
        <span className="text-[12px] text-ink-3">Fora do acervo neste tema: {outReasons}</span>
      )}
    </li>
  )
}
