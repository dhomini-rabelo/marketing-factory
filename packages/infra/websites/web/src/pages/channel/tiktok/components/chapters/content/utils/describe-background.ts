import type { TiktokRoundDetails } from '@/api/models/tiktok'
import { isBannedVideo } from '@/pages/channel/tiktok/components/chapters/content/is-banned-video'
import { describeWebAbsence, NOT_FOUND_IN_OPENED_PAGES } from '@/pages/channel/tiktok/utils/describe-web-absence'
import { formatCount } from '@/pages/channel/tiktok/utils/number-format'

export function describeBackground(round: Pick<TiktokRoundDetails, 'data'>): string {
  const { describedVideos, studies } = round.data.content

  if (describedVideos.length === 0 && studies.length === 0) return describeWebAbsence(round)

  const wasRead = describeWebAbsence(round) === NOT_FOUND_IN_OPENED_PAGES
  const bannedTotal = describedVideos.filter(isBannedVideo).length
  const described = formatCount(describedVideos.length - bannedTotal, 'vídeo descrito', 'vídeos descritos')
  const videos =
    describedVideos.length === 0
      ? [wasRead ? 'nenhum vídeo descrito achado' : 'vídeos não coletados']
      : [described, formatCount(bannedTotal, 'vetado', 'vetados')]

  if (studies.length === 0) {
    const noStudies = wasRead ? 'nenhum estudo achado' : 'estudos não coletados'

    return `${videos.join(', ')} e ${noStudies}`
  }

  return `${videos.join(', ')} e ${formatCount(studies.length, 'estudo', 'estudos')}, sem formato vencedor`
}
