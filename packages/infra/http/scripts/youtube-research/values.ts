import type {
  YoutubeCommentKind,
  YoutubeCommercialSignal,
  YoutubeCreatorType,
  YoutubeLanguage,
  YoutubeSearchOccupant,
  YoutubeStatementKind,
  YoutubeThirdPartyVideo,
  YoutubeTone,
  YoutubeVideoType,
} from '@domain/competitor-analysis'

export const VIDEO_TYPES: Record<string, YoutubeVideoType> = {
  tutorial: 'tutorial',
  resenha: 'review',
  comparacao: 'comparison',
  lista: 'list',
  demonstracao: 'demo',
  noticia: 'news',
  institucional: 'institutional',
  depoimento: 'other',
  caso_de_uso: 'use_case',
  outro: 'other',
}

export const COMMERCIAL_SIGNALS: Record<string, YoutubeCommercialSignal> = {
  nenhum_sinal: 'none',
  afiliado_ou_cupom: 'affiliate',
  proprio_produto: 'own_product',
  declarado: 'sponsored',
}

export const TONES: Record<string, YoutubeTone> = {
  positivo: 'positive',
  negativo: 'negative',
  misto: 'mixed',
  neutro: 'neutral',
}

export const STATEMENT_KINDS: Record<string, YoutubeStatementKind> = {
  elogio: 'praise',
  critica: 'criticism',
  preco: 'price',
  privacidade: 'privacy',
  dor: 'pain',
  recurso_pedido: 'feature_request',
}

export const COMMENT_KINDS: Record<string, YoutubeCommentKind> = {
  pergunta: 'question',
  relato_de_uso: 'usage',
  elogio: 'praise',
  critica: 'criticism',
  pedido: 'request',
  objecao: 'objection',
}

export const CREATOR_TYPES: Record<string, YoutubeCreatorType> = {
  tutorial_geral: 'general_tutorials',
  ia_e_automacao: 'ai_automation',
  resenhista_de_software: 'software_reviews',
  tecnologia_geral: 'technology',
  produtividade: 'productivity',
  educacao: 'education',
  profissional_de_nicho: 'niche_professional',
  negocios_e_vendas: 'business_sales',
  gestao_de_projetos: 'project_management',
  empresa_da_categoria: 'other',
  outro: 'other',
}

export const OCCUPANTS: Record<string, YoutubeSearchOccupant> = {
  terceiro: 'creator',
  terceiro_nao_classificado: 'unclassified',
  oficial: 'official',
  categoria: 'category',
}

export const COUNTRIES: Record<string, string> = {
  'United States': 'Estados Unidos',
  Brazil: 'Brasil',
  'United Kingdom': 'Reino Unido',
  Netherlands: 'Países Baixos',
  Slovenia: 'Eslovênia',
  Serbia: 'Sérvia',
  Poland: 'Polônia',
  Germany: 'Alemanha',
  Estonia: 'Estônia',
  Canada: 'Canadá',
}

const LANGUAGE_CODE = /^([a-z]{2,3})(-[A-Za-z0-9]+)*$/

export const BASES: Record<string, YoutubeThirdPartyVideo['basis']> = {
  transcricao: 'transcript',
  metadados: 'metadata',
}

export function emptyToNull<Value>(value: Value) {
  return value === '' || value === undefined ? null : value
}

export function translate<Target>(table: Record<string, Target>, value: string, problem = 'Valor sem tradução') {
  if (!Object.hasOwn(table, value)) {
    throw new Error(`${problem}: ${value}`)
  }

  return table[value]
}

export function translateOptional<Target>(table: Record<string, Target>, value: string | null) {
  return value ? translate(table, value) : null
}

export function toLanguage(value: string | null): YoutubeLanguage {
  if (!value) {
    return 'other'
  }

  const code = LANGUAGE_CODE.exec(value)?.[1]

  if (!code) {
    throw new Error(`Idioma desconhecido: ${value}`)
  }

  return code === 'pt' || code === 'en' ? code : 'other'
}

export function toCountry(value: string | null) {
  if (!value) {
    return null
  }

  return Object.hasOwn(COUNTRIES, value) ? COUNTRIES[value] : value
}

export function toDay(value: string | null) {
  return value ? value.slice(0, 10) : null
}

export function median(values: (number | null)[]) {
  const sorted = values.filter((value) => value !== null).sort((left, right) => left - right)

  if (!sorted.length) {
    return null
  }

  const middle = Math.floor(sorted.length / 2)

  return sorted.length % 2 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2
}

export function groupBy<Item>(items: Item[], keyOf: (item: Item) => string) {
  const groups = new Map<string, Item[]>()

  for (const item of items) {
    const key = keyOf(item)
    const group = groups.get(key)

    if (group) {
      group.push(item)
    } else {
      groups.set(key, [item])
    }
  }

  return groups
}

export function videoIdOf(url: string) {
  return new URL(url).searchParams.get('v') ?? ''
}
