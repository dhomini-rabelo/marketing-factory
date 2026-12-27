import { InstagramLanguage } from '@/api/models/instagram'
import { useCollectionCreators } from '@/pages/instagram/hooks/use-collection-creators'
import { describeOtherLanguageCreators } from '@/pages/instagram/utils/creator-labels'
import { buildPostUrl } from '@/pages/instagram/utils/creators'
import { LANGUAGE_LABELS } from '@/pages/instagram/utils/post-labels'

export function OtherLanguageCreators() {
  const { state } = useCollectionCreators()
  const creators = (state.data?.creators ?? []).filter(
    ({ language }) => language === InstagramLanguage.OTHER,
  )

  if (creators.length === 0) return null

  return (
    <details className="min-w-0 text-[12.5px]">
      <summary className="cursor-pointer font-semibold text-brand">
        {describeOtherLanguageCreators(creators.length)}
      </summary>
      <ul className="grid gap-0.5 pt-1.5">
        {creators.map((creator) => (
          <li key={creator.handle} className="break-words">
            <a
              href={creator.profileUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-brand"
            >
              @{creator.handle}
            </a>
            {` · ${LANGUAGE_LABELS[creator.language]}`}
            {creator.videos.length === 0 && ' · nenhum vídeo no acervo'}
            {creator.videos.map((video) => (
              <a
                key={video.code}
                href={buildPostUrl(video.code)}
                target="_blank"
                rel="noopener noreferrer"
                className="ml-1.5 text-brand"
              >
                vídeo {video.code} ↗
              </a>
            ))}
          </li>
        ))}
      </ul>
    </details>
  )
}
