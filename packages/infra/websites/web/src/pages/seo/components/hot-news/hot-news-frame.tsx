import { useState, type ReactNode } from 'react'
import { API_URL } from '@/core/config'
import { PromptCard } from '@/layout/components/common/prompt-card/prompt-card'
import { Button } from '@/layout/components/ui/button'
import { buildHotNewsPrompt } from '@/layout/utils/prompts/build-hot-news-prompt'
import { HOT_NEWS_DOCUMENT_TITLE } from '@/layout/utils/prompts/document-titles'
import { HotNewsReminder } from '@/pages/seo/components/hot-news/hot-news-reminder'
import { countDaysSince } from '@/pages/search-performance/utils/snapshot-reminder'
import { formatCalendarDate } from '@/pages/search-performance/utils/format-snapshot-values'
import { countUnverifiedNews, shouldRemindHotNews } from '@/pages/seo/utils/hot-news-rules'
import type { HotNewsResearch } from '@/pages/seo/utils/hot-news-types'

type HotNewsFrameProps = {
  projectId: string
  research: HotNewsResearch | null
  children: ReactNode
}

const EMPTY_DESCRIPTION = 'Assuntos em alta no nicho do projeto, para usar como gancho dos posts'

function describeResearch(research: HotNewsResearch): string {
  const { researchedAt, researchedBy, windowStart, windowEnd, items } = research
  return `Pesquisa de ${formatCalendarDate(researchedAt)} por ${researchedBy} · notícias de ${formatCalendarDate(windowStart)} a ${formatCalendarDate(windowEnd)} · ${items.length} notícias, ${countUnverifiedNews(items)} não verificada`
}

export function HotNewsFrame({ projectId, research, children }: HotNewsFrameProps) {
  const [isPromptOpen, setIsPromptOpen] = useState(false)
  const needsReminder = research !== null && shouldRemindHotNews(countDaysSince(research.researchedAt, new Date()))

  function handleTogglePrompt() {
    setIsPromptOpen(!isPromptOpen)
  }

  return (
    <article aria-label={HOT_NEWS_DOCUMENT_TITLE} className="grid gap-3 rounded-3 bg-card p-4 shadow-1">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="grid gap-0.5">
          <h3 className="text-[15px] font-bold">{HOT_NEWS_DOCUMENT_TITLE}</h3>
          <p className="text-[12.5px] text-ink-3">{research ? describeResearch(research) : EMPTY_DESCRIPTION}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {research && needsReminder && <HotNewsReminder researchedAt={research.researchedAt} />}
          <Button variant="secondary" onClick={handleTogglePrompt} aria-expanded={isPromptOpen}>
            Pesquisar notícias quentes
          </Button>
        </div>
      </div>
      {isPromptOpen && (
        <PromptCard
          step={1}
          title="Pesquisar notícias quentes"
          hint="Copie o prompt, cole no Grok Bot e recarregue esta tela quando ele disser que gravou. O app não pesquisa nada sozinho."
          promptText={buildHotNewsPrompt({ projectId, apiUrl: API_URL })}
          copyLabel="Copiar prompt"
          variant="secondary"
        />
      )}
      {children}
    </article>
  )
}
