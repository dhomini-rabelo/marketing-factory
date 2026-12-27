type XSealKind = 'reading' | 'hypothesis'

type XSealProps = {
  kind: XSealKind
}

const SEALS: Record<XSealKind, string> = {
  reading: 'Interpretação da coleta',
  hypothesis: 'Hipótese',
}

export function XSeal({ kind }: XSealProps) {
  return (
    <span className="inline-block rounded-full border border-[#cfd0f5] bg-brand-soft px-2 py-0.5 text-xs font-semibold text-brand-deep">
      {SEALS[kind]}
    </span>
  )
}
