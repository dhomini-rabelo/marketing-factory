import { Channel } from '@/api/models/channel-analysis'
import { CHANNEL_KEYS } from '@/layout/utils/competitor-analysis/keys'

export const TIKTOK_CHANNEL_NAME = CHANNEL_KEYS.find((item) => item.key === Channel.TIKTOK)?.label ?? Channel.TIKTOK
