import type { XRepresentative } from '@/api/models/x-competitor'
import { XExternalLink } from '@/pages/x/components/common/x-external-link'
import { XQuote } from '@/pages/x/components/common/x-quote'
import { XPersonPost } from '@/pages/x/components/competitor/people/x-person-post'
import { X_EVIDENCE_TYPE_LABELS } from '@/pages/x/utils/x-people'

type XPersonProofProps = {
  person: XRepresentative
  posts: XRepresentative['posts']
}

export function XPersonProof({ person, posts }: XPersonProofProps) {
  return (
    <div className="grid gap-2.5 px-3.5 pb-3">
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
    </div>
  )
}
