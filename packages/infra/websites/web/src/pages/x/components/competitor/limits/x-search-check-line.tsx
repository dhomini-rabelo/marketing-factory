import { type XSearchCheck, XSearchCheckStatus } from '@/api/models/x-competitor'

type XSearchCheckLineProps = {
  searchCheck: XSearchCheck
}

const TEXTS: Record<XSearchCheckStatus, (searchCheck: XSearchCheck) => string> = {
  [XSearchCheckStatus.PASSED]: ({ found, expected }) =>
    `Achou ${found} dos ${expected} posts recentes mais fortes`,
  [XSearchCheckStatus.FAILED]: ({ found, expected }) =>
    `Achou só ${found} de ${expected}: pode faltar post bom`,
  [XSearchCheckStatus.NOT_POSSIBLE]: () => 'Não deu para conferir',
}

export function XSearchCheckLine({ searchCheck }: XSearchCheckLineProps) {
  return (
    <div className="grid gap-1">
      <h4 className="font-bold">A busca é confiável?</h4>
      <p>{TEXTS[searchCheck.status](searchCheck)}</p>
    </div>
  )
}
