import type { YoutubeThirdPartyVideo } from '@/api/models/youtube-research'
import { LanguageSponsorship } from '@/pages/youtube/components/chapters/creators/language-sponsorship'
import { groupPayersByLanguage } from '@/pages/youtube/utils/creator-summary'

export function Sponsorship({ videos }: { videos: YoutubeThirdPartyVideo[] }) {
  const languages = groupPayersByLanguage(videos)

  return (
    <div role="group" aria-label="Publicidade declarada" className="grid grid-cols-[minmax(0,1fr)] gap-2">
      <header className="flex flex-wrap items-baseline gap-x-2">
        <h4 className="text-[13px] font-bold">Publicidade declarada</h4>
        <p className="text-[12px] text-ink-3">por idioma e por quem paga · é o mínimo: o que saiu sem aviso ficou fora</p>
      </header>
      {languages.length === 0 ? (
        <p className="rounded-3 bg-card p-3 text-[13px] text-ink-3 shadow-1">Nenhum vídeo com publicidade declarada na amostra.</p>
      ) : (
        languages.map(({ language, payers }) => (
          <LanguageSponsorship key={language} language={language} payers={payers} />
        ))
      )}
    </div>
  )
}
