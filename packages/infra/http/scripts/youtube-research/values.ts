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

export const BRANDS = {
  tldv: 'tl;dv',
  fireflies: 'Fireflies.ai',
  otter: 'Otter.ai',
  fathom: 'Fathom',
  meetgeek: 'MeetGeek',
  tactiq: 'Tactiq',
}

export type BrandKey = keyof typeof BRANDS

const OTHER_BRANDS = new Set([
  'amie', 'apple voice memos', 'bee', 'bluedot', 'bubbles', 'caravela', 'chatgpt', 'claude', 'colibri', 'comu',
  'comulytic', 'craftnote', 'descript', 'fellow', 'ferramenta de captura do windows', 'fieldy', 'flowtica',
  'gemini', 'gensales', 'gong', 'google nativo', 'grabar', 'granola', 'happyscribe', 'hedy', 'inner ai', 'jamie',
  'krisp', 'laxis', 'leexi', 'lilys ai', 'littlebird', 'maxiq', 'meetergo', 'meetily', 'mem', 'microsoft copilot',
  'microsoft teams', 'microsoft word', 'minutes ai', 'mobvoi ticnote', 'notebooklm', 'notejoy', 'notion', 'notta',
  'obs', 'onivly', 'perplexity', 'pipedrive', 'plaud', 'pocket', 'powerpoint', 'quill', 'read ai', 'rev',
  'runable', 'samsung notes', 'samurai scribe', 'scribbl', 'scrnli', 'secondbrain voicepad', 'sembly',
  'soundcore', 'speakwise', 'supernormal', 'taskade', 'ticnote', 'transkriptor', 'turboscribe', 'typeless',
  'voibe', 'vomo', 'whisper', 'zoom',
])

export const VIDEO_TYPES: Record<string, YoutubeVideoType> = {
  tutorial: 'tutorial',
  resenha: 'review',
  comparacao: 'comparison',
  lista: 'list',
  demonstracao: 'demo',
  noticia: 'news',
  institucional: 'institutional',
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

export const LANGUAGES: Record<string, YoutubeLanguage> = {
  pt: 'pt',
  en: 'en',
  'pt-BR': 'pt',
  'en-US': 'en',
  es: 'other',
  fr: 'other',
  id: 'other',
  it: 'other',
}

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
  return value ? translate(LANGUAGES, value, 'Idioma desconhecido') : 'other'
}

export function toBrandName(value: string | null) {
  if (!value || value === '(sem marca)') {
    return null
  }

  const name = value.replace(/^outra:/, '').replace(/_/g, ' ')

  if (Object.hasOwn(BRANDS, name)) {
    return BRANDS[name as BrandKey]
  }

  if (!OTHER_BRANDS.has(name)) {
    throw new Error(`Marca desconhecida: ${name}`)
  }

  return name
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
