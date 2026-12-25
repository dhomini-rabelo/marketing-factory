import { NotMeasured } from '@/pages/seo/components/overview/not-measured'
import { readImageKinds } from '@/pages/seo/utils/seo-image-kinds'
import { findLimitReason } from '@/pages/seo/utils/seo-limits'

const NOT_COLLECTED_REASON = 'esta rodada não trouxe o tipo de imagem: ela foi coletada antes desse campo ou o agente não viu as imagens'

type ImageKindsSummaryProps = {
  profile: unknown
  limits: string
}

export function ImageKindsSummary({ profile, limits }: ImageKindsSummaryProps) {
  const imageKinds = readImageKinds(profile)

  return (
    <div data-bloco="tipo-de-imagem" className="flex flex-wrap items-baseline gap-x-3 gap-y-1 px-4 py-2 text-[13px]">
      <h4 className="text-[11.5px] font-bold text-ink-3">Tipo de imagem</h4>
      {imageKinds ? (
        <>
          <ul className="flex flex-wrap gap-1.5">
            {imageKinds.labels.map((label) => (
              <li key={label} className="rounded-full bg-line px-2 py-0.5 text-xs font-semibold">{label}</li>
            ))}
          </ul>
          {imageKinds.note && <span className="text-xs text-ink-3">{imageKinds.note}</span>}
        </>
      ) : (
        <NotMeasured label="não coletado" reason={findLimitReason(limits, 'imageKinds') ?? NOT_COLLECTED_REASON} />
      )}
    </div>
  )
}
