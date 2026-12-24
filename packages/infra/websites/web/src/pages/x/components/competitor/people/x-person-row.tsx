import type { XRepresentative } from '@/api/models/x-competitor'
import { XDetails } from '@/pages/x/components/common/x-details'
import { XExternalLink } from '@/pages/x/components/common/x-external-link'
import { XQuote } from '@/pages/x/components/common/x-quote'
import { XPersonPost } from '@/pages/x/components/competitor/people/x-person-post'
import { formatXCount } from '@/pages/x/utils/format-x-number'
import {
  rankXPersonPosts,
  X_EVIDENCE_TYPE_LABELS,
  X_VISIBLE_PERSON_POSTS,
} from '@/pages/x/utils/x-people'

type XPersonRowProps = {
  person: XRepresentative
}

export function XPersonRow({ person }: XPersonRowProps) {
  const posts = rankXPersonPosts(person.posts).slice(0, X_VISIBLE_PERSON_POSTS)
  const best = posts[0]

  return (
    <li className="rounded-2 bg-card shadow-1 [overflow-wrap:anywhere]">
      <div className="grid gap-1.5 px-3.5 py-3">
        <p>
          <strong>{person.name}</strong>{' '}
          <XExternalLink href={person.url}>@{person.handle}</XExternalLink>
        </p>
        <p className="text-[13px] text-ink-2">
          {person.role ?? 'cargo não mostrado'} · seguidores:{' '}
          {formatXCount(person.followers, person.followersApproximate)}
        </p>
        <p>
          <strong>Assunto:</strong> {person.mainTopic ?? 'não mostrado'}
        </p>
        {best && (
          <p className="line-clamp-2">
            <strong>Melhor post:</strong> {best.text}
          </p>
        )}
        {!best && <p>Nenhum post sobre a empresa ou o mercado nos 12 meses</p>}
      </div>
      <XDetails summary={best ? 'Prova do vínculo e posts' : 'Prova do vínculo'}>
        <p>
          <strong>{X_EVIDENCE_TYPE_LABELS[person.evidenceType]}</strong>
        </p>
        <XQuote text={person.evidence} language={null} />
        {person.evidenceUrl && (
          <p>
            <XExternalLink href={person.evidenceUrl}>Abrir a prova no X</XExternalLink>
          </p>
        )}
        {posts.length > 0 && (
          <ul aria-label={`Posts de ${person.name}`} className="grid gap-2">
            {posts.map((post) => (
              <XPersonPost key={post.url} post={post} />
            ))}
          </ul>
        )}
      </XDetails>
    </li>
  )
}
