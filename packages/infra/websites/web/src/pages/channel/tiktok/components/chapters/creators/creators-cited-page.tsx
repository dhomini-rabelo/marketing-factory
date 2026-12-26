import { isWebUrl } from '@/pages/channel/tiktok/utils/round-values'

export function CreatorsCitedPage({ page }: { page: string }) {
  if (!isWebUrl(page)) return <p className="text-[12px] text-ink-2">{page}</p>

  return (
    <a
      href={page}
      target="_blank"
      rel="noopener noreferrer"
      className="justify-self-start text-[12px] font-semibold text-brand"
    >
      página que cita
    </a>
  )
}
