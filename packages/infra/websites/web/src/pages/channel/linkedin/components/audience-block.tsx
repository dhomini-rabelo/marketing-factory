import type { PeopleData } from '@/api/models/linkedin-competitor'
import { ChipList } from '@/pages/channel/linkedin/components/chip-list'
import { StateMessage } from '@/pages/channel/linkedin/components/state-message'
import { formatMetric } from '@/pages/channel/linkedin/utils/calculos'
import { OverviewSection } from '@/pages/seo/components/overview/overview-section'

type AudienceBlockProps = {
  followers: number | null
  people: PeopleData
}

export function AudienceBlock({ followers, people }: AudienceBlockProps) {
  const { audience, sample } = people
  const basisText = sample.reactionsListRead ? 'quem comenta e reage' : 'só quem comenta (lista de reações não abriu)'

  return (
    <OverviewSection position={6} title="Quem acompanha a marca" note={`amostra: ${sample.postsRead} posts, ${sample.commentsRead} comentários`}>
      <div className="grid grid-cols-[1fr_2fr] gap-3 px-5 pb-5 pt-1">
        <div className="grid content-start gap-3">
          <div className="rounded-2 border border-line p-3.5">
            <span className="text-[11.5px] font-bold text-ink-3">Seguidores</span>
            <b className="mt-0.5 block font-brand text-[24px] font-extrabold leading-tight tracking-[-0.02em]">{formatMetric(followers)}</b>
            <span className="text-[12px] text-ink-3">da página de empresa</span>
          </div>
          <div data-estado="nao-aparece" className="rounded-2 border border-dashed border-line bg-page p-3.5">
            <span className="text-[11.5px] font-bold text-ink-3">Perfil real dos seguidores</span>
            <b className="mt-0.5 block text-[15px] font-semibold italic text-ink-3">não aparece</b>
            <span className="text-[12px] text-ink-3">cargo, setor e tamanho de empresa dos seguidores são dados de quem administra a página</span>
          </div>
        </div>
        <div className="grid content-start gap-3 rounded-2 border border-line p-3.5">
          <div className="flex items-center gap-2">
            <span
              data-rotulo="inferencia"
              className="rounded-full border border-dashed border-[#d9b36a] bg-[#fffaf1] px-2.5 py-[3px] text-xs font-bold text-attention"
            >
              inferido de quem comenta e reage
            </span>
            <span className="text-[12px] text-ink-3">base: {basisText}</span>
          </div>
          {audience ? (
            <>
              <ChipList title="Cargos que aparecem" items={audience.roles} />
              <ChipList title="Setores que aparecem" items={audience.sectors} />
              <p className="text-[12px] text-ink-3">{audience.note}</p>
            </>
          ) : (
            <StateMessage state="nao-aparece" tone="neutral">
              não aparece: a amostra de quem comenta e reage não pôde ser lida
            </StateMessage>
          )}
        </div>
      </div>
    </OverviewSection>
  )
}
