import { XExternalLink } from '@/pages/x/components/common/x-external-link'
import { XProofButton } from '@/pages/x/components/common/x-proof-button'
import { useXNavigation } from '@/pages/x/contexts/x-navigation-context'
import { formatXDate } from '@/pages/x/utils/format-x-date'
import { type XProof, XProofKind } from '@/pages/x/utils/x-proofs'

type XProofRowProps = {
  proof: XProof
  onOpenSignal: (topic: string) => void
}

const PREVIEW_LENGTH = 90

export function XProofRow({ proof, onOpenSignal }: XProofRowProps) {
  const { goTo } = useXNavigation()

  if (proof.kind === XProofKind.MISSING) {
    return <span className="text-ink-3">prova não está mais gravada</span>
  }

  if (proof.kind === XProofKind.PROFILE) {
    return <XExternalLink href={proof.url}>Perfil de {proof.name}</XExternalLink>
  }

  if (proof.kind === XProofKind.SIGNAL) {
    const { target, topic } = proof
    const content = (
      <>
        <span lang={proof.language ?? undefined}>{proof.quote}</span>
        {proof.quotePt && <span className="block text-ink-2">{proof.quotePt}</span>}
      </>
    )

    if (!target) {
      return <XProofButton onClick={() => onOpenSignal(topic)}>{content}</XProofButton>
    }

    const { destination, focusKey } = target

    return destination ? (
      <XProofButton onClick={() => goTo(destination, focusKey)}>{content}</XProofButton>
    ) : (
      <span>{content}</span>
    )
  }

  if (proof.kind === XProofKind.INDICATOR) {
    const { destination, focusKey } = proof
    const content = (
      <>
        {proof.name}: <b>{proof.valueText}</b>
        {proof.sample !== null && <span className="text-ink-2"> · amostra {proof.sample}</span>}
      </>
    )

    return destination ? (
      <XProofButton onClick={() => goTo(destination, focusKey)}>{content}</XProofButton>
    ) : (
      <span>{content}</span>
    )
  }

  const { destination, focusKey } = proof
  const isLong = proof.text.length > PREVIEW_LENGTH
  const content = (
    <>
      {isLong ? `${proof.text.slice(0, PREVIEW_LENGTH)}…` : proof.text}
      <span className="text-ink-2">
        {' '}
        · {formatXDate(proof.date)} · {proof.owner}
      </span>
    </>
  )

  return destination ? (
    <XProofButton onClick={() => goTo(destination, focusKey)}>{content}</XProofButton>
  ) : (
    <span>{content}</span>
  )
}
