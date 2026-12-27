import {
  InstagramTimesNormalReason,
  InstagramTypicalViewsReason,
  InstagramViewsPerFollowerReason,
} from '@/api/models/instagram'

export const TIMES_NORMAL_REASON_LABELS: Record<InstagramTimesNormalReason, string> = {
  [InstagramTimesNormalReason.VIDEO_TAB_NOT_READ]: 'a aba de vídeos da conta não foi lida',
  [InstagramTimesNormalReason.NOT_IN_VIDEO_TAB]: 'o post não aparece na aba de vídeos lida',
  [InstagramTimesNormalReason.VIDEO_TAB_VIEWS_NOT_MEASURED]:
    'a aba de vídeos não mostrou as visualizações deste post',
  [InstagramTimesNormalReason.FEWER_THAN_FIVE_OTHER_VIDEOS]:
    'menos de 5 outros vídeos da conta para comparar',
  [InstagramTimesNormalReason.NORMAL_IS_ZERO]: 'o normal da conta deu zero',
  [InstagramTimesNormalReason.VIEWS_DIVERGE]: 'os dois números não batem',
}

export const VIEWS_PER_FOLLOWER_REASON_LABELS: Record<InstagramViewsPerFollowerReason, string> = {
  [InstagramViewsPerFollowerReason.PUBLIC_PAGE_VIEWS_NOT_MEASURED]: 'visualizações não medidas',
  [InstagramViewsPerFollowerReason.FOLLOWERS_NOT_MEASURED]: 'seguidores não medidos',
  [InstagramViewsPerFollowerReason.FOLLOWERS_IS_ZERO]: 'a conta não tem seguidores',
}

export const TYPICAL_VIEWS_REASON_LABELS: Record<InstagramTypicalViewsReason, string> = {
  [InstagramTypicalViewsReason.FEWER_THAN_FIVE_POSTS]: 'menos de 5 posts no tema',
  [InstagramTypicalViewsReason.FEWER_THAN_FIVE_MEASURED_POSTS]:
    'menos de 5 posts do tema com visualizações medidas',
}

const KNOWN_REASONS: Partial<Record<string, string>> = TIMES_NORMAL_REASON_LABELS

export function describeVideoTabReason(reason: string): string {
  return KNOWN_REASONS[reason] ?? reason
}
