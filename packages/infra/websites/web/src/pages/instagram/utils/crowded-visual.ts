import {
  InstagramVisualKind,
  type InstagramCrowdedCoverage,
  type InstagramCrowdedItem,
  type InstagramTableVisual,
} from '@/api/models/instagram'
import { BEST_MINIMUM, describeOption } from './comparison-labels'
import { formatAmount, formatCount, formatRatio } from './format'

const KIND_LABELS: Record<InstagramCrowdedItem['kind'], string> = {
  subject: 'assunto',
  opening: 'abertura',
}

const COLUMNS = ['Item', 'Tipo', 'Marcas', 'Vídeos', 'Vezes o normal (marcas)']

export function isCoveragePartial({
  comparableVideos,
  withSubject,
  withOpening,
}: InstagramCrowdedCoverage): boolean {
  return withSubject < comparableVideos || withOpening < comparableVideos
}

export function describeCrowdedCoverage({
  comparableVideos,
  withSubject,
  withOpening,
}: InstagramCrowdedCoverage): string {
  const videos = formatAmount({
    value: comparableVideos,
    singular: 'vídeo de marca comparável',
    plural: 'vídeos de marca comparáveis',
  })
  return `${videos}; ${formatCount(withSubject)} com assunto e ${formatCount(withOpening)} com abertura anotados.`
}

function describeUndecided(undecided: number): string {
  const items = formatAmount({
    value: undecided,
    singular: 'item de 4 marcas ou mais tem',
    plural: 'itens de 4 marcas ou mais têm',
  })
  return ` ${items} menos de ${BEST_MINIMUM} vídeos.`
}

function describeDenial({ withSubject, withOpening }: InstagramCrowdedCoverage): string {
  return `Nenhum assunto ou abertura usado por 4 marcas ou mais com resultado até o normal, entre os ${formatCount(withSubject)} vídeos com assunto anotado e os ${formatCount(withOpening)} com abertura anotada.`
}

export function describeNoCrowdedItem(coverage: InstagramCrowdedCoverage): string {
  const { withSubject, withOpening, undecided } = coverage
  const canDeny = Math.min(withSubject, withOpening) >= BEST_MINIMUM && undecided === 0
  if (canDeny) return describeDenial(coverage)

  return `Poucos posts para concluir: ${describeCrowdedCoverage(coverage)}${undecided > 0 ? describeUndecided(undecided) : ''}`
}

export function describeCrowdedItem({ kind, name }: InstagramCrowdedItem): string {
  return kind === 'opening' ? describeOption('opening', name) : name
}

export function buildCrowdedVisual(items: InstagramCrowdedItem[]): InstagramTableVisual {
  return {
    kind: InstagramVisualKind.TABLE,
    title: 'Assuntos e aberturas cheios',
    note: null,
    columns: COLUMNS.map((label) => ({ label, width: null })),
    rows: items.map((item) => ({
      id: `${item.kind}-${item.name}`,
      cells: [
        item.name,
        KIND_LABELS[item.kind],
        item.brands.join(', '),
        formatCount(item.videos.length),
        formatRatio(item.typicalTimesNormal),
      ],
      source: null,
    })),
  }
}
