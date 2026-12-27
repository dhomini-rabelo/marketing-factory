import type { InstagramAnswerSources, InstagramVideosVisual } from '@/api/models/instagram'
import { AnswerPostList } from '@/pages/instagram/components/questions/answer-post-list'

type VideosVisualProps = {
  visual: InstagramVideosVisual
  sources: InstagramAnswerSources
}

export function VideosVisual({ visual, sources }: VideosVisualProps) {
  const posts = visual.postCodes.map(
    (code) =>
      sources.posts.find((post) => post.code === code) ?? { code, link: null, account: null },
  )

  return <AnswerPostList posts={posts} />
}
