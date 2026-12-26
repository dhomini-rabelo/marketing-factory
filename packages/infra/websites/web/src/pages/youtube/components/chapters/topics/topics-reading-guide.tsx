import type { YoutubeTopics } from '@/api/models/youtube-research-topics'
import { formatNumber } from '@/pages/search-performance/utils/format-snapshot-values'
import { buildTopicGaps } from '@/pages/youtube/utils/topic-overview'

export function TopicsReadingGuide({ data }: { data: YoutubeTopics }) {
  const gaps = buildTopicGaps(data)
  const lines = [
    `Sem data: ${formatNumber(gaps.withoutDate)}. Com data aproximada: ${formatNumber(gaps.approximateDates)}.`,
    `Cedo para dizer: ${formatNumber(gaps.tooEarly)}. Sem comparação por falta de data: ${formatNumber(gaps.judgementWithoutDate)}. Sem o normal do canal nem inscritos: ${formatNumber(gaps.withoutBaseline)}.`,
    `Sem o normal do canal: ${formatNumber(gaps.withoutChannelMedian)}. Sem inscritos: ${formatNumber(gaps.withoutSubscribers)}. Sem curtidas: ${formatNumber(gaps.withoutLikes)}.`,
    `Só o resultado da busca foi lido em ${formatNumber(gaps.searchResultOnly)} de ${formatNumber(gaps.videos)}.`,
    `Fora das contagens: ${formatNumber(gaps.officialVideos)} de canais oficiais e ${formatNumber(gaps.offTopicVideos)} fora do assunto.`,
  ]

  return (
    <div className="grid gap-2 rounded-3 bg-card p-4 text-[12.5px] text-ink-2 shadow-1">
      <p>
        Um vídeo <b className="text-ink">rendeu</b> quando tem 1.000 visualizações ou mais e passou de 3 vezes a mediana do
        canal ou de 0,5 visualização por inscrito. <b className="text-ink">Não rendeu</b> quando tudo o que há para comparar é
        baixo: até 1 vez a mediana e menos de 0,2 por inscrito. O resto fica no meio. Com menos de 60 dias no ar, é cedo para
        dizer.
      </p>
      <p>
        <b className="text-ink">Data aproximada</b> vem da busca, que só diz há quantos meses ou anos o vídeo saiu. Com um ano
        ou mais, ela não serve para a conta por dia.
      </p>
      <ul className="grid gap-0.5">
        {lines.map((line) => (
          <li key={line}>{line}</li>
        ))}
      </ul>
    </div>
  )
}
