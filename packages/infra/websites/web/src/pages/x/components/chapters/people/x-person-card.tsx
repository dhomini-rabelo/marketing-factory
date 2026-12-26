import type { XRepresentative } from '@/api/models/x-competitor'
import { XExternalLink } from '@/pages/x/components/common/x-external-link'
import { XMetricList } from '@/pages/x/components/common/x-metric-list'
import { XQuote } from '@/pages/x/components/common/x-quote'
import { formatXDate } from '@/pages/x/utils/format-x-date'
import { formatXCount } from '@/pages/x/utils/format-x-number'
import {
  countXPostThemes,
  findXBestPersonPost,
  listXWorkPosts,
  X_EVIDENCE_TYPE_LABELS,
  X_FOUND_VIA_LABELS,
  X_PERSON_THEMES,
  X_ROLE_LABELS,
  X_UNCHECKED_ROLE,
} from '@/pages/x/utils/x-people'

type XPersonCardProps = {
  person: XRepresentative
}

export function XPersonCard({ person }: XPersonCardProps) {
  const { reading } = person
  const best = findXBestPersonPost(person)
  const themes = countXPostThemes(listXWorkPosts(person)).slice(0, X_PERSON_THEMES)
  const personalPosts = person.posts.filter((post) => !listXWorkPosts(person).includes(post))

  return (
    <li
      aria-label={person.name}
      className="grid content-start gap-2 rounded-2 border border-line bg-card p-3.5 [overflow-wrap:anywhere]"
    >
      <p>
        <strong>{person.name}</strong>{' '}
        <XExternalLink href={person.url}>@{person.handle}</XExternalLink>
      </p>
      <p className="text-xs text-ink-2">
        {person.role ?? 'cargo não mostrado'} ·{' '}
        {person.roleType ? X_ROLE_LABELS[person.roleType] : X_UNCHECKED_ROLE} · seguidores:{' '}
        {formatXCount(person.followers, person.followersApproximate)} · achamos{' '}
        {X_FOUND_VIA_LABELS[person.foundVia]}
      </p>
      <p>
        <strong>Prova do vínculo: {X_EVIDENCE_TYPE_LABELS[person.evidenceType]}</strong>
      </p>
      <XQuote text={person.evidence} language={null} />
      {person.evidenceUrl && (
        <p className="text-xs">
          <XExternalLink href={person.evidenceUrl}>Abrir a prova no X</XExternalLink>
        </p>
      )}
      <p>Assunto principal: {person.mainTopic ?? 'não mostrado'}</p>
      <p>
        Período lido:{' '}
        {reading
          ? `${formatXDate(reading.start)} a ${formatXDate(reading.end)} · ${reading.originalsRead} posts originais`
          : 'não registrado'}
        {reading?.reachedLimit && ' · a leitura chegou ao teto'}
        {reading && !reading.isContinuous && ' · leitura com buracos'}
      </p>
      <p>
        Temas:{' '}
        {themes.map(([theme, count]) => `${theme} (${count})`).join(', ') ||
          'nenhum classificado'}
      </p>
      {best && (
        <div className="grid gap-1">
          <p className="font-bold">Melhor post · {formatXDate(best.publishedAt)}</p>
          <p className="whitespace-pre-wrap">{best.text}</p>
          <XMetricList metrics={best.metrics} isApproximate={best.metricsApproximate} />
          <p className="text-xs">
            <XExternalLink href={best.url}>Abrir o melhor post</XExternalLink>
          </p>
        </div>
      )}
      {!best && <p>Nenhum post sobre a empresa ou o mercado nos 12 meses</p>}
      {personalPosts.length > 0 && (
        <ul aria-label={`Posts pessoais de ${person.name}`} className="grid gap-1.5">
          {personalPosts.map((post) => (
            <li key={post.url} className="border-t border-line pt-1.5">
              <p>Post pessoal, sem texto guardado</p>
              <p className="text-xs text-ink-2">{formatXDate(post.publishedAt)}</p>
              <XMetricList metrics={post.metrics} isApproximate={post.metricsApproximate} />
              <p className="text-xs">
                <XExternalLink href={post.url}>Abrir no X</XExternalLink>
              </p>
            </li>
          ))}
        </ul>
      )}
    </li>
  )
}
