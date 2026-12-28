import { useState } from 'react'
import { CompetitorDetail } from '@/pages/channel/linkedin/components/competitor-detail'
import { CompetitorsOverview } from '@/pages/channel/linkedin/components/competitors-overview'
import { NewsletterOverview } from '@/pages/channel/linkedin/components/newsletter-overview'
import { PeopleOverview } from '@/pages/channel/linkedin/components/people-overview'
import { StateMessage } from '@/pages/channel/linkedin/components/state-message'
import { TabPills } from '@/pages/channel/linkedin/components/tab-pills'
import type { CompetitorEntry } from '@/pages/channel/linkedin/utils/competitor-entries'
import { OVERVIEW_TAB_KEY } from '@/pages/channel/linkedin/utils/tabs'

type CompetitorsSectionProps = {
  entries: CompetitorEntry[]
  hasError: boolean
  isRetrying: boolean
  onRetry: () => void
}

export function CompetitorsSection({ entries, hasError, isRetrying, onRetry }: CompetitorsSectionProps) {
  const [activeTab, setActiveTab] = useState(OVERVIEW_TAB_KEY)
  const tabs = [
    { key: OVERVIEW_TAB_KEY, label: 'Visão geral' },
    ...entries.map((entry) => ({ key: entry.key, label: entry.label })),
  ]
  const activeEntry = entries.find((entry) => entry.key === activeTab)

  return (
    <section aria-label="Pesquisa por concorrente" className="grid gap-1">
      <h2 className="font-brand text-[22px] font-extrabold tracking-[-0.02em]">Os concorrentes, post a post, as pessoas e a newsletter</h2>
      {hasError && (
        <StateMessage state="concorrentes-com-erro" tone="attention" onRetry={onRetry} isRetrying={isRetrying}>
          Alguns concorrentes não carregaram
        </StateMessage>
      )}
      <TabPills label="Visão geral ou um concorrente" tabs={tabs} activeTab={activeTab} onChange={setActiveTab} />
      {activeEntry ? (
        <CompetitorDetail data={activeEntry.data} />
      ) : (
        <>
          <CompetitorsOverview entries={entries} />
          <PeopleOverview entries={entries} />
          <NewsletterOverview entries={entries} />
        </>
      )}
    </section>
  )
}
