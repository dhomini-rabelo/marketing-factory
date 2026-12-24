import type { XRepresentative } from '@/api/models/x-competitor'
import { cn } from '@/layout/utils/styles'
import { XDetails } from '@/pages/x/components/common/x-details'
import { XExternalLink } from '@/pages/x/components/common/x-external-link'
import { XQuote } from '@/pages/x/components/common/x-quote'
import { X_PEOPLE_COLUMNS_CLASS_NAME } from '@/pages/x/components/competitor/people/x-people-class-names'
import { XPersonPost } from '@/pages/x/components/competitor/people/x-person-post'
import {
  X_TABLE_CELL_LABEL_CLASS_NAME,
  X_TABLE_ROW_CLASS_NAME,
} from '@/pages/x/components/competitor/x-table-class-names'
import { formatXCount } from '@/pages/x/utils/format-x-number'
import {
  rankXPersonPosts,
  X_EVIDENCE_TYPE_LABELS,
  X_VISIBLE_PERSON_POSTS,
} from '@/pages/x/utils/x-people'
import { getXInteractions } from '@/pages/x/utils/x-mentions'

type XPersonRowProps = {
  person: XRepresentative
}

export function XPersonRow({ person }: XPersonRowProps) {
  const posts = rankXPersonPosts(person.posts).slice(0, X_VISIBLE_PERSON_POSTS)
  const best = posts[0]

  return (
    <li className={X_TABLE_ROW_CLASS_NAME}>
      <div className={cn('grid px-3.5 py-3', X_PEOPLE_COLUMNS_CLASS_NAME)}>
        <div>
          <p>
            <strong>{person.name}</strong>{' '}
            <XExternalLink href={person.url}>@{person.handle}</XExternalLink>
          </p>
          <p className="text-xs text-ink-2">
            {person.role ?? 'cargo não mostrado'} · seguidores:{' '}
            {formatXCount(person.followers, person.followersApproximate)}
          </p>
        </div>
        <p>
          <span className={X_TABLE_CELL_LABEL_CLASS_NAME}>Assunto: </span>
          {person.mainTopic ?? 'não mostrado'}
        </p>
        {best && (
          <p className="line-clamp-2">
            <span className={X_TABLE_CELL_LABEL_CLASS_NAME}>Melhor post: </span>
            {best.text}
          </p>
        )}
        {!best && <p>Nenhum post sobre a empresa ou o mercado nos 12 meses</p>}
        <p>
          <span className={X_TABLE_CELL_LABEL_CLASS_NAME}>Interações: </span>
          {formatXCount(best ? getXInteractions(best) : null, best?.metricsApproximate)}
        </p>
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
