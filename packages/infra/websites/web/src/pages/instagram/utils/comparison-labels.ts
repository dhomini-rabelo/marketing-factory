import {
  InstagramEndingType,
  InstagramOpeningType,
  InstagramProductMoment,
  InstagramSpeechOrText,
  InstagramWhoAppears,
  type InstagramCharacteristic,
  type InstagramComparisons,
  type InstagramOptionComparison,
  type InstagramReadingVerdict,
} from '@/api/models/instagram'
import { formatAmount, formatCount, formatTimes } from './format'

export const FEW_POSTS = 'poucos posts para concluir'
export const BEST_MINIMUM = 5
export const NONE_COMPARABLE = 'nenhum comparável'

export const VERDICT_LABELS: Record<InstagramReadingVerdict, string> = {
  more: 'aparece mais entre os melhores',
  less: 'aparece menos entre os melhores',
  'no-clear-difference': 'sem diferença clara',
  'few-posts': FEW_POSTS,
}

export const PRODUCT_MOMENT_LABELS: Record<InstagramProductMoment, string> = {
  [InstagramProductMoment.NONE]: 'sem produto',
  [InstagramProductMoment.ONLY_AT_END]: 'produto só no fim',
  [InstagramProductMoment.BEFORE_END]: 'produto antes do fim',
}

export function hasComparableVideo({ best, common }: InstagramOptionComparison): boolean {
  return best.length + common.length > 0
}

const OPTION_LABELS: Record<InstagramCharacteristic, Record<string, string>> = {
  opening: Object.fromEntries(
    Object.values(InstagramOpeningType).map((type) => [
      type,
      type === InstagramOpeningType.OTHER ? 'outra abertura' : `abertura ${type}`,
    ]),
  ),
  duration: {
    'up-to-15': 'até 15 s',
    '16-to-30': '16 a 30 s',
    '31-to-60': '31 a 60 s',
    'over-60': 'mais de 60 s',
  },
  'who-appears': {
    [InstagramWhoAppears.ONE_PERSON]: 'uma pessoa',
    [InstagramWhoAppears.TWO_OR_MORE]: 'duas pessoas ou mais',
    [InstagramWhoAppears.HANDS_ONLY]: 'só mãos',
    [InstagramWhoAppears.NOBODY]: 'ninguém aparece',
    [InstagramWhoAppears.OTHER]: 'outra forma de aparecer',
  },
  'speech-or-text': {
    [InstagramSpeechOrText.SPEECH]: 'só fala',
    [InstagramSpeechOrText.SCREEN_TEXT]: 'só texto na tela',
    [InstagramSpeechOrText.SPEECH_AND_TEXT]: 'fala e texto na tela',
    [InstagramSpeechOrText.NEITHER]: 'sem fala nem texto',
    [InstagramSpeechOrText.OTHER]: 'outro tipo de fala ou texto',
  },
  ending: {
    [InstagramEndingType.LINK_IN_BIO]: 'termina chamando para o link da bio',
    [InstagramEndingType.COMMENT]: 'termina pedindo comentário',
    [InstagramEndingType.FREE_TRIAL]: 'termina oferecendo teste grátis',
    [InstagramEndingType.OTHER_ASK]: 'termina com outro pedido',
    [InstagramEndingType.NO_ASK]: 'termina sem pedido',
    [InstagramEndingType.OTHER]: 'outro final',
  },
}

export function describeOption(characteristic: InstagramCharacteristic, option: string): string {
  return OPTION_LABELS[characteristic][option] ?? option
}

export function describeVideos(count: number): string {
  return formatAmount({ value: count, singular: 'vídeo', plural: 'vídeos' })
}

export function describeUnannotated(count: number): string {
  return `${describeVideos(count)} sem essa anotação.`
}

const CHARACTERISTIC_LABELS: Record<InstagramCharacteristic, string> = {
  opening: 'abertura',
  duration: 'duração',
  'who-appears': 'quem aparece',
  'speech-or-text': 'fala ou texto',
  ending: 'final',
}

export function describeUnannotatedCharacteristics({
  comparableBrandVideos,
  characteristics,
}: InstagramComparisons['bestAgainstCommon']): string | null {
  const missing = characteristics.flatMap(({ characteristic, best, common }) => {
    const count = comparableBrandVideos - best.length - common.length
    return count > 0 ? [`${CHARACTERISTIC_LABELS[characteristic]} ${formatCount(count)}`] : []
  })

  if (missing.length === 0) return null
  return `Comparáveis sem a anotação: ${missing.join(', ')}.`
}

export function describeTypical(typicalTimesNormal: number | null): string {
  if (typicalTimesNormal === null) return FEW_POSTS
  return `${formatTimes(typicalTimesNormal)} o normal`
}

type BrandVideosInput = {
  best: number
  common: number
  comparable: number
  watched: number
}

export function describeShortComparison({
  best,
  common,
  comparable,
  watched,
}: BrandVideosInput): string {
  const groups = `${formatAmount({ value: best, singular: 'melhor', plural: 'melhores' })} e ${formatAmount({ value: common, singular: 'comum', plural: 'comuns' })}`
  return `Poucos posts para concluir: ${groups} entre ${describeComparable(comparable, watched)}. São precisos ${BEST_MINIMUM} de cada.`
}

export function describeComparisonTotals({
  best,
  common,
  comparable,
  watched,
}: BrandVideosInput): string {
  return `${describeComparable(comparable, watched)}: ${best} entre os melhores e ${common} entre os comuns.`
}

function describeComparable(comparable: number, watched: number): string {
  const videos = formatAmount({
    value: comparable,
    singular: 'vídeo de marca comparável',
    plural: 'vídeos de marca comparáveis',
  })
  return `${videos} (${formatAmount({ value: watched, singular: 'assistido', plural: 'assistidos' })})`
}

type LibraryButtonInput = {
  about: string
  inLibrary: number
  total: number
}

export function describeLibraryButton({ about, inLibrary, total }: LibraryButtonInput): string {
  if (inLibrary < total) return `${about}: ver ${inLibrary} de ${total} no acervo`
  return `${about}: ${total === 1 ? 'ver o post' : `ver os ${total} posts`} no acervo`
}
