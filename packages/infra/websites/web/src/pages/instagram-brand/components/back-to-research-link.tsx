import { Link, useParams } from 'react-router'
import { useInstagramCollectionId } from '@/pages/instagram/hooks/use-instagram-collection-id'
import { buildInstagramPageTabPath } from '@/pages/instagram/utils/instagram-page-tabs'

const BRANDS_QUESTION_ANCHOR = 'pergunta-3.1'

export function BackToResearchLink() {
  const { projectId = '' } = useParams()
  const { collectionId } = useInstagramCollectionId().state

  return (
    <Link
      to={{
        pathname: buildInstagramPageTabPath(projectId, ''),
        search: collectionId ? `?collection=${collectionId}` : '',
        hash: BRANDS_QUESTION_ANCHOR,
      }}
      className="justify-self-start text-[13px] font-bold text-brand"
    >
      Voltar à pesquisa
    </Link>
  )
}
