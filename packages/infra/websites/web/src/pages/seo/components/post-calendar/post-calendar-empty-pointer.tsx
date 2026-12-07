import { NoSnapshotNotice } from '@/pages/seo/components/seo-tab/no-snapshot-notice'

export function PostCalendarEmptyPointer() {
  return (
    <NoSnapshotNotice
      text="Ainda não há calendário."
      href="#planejamento-de-posts"
      linkLabel="Gerar o calendário em Planejamento de posts"
    />
  )
}
