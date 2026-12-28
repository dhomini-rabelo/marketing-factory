import { Link, useParams } from 'react-router'
import { Channel } from '@/api/models/channel-analysis'
import { buildResearchPageTabPath } from '@/layout/utils/research/research-page-tabs'
import { useInstagramCollectionId } from '@/pages/instagram/hooks/use-instagram-collection-id'

const BRANDS_QUESTION_ANCHOR = 'pergunta-3.1'

export function BackToResearchLink() {
  const { projectId = '' } = useParams()
  const { collectionId } = useInstagramCollectionId().state

  return (
    <Link
      to={{
        pathname: buildResearchPageTabPath({ projectId, channel: Channel.INSTAGRAM, slug: 'pesquisa-avancada' }),
        search: collectionId ? `?collection=${collectionId}` : '',
        hash: BRANDS_QUESTION_ANCHOR,
      }}
      className="justify-self-start text-[13px] font-bold text-brand"
    >
      Voltar à pesquisa
    </Link>
  )
}
