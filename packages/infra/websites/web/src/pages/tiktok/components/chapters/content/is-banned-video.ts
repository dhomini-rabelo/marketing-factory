import { TiktokVideoGroup, type TiktokDescribedVideo } from '@/api/models/tiktok-round-data'

export function isBannedVideo(video: TiktokDescribedVideo): boolean {
  return video.group === TiktokVideoGroup.BANNED || video.banned !== null
}
