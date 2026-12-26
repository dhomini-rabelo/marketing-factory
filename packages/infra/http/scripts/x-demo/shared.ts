const MILLISECONDS_PER_DAY = 24 * 60 * 60 * 1000
const DATE_LENGTH = 10
const REPLIES_DIVISOR = 12
const REPOSTS_DIVISOR = 8
const BOOKMARKS_DIVISOR = 15
const VIEWS_MULTIPLIER = 90
const APPROXIMATE_VIEWS_FROM = 10000

export const EXAMPLE_NOTE = 'Dados de exemplo, inventados para demonstrar a tela. Não são uma coleta real.'

export type XQuarter = { quarter: number; start: string; end: string }

export type XPeriod = { start: string; end: string; quarters: XQuarter[] }

export function addDays(date: string, days: number): string {
  return new Date(Date.parse(date) + days * MILLISECONDS_PER_DAY).toISOString().slice(0, DATE_LENGTH)
}

export function toDate(dateTime: string): string {
  return dateTime.slice(0, DATE_LENGTH)
}

export function buildMetrics(likes: number) {
  return {
    views: likes * VIEWS_MULTIPLIER,
    likes,
    replies: Math.round(likes / REPLIES_DIVISOR),
    reposts: Math.round(likes / REPOSTS_DIVISOR),
    bookmarks: Math.round(likes / BOOKMARKS_DIVISOR),
  }
}

export function isApproximate(likes: number): boolean {
  return likes * VIEWS_MULTIPLIER >= APPROXIMATE_VIEWS_FROM
}

export function buildPostId(group: number, sequence: number): string {
  return `19${String(group).padStart(2, '0')}${String(sequence).padStart(12, '0')}`
}

export function buildProfilePostUrl(handle: string, postId: string): string {
  return `https://x.com/${handle}/status/${postId}`
}

export function toBrand(name: string): string {
  return name.replace(' (exemplo)', '')
}

export function buildThirdPartyUrl(postId: string): string {
  return `https://x.com/i/status/${postId}`
}

export function buildVideoAnalysis(subject: string) {
  return {
    watched: 'full',
    firstScene: `Tela de uma reunião em andamento sobre ${subject}`,
    firstLine: 'A reunião acabou e o resumo já está pronto.',
    beats: [
      { second: 0, shows: 'Pergunta sobre quem anota a reunião' },
      { second: 8, shows: 'Gravação começando dentro da chamada' },
      { second: 21, shows: 'Resumo com decisões e próximos passos' },
      { second: 36, shows: 'Convite para testar' },
    ],
    productAppears: true,
    productAtSecond: 8,
    captions: true,
    person: false,
    finalCta: 'Teste na sua próxima reunião',
  }
}
