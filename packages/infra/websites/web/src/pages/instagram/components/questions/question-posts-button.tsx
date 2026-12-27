import type { InstagramAnswer } from '@/api/models/instagram'
import { usePostSelection } from '@/pages/instagram/contexts/post-selection-context'
import { useCollectionLibrary } from '@/pages/instagram/hooks/use-collection-library'
import { listAnswerPostCodes, usesOnlyExternalPages } from '@/pages/instagram/utils/answer-sources'
import { INITIAL_SELECTION } from '@/pages/instagram/utils/post-filters'
import { LIBRARY_SECTION } from '@/pages/instagram/utils/research-sections'
import { scrollToSection } from '@/pages/instagram/utils/scroll-to-section'

type QuestionPostsButtonProps = {
  answer: InstagramAnswer
}

export function QuestionPostsButton({ answer }: QuestionPostsButtonProps) {
  const { data } = useCollectionLibrary().state
  const { setSelection } = usePostSelection()
  const citedCodes = listAnswerPostCodes(answer)
  const postCodes = (data?.posts ?? [])
    .map(({ code }) => code)
    .filter((code) => citedCodes.includes(code))

  if (usesOnlyExternalPages(answer)) {
    return (
      <p className="text-[12.5px] text-ink-3">esta resposta usa só páginas de fora do Instagram</p>
    )
  }

  if (postCodes.length === 0) return null

  function handleClick() {
    setSelection({ ...INITIAL_SELECTION, postCodes })
    scrollToSection(LIBRARY_SECTION.id)
  }

  return (
    <button
      type="button"
      className="justify-self-start text-[12.5px] font-bold text-brand"
      onClick={handleClick}
    >
      {postCodes.length === 1
        ? 'ver o post desta resposta'
        : `ver os ${postCodes.length} posts desta resposta`}
    </button>
  )
}
