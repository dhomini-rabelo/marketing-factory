import { X_EMPTY_CARD_CLASS_NAME } from '@/pages/x/components/competitor/x-table-class-names'
import { XMentionGroup, type XCompetitor } from '@/api/models/x'
import { XBrandResponseAuthor, XBrandResponseStatus } from '@/api/models/x-competitor'
import { XExternalLink } from '@/pages/x/components/common/x-external-link'
import { XIndicatorValue } from '@/pages/x/components/common/x-indicator-value'
import { XQuote } from '@/pages/x/components/common/x-quote'
import { XReason } from '@/pages/x/components/common/x-reason'
import { useXRound } from '@/pages/x/contexts/x-round-context'
import { useXCappedPosts } from '@/pages/x/hooks/use-x-capped-posts'
import { useXFocusTarget } from '@/pages/x/hooks/use-x-focus-target'
import { formatXDate } from '@/pages/x/utils/format-x-date'
import { X_LOAD_FAILED } from '@/pages/x/utils/format-x-number'
import { listXBrandReplyPairs, type XBrandReplyPair } from '@/pages/x/utils/x-brand-replies'
import { buildXCompetitorKey } from '@/pages/x/utils/x-competitor-keys'
import { buildXRepliesFocusKey } from '@/pages/x/utils/x-focus-key'
import { X_VISIBLE_GROUP_CARDS, type XMentionEntry } from '@/pages/x/utils/x-mention-groups'
import { X_COMPACT_VISIBLE_POSTS } from '@/pages/x/utils/x-posts'

type XMentionBrandRepliesProps = {
  competitors: XCompetitor[]
  entries: XMentionEntry[]
  isFocusActive: boolean
}

export function XMentionBrandReplies({
  competitors,
  entries,
  isFocusActive,
}: XMentionBrandRepliesProps) {
  return (
    <section aria-label="Como a empresa responde" className="grid grid-cols-[minmax(0,1fr)] gap-3">
      <h4 className="text-[15px] font-bold">Como a empresa responde</h4>
      {competitors.map((competitor) => (
        <XCompanyReplies
          key={competitor.name}
          competitor={competitor}
          complaints={entries.filter(
            (entry) =>
              entry.competitor.name === competitor.name &&
              entry.group === XMentionGroup.COMPLAINTS,
          )}
          showsName={competitors.length > 1}
          isFocusActive={isFocusActive}
        />
      ))}
    </section>
  )
}

type XCompanyRepliesProps = {
  competitor: XCompetitor
  complaints: XMentionEntry[]
  showsName: boolean
  isFocusActive: boolean
}

function XCompanyReplies({
  competitor,
  complaints,
  showsName,
  isFocusActive,
}: XCompanyRepliesProps) {
  const { ref } = useXFocusTarget<HTMLDivElement>(
    isFocusActive ? buildXRepliesFocusKey(competitor.name) : '',
  )
  const pairs = listXBrandReplyPairs(competitor)
  const posts = competitor.posts.filter((post) => !post.isRepost)
  const separatedCount = posts.filter((post) => post.isReply !== null).length
  const unknownCount = posts.length - separatedCount
  const {
    ref: listRef,
    state: { visibleItems, isCollapsed },
    actions: { showAll },
  } = useXCappedPosts(
    pairs,
    (pair) => pair.reply.url ?? pair.original.url ?? '',
    true,
    showsName ? X_COMPACT_VISIBLE_POSTS : X_VISIBLE_GROUP_CARDS,
  )

  return (
    <div
      ref={ref}
      role="group"
      aria-label={`Respostas de ${competitor.name}`}
      className="grid scroll-mt-16 gap-2"
    >
      {showsName && <h5 className="text-[13px] font-semibold text-ink-2">{competitor.name}</h5>}
      <XComplaintReplyRate name={competitor.name} complaints={complaints} />
      {posts.length === 0 && <XReason field="replies" limits={competitor.limits} isCard />}
      {posts.length > 0 && separatedCount === 0 && (
        <p className={X_EMPTY_CARD_CLASS_NAME}>
          Respostas da conta ainda não conferidas nos {posts.length} posts lidos.
        </p>
      )}
      {pairs.length === 0 && separatedCount > 0 && (
        <p className={X_EMPTY_CARD_CLASS_NAME}>
          Nenhuma resposta da marca entre {separatedCount} posts conferidos.
        </p>
      )}
      {separatedCount > 0 && unknownCount > 0 && (
        <p className="text-xs text-ink-2">Posts da conta não conferidos: {unknownCount}</p>
      )}
      {pairs.length > 0 && (
        <div ref={listRef} className="grid grid-cols-[minmax(0,1fr)] gap-2">
          <ul aria-label="Respostas da marca" className="grid gap-3">
            {visibleItems.map((pair, index) => (
              <XReplyPair key={pair.reply.url ?? pair.original.url ?? index} pair={pair} />
            ))}
          </ul>
          {isCollapsed && (
            <button
              type="button"
              onClick={showAll}
              className="justify-self-start font-semibold text-brand underline"
            >
              Ver as {pairs.length} respostas
            </button>
          )}
        </div>
      )}
    </div>
  )
}

function XComplaintReplyRate({ name, complaints }: { name: string; complaints: XMentionEntry[] }) {
  const { indicators, areIndicatorsFailed } = useXRound()
  const key = buildXCompetitorKey(name, 'mentions/replyRate/complaints')

  if (!indicators) {
    return (
      <p className="text-[13px] text-ink-2">
        Taxa de resposta nas queixas: {areIndicatorsFailed ? X_LOAD_FAILED : 'carregando…'}
      </p>
    )
  }

  if (complaints.length === 0) {
    return (
      <p className={X_EMPTY_CARD_CLASS_NAME}>
        Sem taxa de resposta: nenhuma queixa nas menções lidas.
      </p>
    )
  }

  const statuses = complaints.map((entry) => entry.mention.brandResponse?.status)
  const replied = statuses.filter((status) => status === XBrandResponseStatus.REPLIED).length
  const checked =
    replied + statuses.filter((status) => status === XBrandResponseStatus.NONE_PUBLIC).length
  const indicator = indicators.indicators.find((item) => item.key === key)

  if (typeof indicator?.value !== 'number') {
    const unchecked = complaints.length - checked

    return (
      <p className="text-[13px] text-attention">
        {unchecked > 0
          ? `A taxa de resposta não aparece: ainda não se verificou se a empresa respondeu a ${unchecked} de ${complaints.length} queixas. A taxa só é calculada com pelo menos 80% das queixas verificadas.`
          : 'A taxa de resposta não aparece: a verificação das respostas não terminou.'}
      </p>
    )
  }

  return (
    <p className="text-[13px]">
      Taxa de resposta nas queixas:{' '}
      <strong>
        <XIndicatorValue indicatorKey={key} />
      </strong>{' '}
      <span className="text-ink-2">
        ({replied} de {checked} queixas conferidas)
      </span>
    </p>
  )
}

function XReplyPair({ pair: { original, reply } }: { pair: XBrandReplyPair }) {
  const author =
    reply.by === XBrandResponseAuthor.PERSON ? 'Resposta de uma pessoa da empresa' : 'Resposta da marca'

  return (
    <li
      data-capped-post
      tabIndex={-1}
      className="grid gap-3 rounded-2 bg-card px-3.5 py-3 shadow-1 [overflow-wrap:anywhere] md:grid-cols-2">
      <div className="grid content-start gap-1.5">
        <p className="text-xs font-semibold text-ink-2">Post original</p>
        {original.text ? (
          <XQuote text={original.text} language={original.language} translation={original.textPt} />
        ) : (
          <p className="text-[13px] text-ink-2">O post respondido não foi gravado</p>
        )}
        {original.url && (
          <p className="text-xs">
            <XExternalLink href={original.url}>Abrir o original no X</XExternalLink>
          </p>
        )}
      </div>
      <div className="grid content-start gap-1.5">
        <p className="text-xs font-semibold text-ink-2">
          {author}
          {reply.date && ` · ${formatXDate(reply.date)}`}
        </p>
        {reply.text ? (
          <XQuote
            text={reply.text}
            language={reply.language}
            translation={reply.textPt}
            isTruncated={reply.isTruncated}
          />
        ) : (
          <p className="text-[13px] text-ink-2">O texto da resposta não foi gravado</p>
        )}
        {reply.url && (
          <p className="text-xs">
            <XExternalLink href={reply.url}>Abrir a resposta no X</XExternalLink>
          </p>
        )}
      </div>
    </li>
  )
}
