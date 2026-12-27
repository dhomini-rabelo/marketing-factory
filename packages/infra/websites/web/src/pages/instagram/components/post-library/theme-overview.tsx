import { ThemeBlock } from '@/pages/instagram/components/post-library/theme-block'
import { TopPosts } from '@/pages/instagram/components/post-library/top-posts'
import { SectionPart } from '@/pages/instagram/components/section-part'
import { usePostLibrary } from '@/pages/instagram/contexts/post-library-context'
import { listOpenTopics } from '@/pages/instagram/utils/theme-summary'
import { TOPIC_GROUPS } from '@/pages/instagram/utils/topic-labels'

export function ThemeOverview() {
  const { library } = usePostLibrary()
  const openTopics = listOpenTopics(library)

  return (
    <>
      <TopPosts />
      {TOPIC_GROUPS.map((group) => (
        <SectionPart key={group.name} title={group.name}>
          <ul className="grid grid-cols-[minmax(0,1fr)] gap-1.5">
            {library.topicOrder
              .filter((topic) => group.topics.includes(topic))
              .map((topic) => (
                <ThemeBlock key={topic} topic={topic} startsOpen={openTopics.includes(topic)} />
              ))}
          </ul>
        </SectionPart>
      ))}
    </>
  )
}
