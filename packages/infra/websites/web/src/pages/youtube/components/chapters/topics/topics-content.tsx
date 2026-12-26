import { useState } from 'react'
import type { YoutubeTopics } from '@/api/models/youtube-research-topics'
import { ChapterPart } from '@/layout/components/research/chapter-part'
import { scrollToSection } from '@/layout/utils/scroll-to-section'
import { formatCount } from '@/pages/seo/utils/format-count'
import { TopicCard } from '@/pages/youtube/components/chapters/topics/topic-card'
import { TopicsReadingGuide } from '@/pages/youtube/components/chapters/topics/topics-reading-guide'
import { TopicsTable } from '@/pages/youtube/components/chapters/topics/topics-table'
import { buildTopicsOverview } from '@/pages/youtube/utils/topic-overview'
import { sortTopics } from '@/pages/youtube/utils/topic-table-order'

const OPEN_TOPICS = 2

export function TopicsContent({ data }: { data: YoutubeTopics }) {
  const [openTopicIds, setOpenTopicIds] = useState(() =>
    sortTopics(data.topics, 'Vídeos')
      .slice(0, OPEN_TOPICS)
      .map((topic) => topic.id),
  )
  const overview = buildTopicsOverview(data)
  const topicNames = new Map(data.topics.map((topic) => [topic.id, topic.name]))

  function setTopicOpen(topicId: string, isOpen: boolean) {
    setOpenTopicIds((current) => {
      const others = current.filter((openId) => openId !== topicId)
      return isOpen ? [...others, topicId] : others
    })
  }

  function showTopic(topicId: string) {
    setTopicOpen(topicId, true)
    scrollToSection(`tema-${topicId}`)
  }

  return (
    <>
      <div className="grid gap-1.5 rounded-3 bg-card p-4 shadow-1">
        <p className="text-[15px] font-bold">
          {formatCount(overview.topics, 'tema', 'temas')} em {formatCount(overview.videos, 'vídeo', 'vídeos')} de{' '}
          {formatCount(overview.channels, 'canal', 'canais')}. Dá para comparar {overview.judged} deles com o normal do canal ou
          com os inscritos.
        </p>
        <p className="text-[12.5px] text-ink-2">
          Os vídeos vieram da busca do YouTube, que já mostra os mais vistos. Compare um tema com outro; não leia como taxa de
          sucesso.
        </p>
      </div>
      <ChapterPart id="temas-quadro" title="Todos os temas" note="o nome abre os vídeos do tema">
        <TopicsTable topics={data.topics} onSelect={showTopic} />
      </ChapterPart>
      <ChapterPart id="temas-videos" title="Vídeos por tema" note="curtidas e comentários são por mil visualizações">
        {sortTopics(data.topics, 'Vídeos').map((topic) => (
          <TopicCard
            key={topic.id}
            topic={topic}
            videos={data.videos.filter((video) => video.topicId === topic.id)}
            topicNames={topicNames}
            isOpen={openTopicIds.includes(topic.id)}
            onToggle={(isOpen) => setTopicOpen(topic.id, isOpen)}
          />
        ))}
      </ChapterPart>
      <ChapterPart id="temas-como-ler" title="Como ler">
        <TopicsReadingGuide data={data} />
      </ChapterPart>
    </>
  )
}
