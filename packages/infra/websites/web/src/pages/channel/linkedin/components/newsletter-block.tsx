import type { NewsletterData } from '@/api/models/linkedin-competitor'
import { NewsletterItemCard } from '@/pages/channel/linkedin/components/newsletter-item-card'
import { StateMessage } from '@/pages/channel/linkedin/components/state-message'
import { OverviewSection } from '@/pages/seo/components/overview/overview-section'

type NewsletterBlockProps = {
  newsletter: NewsletterData | undefined
}

function withNote(text: string, note: string | null): string {
  return note ? `${text} (${note})` : text
}

export function NewsletterBlock({ newsletter }: NewsletterBlockProps) {
  return (
    <OverviewSection
      position={10}
      title="Newsletter"
      note="se a página de empresa tem newsletter no LinkedIn; até 3 newsletters e 5 edições de cada, só leitura"
    >
      {!newsletter && (
        <StateMessage state="nao-coletado" tone="neutral">
          newsletter não coletada nesta coleta
        </StateMessage>
      )}
      {newsletter?.status === 'not_seen' && (
        <StateMessage state="nao-apareceu" tone="attention">
          {withNote('não apareceu: a seção de newsletters não pôde ser lida, então não se sabe se existe', newsletter.note)}
        </StateMessage>
      )}
      {newsletter?.status === 'none' && (
        <StateMessage state="nao-tem" tone="neutral">
          {`${withNote('não tem newsletter: a página foi lida e nenhuma apareceu', newsletter.note)}. Pode ser que a página não tenha o recurso liberado.`}
        </StateMessage>
      )}
      {newsletter?.status === 'has' && (
        <div className="grid gap-3 px-5 pb-5 pt-1">
          {newsletter.items.map((item) => (
            <NewsletterItemCard key={item.name} item={item} />
          ))}
          {newsletter.note && <p className="text-[12px] text-ink-3">{newsletter.note}</p>}
        </div>
      )}
    </OverviewSection>
  )
}
