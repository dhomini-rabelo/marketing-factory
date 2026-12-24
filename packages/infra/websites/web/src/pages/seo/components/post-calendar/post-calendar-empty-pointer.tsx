import { useParams } from 'react-router'
import { NoSnapshotNotice } from '@/pages/seo/components/seo-tab/no-snapshot-notice'
import { buildSeoPageTabPath } from '@/pages/seo/utils/seo-page-tabs'

export function PostCalendarEmptyPointer() {
  const { projectId = '' } = useParams()

  return (
    <NoSnapshotNotice
      text="Ainda não há calendário."
      to={buildSeoPageTabPath(projectId, 'planejamento')}
      linkLabel="Gerar o calendário em Planejamento"
    />
  )
}
