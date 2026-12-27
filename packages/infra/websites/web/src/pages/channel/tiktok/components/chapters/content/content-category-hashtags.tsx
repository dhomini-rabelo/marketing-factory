import { ChapterPart } from '@/pages/channel/tiktok/components/shared/chapter-part'
import { useTiktokRound } from '@/pages/channel/tiktok/contexts/tiktok-round-context'
import { readTiktokPages } from '@/pages/channel/tiktok/utils/brand-readings'
import {
  countCategoryHashtags,
  describeHashtagShare,
  describeMissingHashtags,
  describeSearchesLeftOut,
} from '@/pages/channel/tiktok/utils/category-hashtags'
import { listCategorySearches } from '@/pages/channel/tiktok/utils/category-searches'

export function ContentCategoryHashtags() {
  const { round } = useTiktokRound()
  const study = readTiktokPages(round.data)

  if (study === null) return null

  const searches = listCategorySearches(round.data, study)
  const leftOut = describeSearchesLeftOut(searches)

  return (
    <ChapterPart
      id="conteudo-hashtags"
      title="Hashtags mais usadas"
      note="nas legendas dos vídeos que aparecem nas buscas da categoria"
    >
      <div className="grid grid-cols-2 gap-3 max-xl:grid-cols-1">
        {countCategoryHashtags(searches).map((group) => {
          const missing = describeMissingHashtags(group)

          return (
            <section
              key={group.language}
              aria-label={`Buscas em ${group.language}`}
              className="grid content-start gap-2 rounded-3 bg-card p-3 shadow-1"
            >
              <h4 className="text-[14px] font-bold">Buscas em {group.language}</h4>
              {missing && <p className="text-[12.5px] italic text-attention">{missing}</p>}
              {group.top.length > 0 && (
                <ul className="grid gap-1 text-[13px]">
                  {group.top.map(({ tag, videoTotal }) => (
                    <li key={tag}>
                      <b className="font-mono">#{tag}</b>{' '}
                      <span className="text-ink-2">{describeHashtagShare(videoTotal, group.taggedTotal)}</span>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          )
        })}
      </div>
      {leftOut && <p className="text-[12px] font-semibold text-attention">{leftOut}</p>}
      <p className="text-[12px] text-ink-3">O idioma da busca não prova o país de quem publicou.</p>
    </ChapterPart>
  )
}
