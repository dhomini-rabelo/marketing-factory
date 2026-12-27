import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import {
  readTiktokVideoSeconds,
  TiktokAccountConfirmation,
  TiktokAd,
  TiktokCertainty,
  TiktokChapterId,
  TiktokChapterOpening,
  TiktokConclusion,
  TiktokInsideVideo,
  TiktokMarket,
  TiktokPageSource,
  TiktokPost,
  TiktokPostKind,
  TiktokProfile,
  TiktokQueryStatus,
  TiktokRoundData,
  TiktokStatementKind,
} from '@domain/competitor-analysis'
import { buildExampleAdQueries, buildExampleAds, buildExampleCategoryPages } from './seed-demo-tiktok-category'
import { buildExampleSuggestions } from './seed-demo-tiktok-opportunities'
import { buildExampleCreatorPages } from './seed-demo-tiktok-creators'
import { buildExampleSearchPages, buildVideoId } from './seed-demo-tiktok-ugc'

const PAGES_POSTS_PATH = fileURLToPath(new URL('./fixtures/tiktok/pages-posts.json', import.meta.url))
const PAGES_COLLECTED_AT = '2026-12-24'
const PAGES_READ_AT = '2026-12-24T00:10:00-03:00'
const PROFILE_QUERY_NUMBERS = [1, 2, 3, 4, 5, 6]
const FIRST_OLD_THEME_QUERY = 30
const LAST_OLD_THEME_QUERY = 33
const THEME_QUERY_SHIFT = 17
const DROPPED_CONCLUSION_IDS = ['c-3', 'c-4', 'c-5']
const OTTER_ACCOUNT = 'otter.ai'
const TLDV_ACCOUNT = 'tldv.io'
const MEETGEEK_ACCOUNT = 'meetgeek.ai'
const TACTIQ_ACCOUNT = 'tactiqhq'
const FIREFLIES_ACCOUNT = 'firefliesai'
const DECEMBER_FIRST_DAY = '2026-12-01'
const DECEMBER_LAST_READ_DAY = '2026-12-23'
const BRAZIL_COUNTRY = 'BR'
const BRASILIA_OFFSET_SECONDS = 3 * 60 * 60

const SUMMARY_CERTAINTY_ENDING =
  'Do TikTok, só foram lidos perfis de marcas e a página de 5 vídeos de outras pessoas.'
const WEB_ONLY_BRANDS_SENTENCE =
  'Otter, Fireflies e Fathom só têm vaga que cita o TikTok, e da MeetGeek não achei nada.'
const OPPORTUNITIES_CERTAINTY_REASON =
  'A dor existir não prova que falte vídeo sobre ela, e a coluna de conteúdo está vazia: os anúncios não foram coletados nesta rodada.'
const INVENTED_PARTS_SENTENCE = ' As partes marcadas como exemplo, mais abaixo, são inventadas.'

const VERSION_TWO_READINGS: TiktokRoundData['content']['readings'] = {
  [TiktokMarket.BRAZIL]: {
    suggests:
      'Nos temas buscados, o assunto que mais se repete é ata e resumo sem trabalho, e a busca por "ata de reunião" é alta e tem poucos vídeos.',
    cannotConclude:
      'Não diz qual formato rende mais: os vídeos não foram vistos por dentro. Não há anúncios nem vídeos de criador nesta rodada.',
  },
  [TiktokMarket.ABROAD]: {
    suggests:
      'O que aparece em cena neste mercado vem dos vídeos descritos por terceiros: dos perfis de marcas só se leram os posts, sem ver os vídeos por dentro. Não há anúncios nesta rodada.',
    cannotConclude:
      'Nada aqui indica que o que aparece lá funcione no Brasil, e não há temas buscados do exterior nesta rodada.',
  },
}

const NOT_SEARCHED_REWRITES: Record<string, Partial<TiktokRoundData['web']['notSearched'][number]>> = {
  'Páginas do TikTok': {
    item: 'Buscas e perfis de criadores no TikTok, e outros vídeos além dos 5 citados em Criadores',
    reason: 'não foram lidos nesta rodada',
  },
  'TikTok de Otter, Fireflies, Fathom e MeetGeek': {
    item: 'Caso publicado de TikTok de Otter, Fireflies, Fathom e MeetGeek',
  },
}

const NOT_COLLECTED: TiktokRoundData['notCollected'] = [
  {
    item: 'Buscas, vídeos por dentro, perfis de criadores, anúncios e temas do Creator Search Insights',
    reason: 'não coletados nesta rodada',
  },
]
const THEMES_NOT_COLLECTED = { missing: 'não coletados nesta rodada' }
const BRAZIL_SUGGESTS_WITHOUT_THEMES =
  'Sem temas buscados, anúncios nem vídeos vistos por dentro nesta rodada: não há leitura do que se fala no Brasil.'
const CREATOR_SOURCE_REWRITES: Record<TiktokMarket, { sentence: string; rewrite: string }> = {
  [TiktokMarket.BRAZIL]: {
    sentence: 'Com tamanho de TikTok e data, só há 3 criadores',
    rewrite: 'Em páginas fora do TikTok, achei só 3 criadores com tamanho de TikTok e data',
  },
  [TiktokMarket.ABROAD]: {
    sentence: 'Há 12 criadores com tamanho de TikTok e data',
    rewrite: 'Em páginas fora do TikTok, achei 12 criadores com tamanho de TikTok e data',
  },
}

type Unknown = TiktokChapterOpening['unknowns'][number]

const EXAMPLE_NOT_COLLECTED: TiktokRoundData['notCollected'] = [
  { item: 'Anúncios da tl;dv', reason: 'não coletados nesta rodada' },
]
const EXAMPLE_SUMMARY_CERTAINTY_ENDING =
  'Do TikTok, nada real foi lido nesta rodada: os perfis, as buscas, os vídeos por dentro e os anúncios são de exemplo, inventados.'
const EXAMPLE_NOT_SEARCHED_ITEM = 'Perfis de criadores no TikTok além dos 4 de exemplo'
const UNCOUNTED_VIDEOS_SENTENCE =
  'a dúvida apareceu no que foi lido, mas não contamos os vídeos que já respondem a ela.'
const EXAMPLE_COUNTED_VIDEOS_SENTENCE =
  'a dúvida apareceu no que foi lido na web. Os vídeos e anúncios contados abaixo são de exemplo e não mostram quantos já respondem a ela.'
const EXAMPLE_ABROAD_SUGGESTS =
  'O que aparece em cena neste mercado vem dos vídeos descritos por terceiros. Os 3 vídeos vistos por dentro e o anúncio desta rodada são de exemplo, inventados.'
const EXAMPLE_BRAZIL_CANNOT_CONCLUDE =
  'Não diz qual formato rende mais: do Brasil são só 5 vídeos vistos por dentro e 2 anúncios, todos de exemplo.'
const EXAMPLE_CONTENT_BRAZIL_ANSWER =
  'Nenhum dos 22 vídeos descritos abaixo é comprovadamente brasileiro: eles são de fora ou não têm país informado. Os vídeos brasileiros vistos por dentro nesta rodada são de exemplo, inventados.'
const NOBODY_FOUND_SENTENCE = 'Fora a equipe da própria tl;dv, não achei quem fale de IA de reunião.'
const EXAMPLE_NOBODY_FOUND_SENTENCE =
  'Fora a equipe da própria tl;dv, não achei na web quem fale de IA de reunião; as contas que aparecem nas buscas do TikTok desta rodada são de exemplo.'
const EXAMPLE_OPPORTUNITIES_CERTAINTY_REASON =
  'A dor existir não prova que falte vídeo sobre ela, e a coluna de conteúdo conta só os vídeos e anúncios de exemplo desta rodada.'
const EXAMPLE_UNKNOWN_REWRITES: Record<string, Partial<Unknown>> = {
  'Vídeo brasileiro desta categoria: não achado nas páginas abertas': {
    item: 'Vídeo brasileiro real desta categoria: não achado nas páginas abertas',
  },
  'Quantos vídeos sobre esses assuntos já existem no TikTok': {
    searchedIn: 'as buscas de marca e da categoria desta rodada são de exemplo e não mostram o total',
  },
  'O que as pessoas comentam nos vídeos': {
    searchedIn: 'só alguns vídeos, sobre as marcas e da categoria, foram vistos por dentro, e são de exemplo',
  },
  'Criador de fora que fale de anotador de reunião com IA: o mais próximo é um vídeo sobre o gravador Plaud, sem o tamanho de quem postou':
    {
      item: 'Criador real de fora que fale de anotador de reunião com IA: o mais próximo é um vídeo sobre o gravador Plaud, sem o tamanho de quem postou',
      searchedIn: 'as buscas na web desta rodada; as contas que aparecem nas buscas do TikTok são de exemplo',
    },
}

const VERSION_TWO_UNKNOWN_REWRITES: Record<string, Partial<Unknown>> = {
  'Quantos vídeos sobre esses assuntos já existem no TikTok': {
    searchedIn: 'as buscas do TikTok não foram lidas nesta rodada',
  },
  'O que as pessoas comentam nos vídeos': { searchedIn: 'os vídeos do TikTok não foram vistos por dentro' },
}

const UNREAD_PROFILES_UNKNOWN_REWRITES: Record<string, Partial<Unknown>> = {
  'O que Otter, Fireflies, Fathom e MeetGeek postam no próprio perfil': {
    searchedIn: 'vagas, carreiras e portfólios',
  },
  'O que Otter, Fireflies, Fathom e MeetGeek publicam no TikTok, e com que resultado': {
    searchedIn: 'vagas, carreiras e portfólios nas páginas abertas',
  },
}

const READ_PROFILES_UNKNOWN_REWRITES: Record<string, Partial<Unknown>> = {
  'O que Otter, Fireflies, Fathom e MeetGeek fazem no TikTok': {
    item: 'O que a Fathom faz no TikTok',
    searchedIn: 'site da marca, vagas, carreiras, casos e portfólios',
  },
  'O que Otter, Fireflies, Fathom e MeetGeek postam no próprio perfil': {
    item: 'O que a Fathom posta no próprio perfil',
    searchedIn: 'site da marca, vagas, carreiras e portfólios',
  },
  'O que Otter, Fireflies, Fathom e MeetGeek publicam no TikTok, e com que resultado': {
    item: 'O que a Fathom publica no TikTok, e que resultado os posts das outras marcas trouxeram',
    searchedIn: 'site da marca, vagas, carreiras e portfólios; os perfis lidos mostram visualizações, não clientes',
  },
}

const THIRD_PARTY_VIDEOS_SENTENCE =
  'Li a página de 5 vídeos de outras pessoas sobre três concorrentes: 2 sobre a Otter, 2 sobre a Fireflies e 1 sobre a tl;dv, publicados entre 2023 e 2025. Foram achados por busca na web e não mostram com que frequência saem.'
const THIRD_PARTY_VIDEOS_UNKNOWN_REWRITES: Record<string, Partial<Unknown>> = {
  'Criador de fora que fale de anotador de reunião com IA: o mais próximo é um vídeo sobre o gravador Plaud, sem o tamanho de quem postou':
    {
      item: 'Quantos vídeos de outras pessoas saem por mês sobre cada marca',
      searchedIn: 'nenhuma busca de marca no TikTok foi salva nesta rodada',
    },
}

const BRAND_PROFILES: TiktokProfile[] = [
  {
    item: 1,
    owner: { brand: 'tl;dv' },
    account: TLDV_ACCOUNT,
    confirmation: TiktokAccountConfirmation.CONFIRMED,
    proofUrl: 'https://tldv.io/',
    followers: '149899',
    videoTotal: 1185,
  },
  {
    item: 2,
    owner: { brand: 'Otter.ai' },
    account: OTTER_ACCOUNT,
    confirmation: TiktokAccountConfirmation.UNCONFIRMED,
    followers: '1500',
    videoTotal: 5,
  },
  {
    item: 3,
    owner: { brand: 'MeetGeek' },
    account: MEETGEEK_ACCOUNT,
    confirmation: TiktokAccountConfirmation.CONFIRMED,
    proofUrl: 'https://meetgeek.ai/',
    followers: '29',
    videoTotal: 139,
  },
  {
    item: 4,
    owner: { brand: 'Tactiq' },
    account: TACTIQ_ACCOUNT,
    confirmation: TiktokAccountConfirmation.CONFIRMED,
    proofUrl: 'https://tactiq.io/',
    followers: '4114',
    videoTotal: 204,
  },
  {
    item: 5,
    owner: { brand: 'Fireflies.ai' },
    account: FIREFLIES_ACCOUNT,
    confirmation: TiktokAccountConfirmation.UNCONFIRMED,
    followers: '79',
    videoTotal: 27,
  },
  {
    item: 6,
    owner: { brand: 'Fathom' },
    confirmation: TiktokAccountConfirmation.NOT_FOUND,
    searchedIn: ['site da marca'],
  },
]

const EXAMPLE_BRAND_PROFILES: TiktokProfile[] = [
  {
    item: 1,
    owner: { brand: 'Marca A (exemplo)' },
    account: 'exemplo.marcaa',
    confirmation: TiktokAccountConfirmation.CONFIRMED,
    proofUrl: 'https://example.com/marca-a',
    followers: '12000',
    videoTotal: 300,
  },
  {
    item: 2,
    owner: { brand: 'Marca B (exemplo)' },
    account: 'exemplo.marcab',
    confirmation: TiktokAccountConfirmation.UNCONFIRMED,
    followers: '830',
  },
  {
    item: 3,
    owner: { brand: 'Marca C (exemplo)' },
    account: 'exemplo.marcac',
    confirmation: TiktokAccountConfirmation.CONFIRMED,
    proofUrl: 'https://example.com/marca-c',
    followers: '15',
    videoTotal: 0,
  },
  {
    item: 4,
    owner: { brand: 'Marca D (exemplo)' },
    account: 'exemplo.marcad',
    confirmation: TiktokAccountConfirmation.UNCONFIRMED,
    followers: '410',
    videoTotal: 4,
  },
]

const EXAMPLE_A_DAYS = [
  '2026-11-26',
  '2026-11-27',
  '2026-11-28',
  '2026-11-30',
  '2026-12-01',
  '2026-12-02',
  '2026-12-03',
  '2026-12-04',
  '2026-12-07',
  '2026-12-08',
  '2026-12-09',
  '2026-12-10',
  '2026-12-11',
  '2026-12-14',
  '2026-12-15',
  '2026-12-16',
  '2026-12-17',
  '2026-12-18',
  '2026-12-21',
  '2026-12-23',
]
const EXAMPLE_A_FORMATS = [
  { text: 'Demonstração na tela', count: 9 },
  { text: 'Esquete de escritório', count: 6 },
  { text: 'Relato de quem usa', count: 5 },
].flatMap(({ text, count }) => Array<string>(count).fill(text))
const EXAMPLE_A_POST_WITHOUT_VIEWS = 3
const EXAMPLE_A_POST_WITH_SHORT_VIEWS = 7
const EXAMPLE_B_DAYS = ['2026-12-02', '2026-12-09', '2026-12-15']
const EXAMPLE_D_TIMES = [
  '2026-12-03T12:00:00-03:00',
  '2026-12-10T12:00:00-03:00',
  '2026-12-20T12:00:00-03:00',
  '2026-12-24T00:05:00-03:00',
]
const UNCLASSIFIED = { missing: 'não classificado nesta leitura' }
const NOT_IN_PASTED_LINK = { missing: 'o link colado não traz este dado' }

export function keepAnnotatedThemes<Row extends { contentTheme: string | null }>(
  rows: Row[],
  annotated: Pick<TiktokAd, 'sheet'>[],
): Row[] {
  const annotatedThemes = annotated.map((entry) => entry.sheet.theme.text)

  return rows.map((row) =>
    row.contentTheme && annotatedThemes.includes(row.contentTheme) ? row : { ...row, contentTheme: null },
  )
}

function rewriteUnknowns(
  opening: TiktokChapterOpening | null,
  rewrites: Record<string, Partial<Unknown>>,
): TiktokChapterOpening | null {
  return (
    opening && {
      ...opening,
      unknowns: opening.unknowns.map((unknown) => ({ ...unknown, ...rewrites[unknown.item] })),
    }
  )
}

function buildQueries(round: TiktokRoundData): TiktokRoundData['queries'] {
  const profileQueries = PROFILE_QUERY_NUMBERS.map((number) => ({
    number,
    status: TiktokQueryStatus.DONE,
    reason: null,
  }))
  const themeQueries = round.queries
    .filter((query) => query.number >= FIRST_OLD_THEME_QUERY && query.number <= LAST_OLD_THEME_QUERY)
    .map((query) => ({ ...query, number: query.number + THEME_QUERY_SHIFT }))

  return [...profileQueries, ...themeQueries]
}

function buildContent(content: TiktokRoundData['content']): TiktokRoundData['content'] {
  const brazilThemes = content.themes[TiktokMarket.BRAZIL]
  const opening = content.opening && {
    ...content.opening,
    certaintyReason: content.opening.certaintyReason.replace(INVENTED_PARTS_SENTENCE, ''),
  }

  return {
    ...content,
    opening: rewriteUnknowns(opening, VERSION_TWO_UNKNOWN_REWRITES),
    ads: [],
    hashtags: { [TiktokMarket.BRAZIL]: [], [TiktokMarket.ABROAD]: [] },
    themes: {
      ...content.themes,
      [TiktokMarket.BRAZIL]: Array.isArray(brazilThemes)
        ? keepAnnotatedThemes(brazilThemes, []).map((theme) => ({
            ...theme,
            evidence:
              theme.evidence.origin === 'annotation'
                ? { ...theme.evidence, queryNumber: theme.evidence.queryNumber + THEME_QUERY_SHIFT }
                : theme.evidence,
          }))
        : brazilThemes,
    },
    readings: VERSION_TWO_READINGS,
  }
}

function buildSummary(summary: TiktokRoundData['summary']): TiktokRoundData['summary'] {
  return {
    ...summary,
    opening: summary.opening && {
      ...summary.opening,
      certaintyReason: summary.opening.certaintyReason.replace(
        'Nenhuma página do TikTok foi aberta.',
        SUMMARY_CERTAINTY_ENDING,
      ),
    },
  }
}

function nameCreatorSource(opening: TiktokChapterOpening | null): TiktokChapterOpening | null {
  const rewriteAnswer = (market: TiktokMarket, answer: string) =>
    answer.replace(CREATOR_SOURCE_REWRITES[market].sentence, CREATOR_SOURCE_REWRITES[market].rewrite)

  return (
    opening && {
      ...opening,
      answers: {
        [TiktokMarket.BRAZIL]: rewriteAnswer(TiktokMarket.BRAZIL, opening.answers[TiktokMarket.BRAZIL]),
        [TiktokMarket.ABROAD]: rewriteAnswer(TiktokMarket.ABROAD, opening.answers[TiktokMarket.ABROAD]),
      },
    }
  )
}

function buildVersionTwoRound(round: TiktokRoundData): TiktokRoundData {
  const { competitors, creators, opportunities, web } = round

  return {
    ...round,
    scriptVersion: 2,
    collectedAt: PAGES_COLLECTED_AT,
    queries: buildQueries(round),
    notCollected: NOT_COLLECTED,
    web: {
      ...web,
      notSearched: web.notSearched.map((entry) => ({ ...entry, ...NOT_SEARCHED_REWRITES[entry.item] })),
    },
    summary: buildSummary(round.summary),
    competitors: {
      ...competitors,
      opening: rewriteUnknowns(
        competitors.opening && {
          ...competitors.opening,
          certaintyReason: competitors.opening.certaintyReason.replace(
            'No TikTok, os resultados',
            'Nos casos publicados sobre o TikTok, os resultados',
          ),
        },
        VERSION_TWO_UNKNOWN_REWRITES,
      ),
      ads: [],
    },
    content: buildContent(round.content),
    creators: {
      ...creators,
      opening: nameCreatorSource(creators.opening),
      fromTool: [],
      searchedWords: [],
      foundInBrazil: 0,
    },
    opportunities: {
      ...opportunities,
      opening: rewriteUnknowns(
        opportunities.opening && { ...opportunities.opening, certaintyReason: OPPORTUNITIES_CERTAINTY_REASON },
        VERSION_TWO_UNKNOWN_REWRITES,
      ),
      crossReading: keepAnnotatedThemes(opportunities.crossReading, []),
      formats: [],
      creatorsToContact: [],
      tests: [],
    },
  }
}

function readVideoDay(videoId: string): string {
  const brasiliaSeconds = readTiktokVideoSeconds(videoId) - BRASILIA_OFFSET_SECONDS

  return new Date(brasiliaSeconds * 1000).toISOString().slice(0, 10)
}

function countDecemberPosts(posts: TiktokPost[], account: string): number {
  return posts.filter((post) => {
    const day = readVideoDay(post.videoId)

    return post.account === account && day >= DECEMBER_FIRST_DAY && day <= DECEMBER_LAST_READ_DAY
  }).length
}

function readLatestPostDay(posts: TiktokPost[], account: string): string {
  const days = posts.filter((post) => post.account === account).map((post) => readVideoDay(post.videoId))

  return days.sort()[days.length - 1].split('-').reverse().join('/')
}

function describeReadProfiles(posts: TiktokPost[]): string {
  const firefliesReadCount = posts.filter((post) => post.account === FIREFLIES_ACCOUNT).length
  const firefliesTotal = BRAND_PROFILES.find((profile) => profile.account === FIREFLIES_ACCOUNT)?.videoTotal

  return [
    'Na web, de Otter, Fireflies e Fathom só achei vaga que cita o TikTok, e da MeetGeek não achei nem caso nem vaga.',
    `Nos perfis lidos, a tl;dv postou ${countDecemberPosts(posts, TLDV_ACCOUNT)} vídeos de 1º a 23 de dezembro e a conta que parece ser da Otter (não confirmada), ${countDecemberPosts(posts, OTTER_ACCOUNT)}.`,
    `O post lido mais recente é de ${readLatestPostDay(posts, MEETGEEK_ACCOUNT)} na MeetGeek, de ${readLatestPostDay(posts, TACTIQ_ACCOUNT)} na Tactiq e de ${readLatestPostDay(posts, FIREFLIES_ACCOUNT)} na conta da Fireflies (não confirmada, ${firefliesReadCount} dos ${firefliesTotal} vídeos lidos).`,
    'A conta da Fathom não foi encontrada.',
  ].join(' ')
}

function buildReadCompetitors(
  competitors: TiktokRoundData['competitors'],
  posts: TiktokPost[],
): TiktokRoundData['competitors'] {
  const { opening } = competitors

  return {
    ...competitors,
    opening: rewriteUnknowns(
      opening && {
        ...opening,
        answers: {
          ...opening.answers,
          [TiktokMarket.ABROAD]: opening.answers[TiktokMarket.ABROAD].replace(
            WEB_ONLY_BRANDS_SENTENCE,
            describeReadProfiles(posts),
          ),
        },
      },
      READ_PROFILES_UNKNOWN_REWRITES,
    ),
    onTikTok: competitors.onTikTok.map((entry) =>
      entry.brand === 'Fathom' ? { ...entry, address: { missing: 'conta não encontrada' } } : entry,
    ),
  }
}

function buildProfileEvidence(item: number): TiktokConclusion['evidences'][number] {
  const { account } = BRAND_PROFILES[item - 1]

  return {
    origin: 'annotation',
    kind: TiktokStatementKind.FACT,
    tool: 'Página do perfil no TikTok',
    queryNumber: item,
    collectedAt: PAGES_COLLECTED_AT,
    url: `https://www.tiktok.com/@${account}`,
    example: false,
    chapterId: TiktokChapterId.COMPETITORS,
  }
}

function buildPostingConclusions(posts: TiktokPost[]): TiktokConclusion[] {
  return [
    {
      id: 'c-8',
      text: 'A tl;dv posta quase toda semana; MeetGeek e Tactiq estão paradas.',
      markets: [TiktokMarket.ABROAD],
      certainty: TiktokCertainty.MEDIUM,
      evidences: [1, 3, 4].map(buildProfileEvidence),
    },
    {
      id: 'c-9',
      text: `A conta que parece ser da Otter.ai (não confirmada) voltou a postar em dezembro, com ${countDecemberPosts(posts, OTTER_ACCOUNT)} vídeos; a tl;dv postou ${countDecemberPosts(posts, TLDV_ACCOUNT)} no mesmo período, de 1º a 23 de dezembro.`,
      markets: [TiktokMarket.ABROAD],
      certainty: TiktokCertainty.LOW,
      evidences: [2, 1].map(buildProfileEvidence),
    },
    {
      id: 'c-10',
      text: 'O maior vídeo entre os lidos é da Tactiq: 1,5 milhão de visualizações, publicado em 21/01/2024 e fixado no perfil. Um vídeo grande não mostra o que a conta costuma alcançar: a mediana dos vídeos lidos dela é 798,5.',
      markets: [TiktokMarket.ABROAD],
      certainty: TiktokCertainty.LOW,
      evidences: [4, 1, 2, 3, 5].map(buildProfileEvidence),
    },
    {
      id: 'c-11',
      text: 'Na tl;dv, os 7 vídeos lidos que falam de IA têm mediana de 11.300 visualizações, contra 2.089 dos outros 41. Na Tactiq foi o contrário: 622,5 contra 912,5. O assunto é hipótese pela legenda e não prova que falar de IA traz mais visualizações.',
      markets: [TiktokMarket.ABROAD],
      certainty: TiktokCertainty.LOW,
      evidences: [1, 4].map((item) => ({ ...buildProfileEvidence(item), kind: TiktokStatementKind.HYPOTHESIS })),
    },
  ]
}

function buildReadCreators(creators: TiktokRoundData['creators']): TiktokRoundData['creators'] {
  const opening = rewriteUnknowns(creators.opening, THIRD_PARTY_VIDEOS_UNKNOWN_REWRITES)

  return {
    ...creators,
    opening: opening && {
      ...opening,
      answers: {
        ...opening.answers,
        [TiktokMarket.ABROAD]: `${THIRD_PARTY_VIDEOS_SENTENCE} ${opening.answers[TiktokMarket.ABROAD]}`,
      },
    },
  }
}

export function buildPagesRound(round: TiktokRoundData): TiktokRoundData {
  const base = buildVersionTwoRound(round)
  const posts = JSON.parse(readFileSync(PAGES_POSTS_PATH, 'utf8')) as TiktokPost[]
  const keptConclusions = base.summary.conclusions.filter(
    (conclusion) => !DROPPED_CONCLUSION_IDS.includes(conclusion.id),
  )

  return {
    ...base,
    queries: base.queries.filter((query) => PROFILE_QUERY_NUMBERS.includes(query.number)),
    summary: {
      ...base.summary,
      opening: rewriteUnknowns(base.summary.opening, READ_PROFILES_UNKNOWN_REWRITES),
      conclusions: [...buildPostingConclusions(posts), ...keptConclusions],
    },
    competitors: buildReadCompetitors(base.competitors, posts),
    creators: buildReadCreators(base.creators),
    content: {
      ...base.content,
      opening: rewriteUnknowns(base.content.opening, READ_PROFILES_UNKNOWN_REWRITES),
      themes: { ...base.content.themes, [TiktokMarket.BRAZIL]: THEMES_NOT_COLLECTED },
      readings: {
        ...base.content.readings,
        [TiktokMarket.BRAZIL]: {
          ...base.content.readings[TiktokMarket.BRAZIL],
          suggests: BRAZIL_SUGGESTS_WITHOUT_THEMES,
        },
      },
    },
    tiktokPages: {
      pages: BRAND_PROFILES.filter((profile) => profile.account !== undefined).map((profile) => ({
        item: profile.item,
        source: TiktokPageSource.FILE,
        fileName: `perfil-${profile.account}.html`,
        readAt: PAGES_READ_AT,
      })),
      profiles: BRAND_PROFILES,
      posts,
      searches: [],
      insideVideos: [],
    },
  }
}

function buildExamplePost(input: {
  item: number
  time: string
  sequence: number
  details?: Partial<TiktokPost>
}): TiktokPost {
  const { item, time, sequence, details } = input
  const account = EXAMPLE_BRAND_PROFILES[item - 1].account as string
  const videoId = buildVideoId(time, sequence)

  return {
    videoId,
    account,
    kind: TiktokPostKind.VIDEO,
    url: `https://www.tiktok.com/@${account}/video/${videoId}`,
    seenIn: [item],
    views: String(900 + sequence * 130),
    viewsItem: item,
    caption: `Post de exemplo ${sequence}`,
    hashtags: ['exemplo'],
    pinned: false,
    theme: { kind: TiktokStatementKind.HYPOTHESIS, text: 'ata e resumo sem trabalho' },
    format: UNCLASSIFIED,
    hook: UNCLASSIFIED,
    language: { kind: TiktokStatementKind.HYPOTHESIS, text: 'português' },
    ...details,
  }
}

function buildExampleViews(index: number): Partial<TiktokPost> {
  if (index === EXAMPLE_A_POST_WITHOUT_VIEWS) {
    return { views: { missing: 'a página não mostrou o número' }, viewsItem: undefined }
  }

  return index === EXAMPLE_A_POST_WITH_SHORT_VIEWS ? { views: '137.2K' } : {}
}

function buildExamplePosts(): TiktokPost[] {
  const coveredOnlyRecentDays = EXAMPLE_A_DAYS.map((day, index) =>
    buildExamplePost({
      item: 1,
      time: `${day}T12:00:00-03:00`,
      sequence: index + 1,
      details: {
        format: { kind: TiktokStatementKind.HYPOTHESIS, text: EXAMPLE_A_FORMATS[index] },
        ...buildExampleViews(index),
      },
    }),
  )
  const pastedLinks = EXAMPLE_B_DAYS.map((day, index) =>
    buildExamplePost({
      item: 2,
      time: `${day}T12:00:00-03:00`,
      sequence: index + 1,
      details: {
        caption: NOT_IN_PASTED_LINK,
        hashtags: [],
        theme: NOT_IN_PASTED_LINK,
        format: NOT_IN_PASTED_LINK,
        hook: NOT_IN_PASTED_LINK,
        language: NOT_IN_PASTED_LINK,
      },
    }),
  )
  const fewAndRecent = EXAMPLE_D_TIMES.map((time, index) => buildExamplePost({ item: 4, time, sequence: index + 1 }))

  return [...coveredOnlyRecentDays, ...pastedLinks, ...fewAndRecent]
}

function rewriteExampleTexts(round: TiktokRoundData): TiktokRoundData {
  const { summary, competitors, content, creators, opportunities, web } = round
  const notSearchedItem = NOT_SEARCHED_REWRITES['Páginas do TikTok'].item

  return {
    ...round,
    notCollected: EXAMPLE_NOT_COLLECTED,
    web: {
      ...web,
      notSearched: web.notSearched.map((entry) =>
        entry.item === notSearchedItem ? { ...entry, item: EXAMPLE_NOT_SEARCHED_ITEM } : entry,
      ),
    },
    summary: {
      ...summary,
      opening: summary.opening && {
        ...summary.opening,
        certaintyReason: summary.opening.certaintyReason.replace(
          SUMMARY_CERTAINTY_ENDING,
          EXAMPLE_SUMMARY_CERTAINTY_ENDING,
        ),
      },
    },
    competitors: {
      ...competitors,
      opening: rewriteUnknowns(competitors.opening, UNREAD_PROFILES_UNKNOWN_REWRITES),
    },
    content: {
      ...content,
      opening: rewriteUnknowns(
        rewriteUnknowns(
          content.opening && {
            ...content.opening,
            answers: { ...content.opening.answers, [TiktokMarket.BRAZIL]: EXAMPLE_CONTENT_BRAZIL_ANSWER },
          },
          UNREAD_PROFILES_UNKNOWN_REWRITES,
        ),
        EXAMPLE_UNKNOWN_REWRITES,
      ),
      readings: {
        ...content.readings,
        [TiktokMarket.BRAZIL]: {
          ...content.readings[TiktokMarket.BRAZIL],
          cannotConclude: EXAMPLE_BRAZIL_CANNOT_CONCLUDE,
        },
        [TiktokMarket.ABROAD]: {
          ...content.readings[TiktokMarket.ABROAD],
          suggests: EXAMPLE_ABROAD_SUGGESTS,
        },
      },
    },
    creators: {
      ...creators,
      opening: rewriteUnknowns(
        creators.opening && {
          ...creators.opening,
          answers: {
            ...creators.opening.answers,
            [TiktokMarket.BRAZIL]: creators.opening.answers[TiktokMarket.BRAZIL].replace(
              NOBODY_FOUND_SENTENCE,
              EXAMPLE_NOBODY_FOUND_SENTENCE,
            ),
          },
        },
        EXAMPLE_UNKNOWN_REWRITES,
      ),
    },
    opportunities: {
      ...opportunities,
      opening: rewriteUnknowns(
        opportunities.opening && {
          ...opportunities.opening,
          answers: {
            ...opportunities.opening.answers,
            [TiktokMarket.BRAZIL]: opportunities.opening.answers[TiktokMarket.BRAZIL].replace(
              UNCOUNTED_VIDEOS_SENTENCE,
              EXAMPLE_COUNTED_VIDEOS_SENTENCE,
            ),
          },
          certaintyReason: EXAMPLE_OPPORTUNITIES_CERTAINTY_REASON,
        },
        EXAMPLE_UNKNOWN_REWRITES,
      ),
    },
  }
}

type AnnotatedSheet = Pick<TiktokAd, 'market' | 'sheet'>

function listAnnotatedSheets(ads: TiktokAd[], insideVideos: TiktokInsideVideo[]): AnnotatedSheet[] {
  const videoSheets = insideVideos.flatMap(({ country, sheet }) =>
    typeof country === 'string'
      ? [{ market: country === BRAZIL_COUNTRY ? TiktokMarket.BRAZIL : TiktokMarket.ABROAD, sheet }]
      : [],
  )

  return [...ads, ...videoSheets]
}

function crossAnnotatedThemes<Row extends { contentTheme: string | null }>(input: {
  rows: Row[]
  originalRows: Row[]
  annotated: AnnotatedSheet[]
  market: TiktokMarket
}): Row[] {
  const { rows, originalRows, annotated, market } = input
  const restored = rows.map((row, index) => ({ ...row, contentTheme: originalRows[index].contentTheme }))

  return keepAnnotatedThemes(
    restored,
    annotated.filter((entry) => entry.market === market),
  )
}

function addExampleAnnotations(input: {
  base: TiktokRoundData
  original: TiktokRoundData
  insideVideos: TiktokInsideVideo[]
}): Pick<TiktokRoundData, 'content' | 'opportunities'> {
  const { base, original, insideVideos } = input
  const ads = buildExampleAds(PAGES_COLLECTED_AT)
  const annotated = listAnnotatedSheets(ads, insideVideos)
  const brazilThemes = base.content.themes[TiktokMarket.BRAZIL]
  const originalThemes = original.content.themes[TiktokMarket.BRAZIL]
  const originalCrossReading = original.opportunities.crossReading

  return {
    content: {
      ...base.content,
      ads,
      themes: {
        ...base.content.themes,
        [TiktokMarket.BRAZIL]:
          Array.isArray(brazilThemes) && Array.isArray(originalThemes)
            ? crossAnnotatedThemes({
                rows: brazilThemes,
                originalRows: originalThemes,
                annotated,
                market: TiktokMarket.BRAZIL,
              })
            : brazilThemes,
      },
    },
    opportunities: {
      ...base.opportunities,
      crossReading: base.opportunities.crossReading.map(
        (row, index) =>
          crossAnnotatedThemes({
            rows: [row],
            originalRows: [originalCrossReading[index]],
            annotated,
            market: row.market,
          })[0],
      ),
    },
  }
}

export function buildPagesEdgeRound(round: TiktokRoundData): TiktokRoundData {
  const base = rewriteExampleTexts(buildVersionTwoRound(round))
  const searchPages = buildExampleSearchPages(PAGES_READ_AT)
  const categoryPages = buildExampleCategoryPages(PAGES_READ_AT)
  const creatorPages = buildExampleCreatorPages(PAGES_READ_AT)
  const profilePages = EXAMPLE_BRAND_PROFILES.map(({ item, account }) =>
    item === 2
      ? { item, source: TiktokPageSource.PASTED_LINKS, readAt: PAGES_READ_AT }
      : { item, source: TiktokPageSource.FILE, fileName: `perfil-${account}.html`, readAt: PAGES_READ_AT },
  )

  const insideVideos = [...searchPages.insideVideos, ...categoryPages.insideVideos]
  const exampleItems = EXAMPLE_BRAND_PROFILES.map((profile) => profile.item)
  const posts = [...buildExamplePosts(), ...searchPages.posts, ...categoryPages.posts, ...creatorPages.posts]
  const { content, opportunities } = addExampleAnnotations({ base, original: round, insideVideos })
  const suggestions = buildExampleSuggestions({
    ads: content.ads,
    posts,
    brandAccounts: EXAMPLE_BRAND_PROFILES.flatMap(({ account }) => account ?? []),
    metric: round.opportunities.tests[0].metric,
  })

  return {
    ...base,
    content,
    opportunities: { ...opportunities, ...suggestions },
    creators: { ...base.creators, fromTool: creatorPages.fromTool },
    queries: [
      ...base.queries.filter(
        (query) => !PROFILE_QUERY_NUMBERS.includes(query.number) || exampleItems.includes(query.number),
      ),
      ...searchPages.queries,
      ...categoryPages.queries,
      ...creatorPages.queries,
      ...buildExampleAdQueries(),
    ],
    tiktokPages: {
      pages: [...profilePages, ...searchPages.pages, ...categoryPages.pages, ...creatorPages.pages],
      profiles: [...EXAMPLE_BRAND_PROFILES, ...creatorPages.profiles],
      posts,
      searches: [...searchPages.searches, ...categoryPages.searches],
      insideVideos,
    },
  }
}
