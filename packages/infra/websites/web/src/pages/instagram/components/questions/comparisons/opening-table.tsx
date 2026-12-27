import type {
  InstagramCharacteristicComparison,
  InstagramComparisons,
  InstagramOpeningRow,
} from '@/api/models/instagram'
import { LibraryFilterButton } from '@/pages/instagram/components/questions/comparisons/library-filter-button'
import { QuestionSourceLink } from '@/pages/instagram/components/questions/question-source-link'
import {
  describeOption,
  describeTypical,
  describeVideos,
  hasComparableVideo,
  NONE_COMPARABLE,
} from '@/pages/instagram/utils/comparison-labels'
import { showHiddenAccounts } from '@/pages/instagram/utils/post-labels'

const TITLE = 'Como os vídeos abrem'
const COLUMNS = ['Abertura', 'Marcas', 'Criadores', 'Empresas']

type OpeningRowsProps = {
  row: InstagramOpeningRow
  comparison: InstagramCharacteristicComparison | undefined
}

function describeBrandCell({ row, comparison }: OpeningRowsProps): string {
  const videos = describeVideos(row.brands.length)
  const option = comparison?.options.find((candidate) => candidate.option === row.openingType)
  if (!comparison || !option || row.brands.length === 0) return videos
  if (!hasComparableVideo(option)) return `${videos} · ${NONE_COMPARABLE}`

  return [
    videos,
    `${option.best.length} de ${comparison.best.length} entre os melhores`,
    `${option.common.length} de ${comparison.common.length} entre os comuns`,
    describeTypical(option.typicalTimesNormal),
  ].join(' · ')
}

function OpeningRows({ row, comparison }: OpeningRowsProps) {
  const label = describeOption('opening', row.openingType)

  return (
    <tbody className="border-t border-line tabular-nums">
      <tr className="align-top">
        <th scope="row" className="py-1.5 pr-2 text-left font-bold text-ink">
          {row.openingType}
        </th>
        <td className="py-1.5 pr-2">{describeBrandCell({ row, comparison })}</td>
        <td className="py-1.5 pr-2">{describeVideos(row.creators.length)}</td>
        <td className="py-1.5">{describeVideos(row.companies.length)}</td>
      </tr>
      <tr>
        <td colSpan={COLUMNS.length} className="pb-2">
          <div className="grid gap-1 break-words">
            {row.byBrand.length > 0 && (
              <p className="text-ink-3">
                {row.byBrand.map(({ name, count }) => `${name}: ${count}`).join(' · ')}
              </p>
            )}
            {row.examples.map(({ code, link, account, firstSentence }) => (
              <p key={code}>
                “{showHiddenAccounts(firstSentence)}”{account && ` @${account}`}{' '}
                <QuestionSourceLink url={link} label="ver post" />
              </p>
            ))}
            <LibraryFilterButton
              codes={[...row.brands, ...row.creators, ...row.companies]}
              about={label}
            />
          </div>
        </td>
      </tr>
    </tbody>
  )
}

type OpeningTableProps = {
  openings: InstagramComparisons['openings']
  comparison: InstagramCharacteristicComparison | undefined
}

export function OpeningTable({ openings, comparison }: OpeningTableProps) {
  const { rows, unclassifiedVideos } = openings

  if (rows.length === 0) {
    return (
      <p className="text-[12.5px] text-ink-2">
        Nenhum vídeo com abertura e tipo de conta anotados; {unclassifiedVideos} sem uma das duas.
      </p>
    )
  }

  return (
    <div className="grid gap-1.5 text-[12.5px] text-ink-2">
      <div className="overflow-x-auto rounded-3 bg-card p-3 shadow-1">
        <table aria-label={TITLE} className="w-full border-collapse text-left">
          <thead>
            <tr>
              {COLUMNS.map((column) => (
                <th
                  key={column}
                  scope="col"
                  className="pb-1.5 pr-2 align-bottom text-[11px] font-bold uppercase text-ink-3"
                >
                  {column}
                </th>
              ))}
            </tr>
          </thead>
          {rows.map((row) => (
            <OpeningRows key={row.openingType} row={row} comparison={comparison} />
          ))}
        </table>
      </div>
      <p className="text-ink-3">
        Melhores, comuns e vezes o normal contam só vídeos das marcas. Nas colunas de criadores e
        empresas, o Instagram tende a mostrar os vídeos que já foram bem, e parte deles foi
        escolhida por ser a mais vista.
        {unclassifiedVideos > 0 &&
          ` ${describeVideos(unclassifiedVideos)} ${unclassifiedVideos === 1 ? 'ficou' : 'ficaram'} fora.`}
      </p>
    </div>
  )
}
