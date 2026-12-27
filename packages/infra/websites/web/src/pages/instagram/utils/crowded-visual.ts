import {
  InstagramVisualKind,
  type InstagramCrowdedItem,
  type InstagramTableVisual,
} from '@/api/models/instagram'
import { BEST_MINIMUM, describeOption } from './comparison-labels'
import { formatAmount, formatCount, formatRatio } from './format'

const NO_CROWDED_ITEM =
  'Nenhum assunto ou abertura usado por 4 marcas ou mais com resultado até o normal.'

const KIND_LABELS: Record<InstagramCrowdedItem['kind'], string> = {
  subject: 'assunto',
  opening: 'abertura',
}

const COLUMNS = ['Item', 'Tipo', 'Marcas', 'Vídeos', 'Vezes o normal (marcas)']

export function describeNoCrowdedItem(comparableVideos: number): string {
  if (comparableVideos >= BEST_MINIMUM) return NO_CROWDED_ITEM

  const videos = formatAmount({
    value: comparableVideos,
    singular: 'vídeo de marca comparável',
    plural: 'vídeos de marca comparáveis',
  })
  return `Poucos posts para concluir: ${videos}. ${NO_CROWDED_ITEM}`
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
