import { HOT_NEWS_STEPS } from '@/pages/seo/utils/hot-news-steps'

export function HotNewsEmpty() {
  return (
    <div className="grid gap-2 rounded-2 border border-dashed border-line bg-bg p-3.5">
      <p className="text-[13px] font-semibold">Nenhuma pesquisa de notícias gravada ainda</p>
      <ol className="grid gap-1.5">
        {HOT_NEWS_STEPS.map((step, position) => (
          <li key={step} className="flex items-start gap-2 text-[12.5px] text-ink-2">
            <span className="grid size-5 flex-none place-items-center rounded-full bg-brand-deep text-[11px] font-bold text-white">
              {position + 1}
            </span>
            {step}
          </li>
        ))}
      </ol>
    </div>
  )
}
