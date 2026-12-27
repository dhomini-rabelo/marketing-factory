import { describePaceHighlights } from '@/pages/channel/tiktok/components/chapters/creators/utils/describe-pace'
import type { CreatorReading } from '@/pages/channel/tiktok/utils/creator-readings'

export function CreatorsPaceHighlights({ creators }: { creators: CreatorReading[] }) {
  const highlights = describePaceHighlights(creators)

  if (highlights.length === 0) return null

  return (
    <ul className="grid gap-0.5 text-[13px]">
      {highlights.map((highlight) => (
        <li key={highlight}>{highlight}</li>
      ))}
    </ul>
  )
}
