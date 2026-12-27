import { CreatorsBrazilFound } from '@/pages/channel/tiktok/components/chapters/creators/creators-brazil-found'
import { CreatorsPaceGroup } from '@/pages/channel/tiktok/components/chapters/creators/creators-pace-group'
import { CreatorsPaceHighlights } from '@/pages/channel/tiktok/components/chapters/creators/creators-pace-highlights'
import { CreatorsPaceTypes } from '@/pages/channel/tiktok/components/chapters/creators/creators-pace-types'
import {
  describeCutNote,
  describeEmptyGroup,
  describePaceFinding,
  describeSearchOnly,
} from '@/pages/channel/tiktok/components/chapters/creators/utils/describe-pace'
import { listPacedCreators } from '@/pages/channel/tiktok/components/chapters/creators/utils/list-paced-creators'
import { ChapterPart } from '@/pages/channel/tiktok/components/shared/chapter-part'
import { FindingLine } from '@/pages/channel/tiktok/components/shared/finding-line'
import { ReadNote } from '@/pages/channel/tiktok/components/shared/read-note'
import { useTiktokRound } from '@/pages/channel/tiktok/contexts/tiktok-round-context'
import { readTiktokPages } from '@/pages/channel/tiktok/utils/brand-readings'
import {
  listBrazilSearchAccounts,
  listCreatorReadings,
} from '@/pages/channel/tiktok/utils/creator-readings'
import { VIDEO_ORIGINS, VideoOrigin } from '@/pages/channel/tiktok/utils/video-origin'

export function CreatorsPace() {
  const { round } = useTiktokRound()
  const study = readTiktokPages(round.data)

  if (!study) return null

  const found = listCreatorReadings(round.data, study)
  const creators = listPacedCreators(found)
  const cutNote = describeCutNote(found)
  const searchOnly = describeSearchOnly(listBrazilSearchAccounts(study), found)
  const readDays = creators.flatMap(({ measured }) => (measured ? [measured.reading.readDay] : []))

  return (
    <ChapterPart id="criadores-ritmo" title="Criadores com ritmo" note="para saber quem publica sempre, não só uma vez">
      <FindingLine>{describePaceFinding(found)}</FindingLine>
      <CreatorsPaceHighlights creators={found} />
      <CreatorsBrazilFound />
      {cutNote && <p className="text-[12px] text-ink-3">{cutNote}</p>}
      <ReadNote readDays={readDays}>perfis salvos do TikTok. A contagem para na véspera da leitura.</ReadNote>
      {creators.length > 0 &&
        VIDEO_ORIGINS.map((origin) => (
          <CreatorsPaceGroup
            key={origin}
            origin={origin}
            creators={creators.filter((creator) => creator.origin.origin === origin)}
            emptyText={describeEmptyGroup(origin, found)}
            note={origin === VideoOrigin.BRAZIL ? searchOnly : null}
          />
        ))}
      <CreatorsPaceTypes creators={found} />
    </ChapterPart>
  )
}
