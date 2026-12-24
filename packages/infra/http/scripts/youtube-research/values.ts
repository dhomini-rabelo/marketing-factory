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

const OTHER_BRANDS: Record<string, string> = {
  amie: 'Amie', 'apple voice memos': 'Apple Voice Memos', bee: 'Bee', bluedot: 'Bluedot', bubbles: 'Bubbles',
  caravela: 'Caravela', chatgpt: 'ChatGPT', claude: 'Claude', colibri: 'Colibri', comu: 'Comu',
  comulytic: 'Comulytic', craftnote: 'CraftNote', descript: 'Descript', fellow: 'Fellow',
  'ferramenta de captura do windows': 'Ferramenta de Captura do Windows', fieldy: 'Fieldy', flowtica: 'Flowtica',
  gemini: 'Gemini', gensales: 'GenSales', gong: 'Gong', 'google nativo': 'Google nativo', grabar: 'Grabar',
  granola: 'Granola', happyscribe: 'HappyScribe', hedy: 'Hedy', 'inner ai': 'Inner AI', jamie: 'Jamie',
  krisp: 'Krisp', laxis: 'Laxis', leexi: 'Leexi', 'lilys ai': 'Lilys AI', littlebird: 'Littlebird', maxiq: 'MaxIQ',
  meetergo: 'meetergo', meetily: 'Meetily', mem: 'Mem', 'microsoft copilot': 'Microsoft Copilot',
  'microsoft teams': 'Microsoft Teams', 'microsoft word': 'Microsoft Word', 'minutes ai': 'Minutes AI',
  'mobvoi ticnote': 'Mobvoi TicNote', notebooklm: 'NotebookLM', notejoy: 'Notejoy', notion: 'Notion', notta: 'Notta',
  obs: 'OBS', onivly: 'Onivly', perplexity: 'Perplexity', pipedrive: 'Pipedrive', plaud: 'Plaud', pocket: 'Pocket',
  powerpoint: 'PowerPoint', quill: 'Quill', 'read ai': 'Read AI', rev: 'Rev', runable: 'Runable',
  'samsung notes': 'Samsung Notes', 'samurai scribe': 'Samurai Scribe', scribbl: 'Scribbl', scrnli: 'Scrnli',
  'secondbrain voicepad': 'SecondBrain VoicePad', sembly: 'Sembly', soundcore: 'soundcore', speakwise: 'Speakwise',
  supernormal: 'Supernormal', taskade: 'Taskade', ticnote: 'TicNote', transkriptor: 'Transkriptor',
  turboscribe: 'TurboScribe', typeless: 'Typeless', voibe: 'Voibe', vomo: 'VOMO', whisper: 'Whisper', zoom: 'Zoom',
}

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

  if (!Object.hasOwn(OTHER_BRANDS, name)) {
    throw new Error(`Marca desconhecida: ${name}`)
  }

  return OTHER_BRANDS[name]
}

const LOWERCASE_BRANDS = [...Object.values(BRANDS), ...Object.values(OTHER_BRANDS)].filter(
  (name) => name[0] === name[0].toLowerCase(),
)

export function capitalizeSentence(text: string | null) {
  if (!text || LOWERCASE_BRANDS.some((name) => text.startsWith(name))) {
    return text
  }

  return text[0].toUpperCase() + text.slice(1)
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
