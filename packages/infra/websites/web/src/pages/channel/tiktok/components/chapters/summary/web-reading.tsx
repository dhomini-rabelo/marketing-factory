import type { TiktokWebResearch } from '@/api/models/tiktok-round-data'
import { describeAbsence } from '@/pages/channel/tiktok/components/chapters/summary/describe-absence'
import { SourceMark } from '@/pages/channel/tiktok/components/shared/source-mark'
import { NO_PAGE_OPENED } from '@/pages/channel/tiktok/utils/describe-web-absence'

export function WebReading({ web }: { web: TiktokWebResearch }) {
  const openedCount = web.pages.filter((page) => page.opened).length
  const unopenedCount = web.pages.length - openedCount
  const searchCount = web.searches.length

  return (
    <section
      aria-label="O que foi lido na web"
      className="grid grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)] gap-6 rounded-3 bg-card p-4 shadow-1"
    >
      <div className="grid content-start gap-2">
        <p className="text-[13px] text-ink-2">
          <b className="mr-1.5 font-brand text-[28px] font-extrabold text-ink">{openedCount}</b>{' '}
          {openedCount === 1 ? 'página lida' : 'páginas lidas'}
          {unopenedCount > 0 && `, ${unopenedCount} ${unopenedCount === 1 ? 'não abriu' : 'não abriram'}`} e{' '}
          <b className="text-ink">{searchCount}</b> {searchCount === 1 ? 'busca' : 'buscas'} na web
        </p>
        <p>
          <SourceMark kind="web" />
        </p>
      </div>
      <div className="grid content-start gap-1.5 border-l border-line pl-6">
        <h4 className="text-[13px] font-bold">Não coletado na web</h4>
        {openedCount === 0 && <p className="text-[12.5px] font-semibold text-attention">{NO_PAGE_OPENED}</p>}
        {openedCount > 0 && web.notSearched.length === 0 && (
          <p className="text-[12.5px] text-ink-2">nada ficou sem coletar</p>
        )}
        <ul className="grid gap-1 text-[12.5px]">
          {web.notSearched.map(({ item, reason }, index) => (
            <li key={`${item}-${index}`}>
              <b>{item}</b>: {describeAbsence(reason)}
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
