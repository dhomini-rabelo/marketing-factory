import { XStageStatus } from '@/api/models/x'
import { XSearchStatus, XCollectionStatus } from '@/api/models/x-competitor'
import type { XCategoryDocument } from '@/api/models/x-round-document'
import { ChapterPart } from '@/layout/components/research/chapter-part'
import { XCategoryPains } from '@/pages/x/components/chapters/category/x-category-pains'
import { XCategoryPosts } from '@/pages/x/components/chapters/category/x-category-posts'
import { XCategoryRequests } from '@/pages/x/components/chapters/category/x-category-requests'
import { XCategoryTerms } from '@/pages/x/components/chapters/category/x-category-terms'
import { XChapter } from '@/pages/x/components/chapters/x-chapter'
import { XPartState } from '@/pages/x/components/common/x-part-state'
import { useXRound } from '@/pages/x/contexts/x-round-context'

const PARTS = {
  pains: { id: 'x-categoria-dores', label: 'Dores por assunto' },
  terms: { id: 'x-categoria-palavras', label: 'As palavras do público' },
  posts: { id: 'x-categoria-posts', label: 'Posts que mais renderam' },
  requests: { id: 'x-categoria-pedidos', label: 'Quem pede indicação' },
}

function getCategoryStage(category: XCategoryDocument): XStageStatus {
  const isInterrupted =
    category.status === XCollectionStatus.PARTIAL ||
    category.searches.some((search) => search.status === XSearchStatus.INTERRUPTED)

  return isInterrupted ? XStageStatus.INTERRUPTED : XStageStatus.DONE
}

export function XCategoryChapter() {
  const { round } = useXRound()
  const { category } = round

  return (
    <XChapter
      id="category"
      parts={
        category
          ? Object.values(PARTS)
          : undefined
      }
    >
      {!category && (
        <XPartState
          what="as dores por assunto, as palavras do público, os posts que mais renderam e quem pede indicação"
          stage={XStageStatus.NOT_STARTED}
          hasData={false}
        >
          {null}
        </XPartState>
      )}
      {category && (
        <>
          <ChapterPart id={PARTS.pains.id} title={PARTS.pains.label}>
            <XCategoryPains category={category} stage={getCategoryStage(category)} />
          </ChapterPart>
          <ChapterPart id={PARTS.terms.id} title={PARTS.terms.label}>
            <XCategoryTerms
              category={category}
              stage={category.terms ? getCategoryStage(category) : XStageStatus.NOT_STARTED}
            />
          </ChapterPart>
          <ChapterPart
            id={PARTS.posts.id}
            title={PARTS.posts.label}
            note="Posts sobre o problema, sem citar marca. Mais interações primeiro."
          >
            <XCategoryPosts
              posts={category.posts ?? []}
              stage={category.posts ? getCategoryStage(category) : XStageStatus.NOT_STARTED}
            />
          </ChapterPart>
          <ChapterPart
            id={PARTS.requests.id}
            title={PARTS.requests.label}
            note="Pedidos dos 30 dias antes da leitura."
          >
            <XCategoryRequests category={category} stage={getCategoryStage(category)} />
          </ChapterPart>
        </>
      )}
    </XChapter>
  )
}
