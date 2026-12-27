import { CreatorsPaceTypesGroup } from '@/pages/channel/tiktok/components/chapters/creators/creators-pace-types-group'
import { ExampleLine } from '@/pages/channel/tiktok/components/shared/example-line'
import type { CreatorReading } from '@/pages/channel/tiktok/utils/creator-readings'
import { VIDEO_ORIGINS } from '@/pages/channel/tiktok/utils/video-origin'

export function CreatorsPaceTypes({ creators }: { creators: CreatorReading[] }) {
  const evidences = creators.flatMap(({ note }) => (note?.type ? [note.evidence] : []))

  if (creators.length === 0) return null

  return (
    <section aria-label="Tipos de criador que falam da categoria" className="grid content-start gap-2 rounded-3 bg-card px-4 py-3 shadow-1">
      <h4 className="text-[13px] font-bold">Tipos de criador que falam da categoria</h4>
      <ExampleLine evidences={evidences}>tipos inventados, para mostrar o formato da tela.</ExampleLine>
      {evidences.length === 0 ? (
        <p className="text-[12.5px] text-ink-3">não coletado: nenhum tipo de criador anotado</p>
      ) : (
        VIDEO_ORIGINS.map((origin) => (
          <CreatorsPaceTypesGroup
            key={origin}
            origin={origin}
            creators={creators.filter((creator) => creator.origin.origin === origin)}
          />
        ))
      )}
    </section>
  )
}
