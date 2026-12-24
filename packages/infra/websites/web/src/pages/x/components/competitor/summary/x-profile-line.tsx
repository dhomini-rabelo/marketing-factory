import type { XCompetitor } from '@/api/models/x'
import { XCollectionStatus } from '@/api/models/x-competitor'
import { XDetails } from '@/pages/x/components/common/x-details'
import { XExternalLink } from '@/pages/x/components/common/x-external-link'
import {
  X_HANDLE_SOURCE_LABELS,
  X_VERIFICATION_LABELS,
} from '@/pages/x/components/competitor/summary/x-profile-labels'
import { formatXDate } from '@/pages/x/utils/format-x-date'
import { formatXCount, X_NOT_SHOWN } from '@/pages/x/utils/format-x-number'

type XProfileLineProps = {
  competitor: XCompetitor
}

export function XProfileLine({ competitor }: XProfileLineProps) {
  const { profile, status } = competitor

  return (
    <div className="rounded-2 bg-card shadow-1">
      <p className="flex flex-wrap items-center gap-x-2 px-3.5 py-2.5 [overflow-wrap:anywhere]">
        <strong>{profile.displayName ?? competitor.name}</strong>
        {profile.handle && (
          <XExternalLink href={profile.url}>@{profile.handle}</XExternalLink>
        )}
        <span>
          {profile.bio ?? `Bio ${X_NOT_SHOWN}`}
          <span className="text-ink-2">{'\u00a0·'}</span>
        </span>
        <span className="text-ink-2">
          {X_VERIFICATION_LABELS[profile.verification]}
          {'\u00a0· '}
          {status === XCollectionStatus.COMPLETE ? 'Coleta completa' : 'Coleta parcial'}
        </span>
      </p>
      <XDetails summary="Detalhes do perfil">
        <p>
          Site:{' '}
          {profile.website ? (
            <XExternalLink href={profile.website}>{profile.website}</XExternalLink>
          ) : (
            X_NOT_SHOWN
          )}
        </p>
        <p>Desde: {profile.joinedAt ? formatXDate(profile.joinedAt) : X_NOT_SHOWN}</p>
        <p>Seguindo: {formatXCount(profile.following, profile.countsApproximate)}</p>
        <p>Total de posts: {formatXCount(profile.totalPosts, profile.countsApproximate)}</p>
        <p>
          De onde veio o @:{' '}
          {profile.handleSource ? X_HANDLE_SOURCE_LABELS[profile.handleSource] : X_NOT_SHOWN}
          {profile.handleEvidence && ` · ${profile.handleEvidence}`}
        </p>
      </XDetails>
    </div>
  )
}
