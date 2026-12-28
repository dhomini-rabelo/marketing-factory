import { CreatorsProfiles } from '@/pages/tiktok/components/chapters/creators/creators-profiles'
import { CreatorsTypes } from '@/pages/tiktok/components/chapters/creators/creators-types'
import { ChapterPart } from '@/pages/tiktok/components/shared/chapter-part'

export function CreatorsToolParts() {
  return (
    <>
      <ChapterPart id="criadores-perfis" title="Perfis com um vídeo assistido" note="Abra a linha para ver o motivo.">
        <CreatorsProfiles />
      </ChapterPart>
      <ChapterPart id="criadores-tipos" title="Tipos de criador que falam da categoria">
        <CreatorsTypes />
      </ChapterPart>
    </>
  )
}
