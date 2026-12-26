import { SEO_START_ID } from '@/pages/seo/utils/seo-start'

type SeoStartNoticeProps = {
  text: string
}

export function SeoStartNotice({ text }: SeoStartNoticeProps) {
  return (
    <p className="rounded-3 bg-card px-4 py-3 text-[13.5px] text-ink-2 shadow-1">
      {text}{' '}
      <a href={`#${SEO_START_ID}`} className="font-semibold text-brand hover:underline">
        Ver o prompt da coleta no topo desta tela
      </a>
    </p>
  )
}
