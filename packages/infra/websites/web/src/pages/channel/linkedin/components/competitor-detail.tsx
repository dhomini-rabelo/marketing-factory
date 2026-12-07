import { FormatAndRhythm } from '@/pages/channel/linkedin/components/format-and-rhythm'
import { GrokReading } from '@/pages/channel/linkedin/components/grok-reading'
import { NewsletterBlock } from '@/pages/channel/linkedin/components/newsletter-block'
import { PeopleSection } from '@/pages/channel/linkedin/components/people-section'
import { PostsTable } from '@/pages/channel/linkedin/components/posts-table'
import { ProfileSummary } from '@/pages/channel/linkedin/components/profile-summary'
import { StateMessage } from '@/pages/channel/linkedin/components/state-message'
import { TopPosts } from '@/pages/channel/linkedin/components/top-posts'
import { computeStats } from '@/pages/channel/linkedin/utils/calculos'
import { formatDate } from '@/pages/project/utils/format-date'
import type { LinkedinCompetitorHttp } from '@/api/models/linkedin-competitor'

type CompetitorDetailProps = {
  data: LinkedinCompetitorHttp
}

export function CompetitorDetail({ data }: CompetitorDetailProps) {
  const stats = computeStats(data)
  const isPartial = data.status === 'partial'
  const hasPosts = data.posts.length > 0
  const hasAuthorialPosts = stats.authorialPosts.length > 0

  return (
    <div data-secao="aba-concorrente" data-competitor={data.competitor}>
      <div className="mt-2.5 flex items-center gap-3.5 rounded-3 bg-card px-4 py-2 shadow-1">
        <h2 className="text-[17px] font-bold">{data.competitor}</h2>
        <div className="flex flex-1 flex-wrap gap-x-3 text-xs text-ink-3">
          <a href={data.pageUrl} target="_blank" rel="noopener noreferrer" className="font-semibold text-brand">
            página no LinkedIn
          </a>
          <span>
            Coletada {formatDate(data.collectedAt)} · {data.posts.length} posts lidos
          </span>
        </div>
      </div>
      {isPartial && (
        <StateMessage state="leitura-parcial" tone="attention">
          Leitura parcial: o que já foi gravado aparece abaixo
        </StateMessage>
      )}
      <ProfileSummary data={data} stats={stats} />
      {hasAuthorialPosts && <TopPosts posts={stats.topPosts} />}
      {hasAuthorialPosts && <FormatAndRhythm stats={stats} />}
      {hasPosts && <PostsTable posts={data.posts} />}
      {!hasPosts && (
        <StateMessage state="sem-posts" tone={isPartial ? 'attention' : 'neutral'}>
          {isPartial ? 'Posts não lidos' : 'Não publicou nos últimos 90 dias'}
        </StateMessage>
      )}
      <GrokReading reading={data.reading} />
      <PeopleSection data={data} />
      <NewsletterBlock newsletter={data.newsletter} />
    </div>
  )
}
