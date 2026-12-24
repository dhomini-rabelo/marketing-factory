import type { PostChannel } from '@/pages/seo/utils/post-calendar-types'

type SeoChannelStyle = {
  label: string
  className: string
}

export const SEO_CHANNEL_STYLES: Record<PostChannel, SeoChannelStyle> = {
  blog: { label: 'Blog', className: 'bg-brand-soft text-brand-deep' },
  site: { label: 'Site', className: 'bg-support-soft text-support' },
}
