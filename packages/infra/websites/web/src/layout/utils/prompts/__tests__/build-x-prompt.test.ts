import { describe, expect, it } from 'vitest'
import {
  XMissingReason,
  XRoundStatus,
  XStage,
  XStageStatus,
  XTool,
  type XRoundSummary,
} from '@/api/models/x'
import {
  buildXContinuePrompt,
  buildXFinishPilotPrompt,
  buildXStartPrompt,
  chooseXPrompt,
  XPromptKind,
} from '@/layout/utils/prompts/build-x-prompt'

const PROJECT_ID = '3f1c2a9e-7b4d-4e0a-9d51-0c6a8e2b7f14'
const API_URL = 'http://127.0.0.1:7341'
const PROJECT_URL = `${API_URL}/projects/${PROJECT_ID}`
const ROUNDS_URL = `${PROJECT_URL}/channels/x/rounds`
const ROUND_ID = '9a7e5c31-2b6f-4d08-8c14-5e3a1f7d0b92'
const ABANDONED_ID = '5b0d8f24-1c3a-4e77-a6b9-2f4e8d1c0a35'

const ADDRESS = { projectId: PROJECT_ID, apiUrl: API_URL }

const START_PILOT = buildXStartPrompt({ ...ADDRESS, pilot: true, replacedRoundId: null })
const START_FULL = buildXStartPrompt({ ...ADDRESS, pilot: false, replacedRoundId: null })
const REPLACE_PILOT = buildXStartPrompt({ ...ADDRESS, pilot: true, replacedRoundId: ABANDONED_ID })
const REPLACE_FULL = buildXStartPrompt({ ...ADDRESS, pilot: false, replacedRoundId: ABANDONED_ID })
const FINISH_PILOT = buildXFinishPilotPrompt({ ...ADDRESS, roundId: ROUND_ID })
const CONTINUE = buildXContinuePrompt({ ...ADDRESS, roundId: ROUND_ID })

const EVERY_PROMPT = [
  START_PILOT,
  START_FULL,
  REPLACE_PILOT,
  REPLACE_FULL,
  FINISH_PILOT,
  CONTINUE,
]

const PILOT_PROMPTS = [START_PILOT, REPLACE_PILOT, FINISH_PILOT]

const WHOLE_ROUND_PROMPTS = [START_FULL, CONTINUE]

const COMMON_TITLES = [
  '## Modo de leitura',
  '## Antes de começar',
  '## Ritmo',
  '## Quando parar na hora',
  '## Conferir o app',
  '## Retomar',
  '## Gravar',
  '## Regras dos dados',
  '## Como buscar',
]

const PASSES_TITLE = '## Ordem das passadas'

const COMPETITOR_TITLES = [
  '## Concorrente, etapa por etapa',
  '## Formato: PUT {round}/competitors/{nome}',
]

const OTHER_DOCUMENT_TITLES = ['## Categoria', '## Criadores', '## Síntese']

const PILOT_END_TITLE = '## Fim do piloto'

function sectionTitles(prompt: string): string[] {
  return prompt.split('\n').filter((line) => line.startsWith('## '))
}

function expectedTitles(titles: string[], roundUrl: string): string[] {
  return ['## O que fazer agora', ...titles.map((title) => title.replace('{round}', roundUrl))]
}

function expectSectionsInOrder(prompt: string, titles: string[]): void {
  const found = sectionTitles(prompt)

  expect(found).toHaveLength(titles.length)
  titles.forEach((title, index) => {
    expect(found[index].startsWith(title)).toBe(true)
  })
}

const WHOLE_ROUND_TITLES = [
  ...COMMON_TITLES,
  PASSES_TITLE,
  ...COMPETITOR_TITLES,
  ...OTHER_DOCUMENT_TITLES,
]

function sectionOf(prompt: string, title: string): string {
  const [, afterTitle = ''] = prompt.split(`\n${title}`)

  return afterTitle.split('\n## ')[0]
}

function expectInOrder(text: string, excerpts: string[]): void {
  const positions = excerpts.map((excerpt) => text.indexOf(excerpt))

  expect(positions).not.toContain(-1)
  expect(positions).toEqual([...positions].sort((first, second) => first - second))
}

function buildRound({
  id = ROUND_ID,
  tool = XTool.GROK_BOT,
  status = XRoundStatus.PARTIAL,
  startedAt = '2026-12-26T09:00:00-03:00',
  missing = [] as string[],
  staleSynthesis = false,
  reputation = XStageStatus.DONE,
  people = XStageStatus.INTERRUPTED,
} = {}): XRoundSummary {
  return {
    id,
    tool,
    note: null,
    status,
    startedAt,
    createdAt: startedAt,
    period: { start: '2025-12-26', end: '2026-12-26', quarters: [] },
    expectedCompetitors: [
      { name: 'tl;dv', normalizedName: 'tl;dv' },
      { name: 'Fathom', normalizedName: 'fathom' },
    ],
    expectedCompetitorsCount: 2,
    savedCompetitorsCount: 2 - missing.length,
    signalTopics: [],
    missing: {
      competitors: missing.map((name) => ({
        name,
        reason: XMissingReason.PARTIAL,
        stages: {
          [XStage.RECENT]: XStageStatus.DONE,
          [XStage.BEST]: XStageStatus.DONE,
          [XStage.INSIDE]: XStageStatus.DONE,
          [XStage.CONVERSATIONS]: XStageStatus.DONE,
          [XStage.MENTIONS]: XStageStatus.DONE,
          [XStage.REPUTATION]: reputation,
          [XStage.PEOPLE]: people,
        },
      })),
      creators: null,
      category: null,
      synthesis: null,
    },
    staleSynthesis,
  }
}

describe('chooseXPrompt', () => {
  it.each([false, true])('starts with the pilot without any round (startNew %s)', (startNew) => {
    expect(chooseXPrompt([], { startNew })).toEqual({
      kind: XPromptKind.START,
      pilot: true,
      replacedRoundId: null,
    })
  })

  it('replaces a partial round when a new collection is asked for, keeping the pilot', () => {
    const round = buildRound({ missing: ['tl;dv', 'Fathom'] })

    expect(chooseXPrompt([round], { startNew: true })).toEqual({
      kind: XPromptKind.START,
      pilot: true,
      replacedRoundId: ROUND_ID,
    })
  })

  it('replaces a partial round without the pilot when the pilot is already done', () => {
    const round = buildRound({ missing: ['Fathom'] })

    expect(chooseXPrompt([round], { startNew: true })).toEqual({
      kind: XPromptKind.START,
      pilot: false,
      replacedRoundId: ROUND_ID,
    })
  })

  it.each([false, true])('starts a full round after a complete one (startNew %s)', (startNew) => {
    const round = buildRound({ status: XRoundStatus.COMPLETE })

    expect(chooseXPrompt([round], { startNew })).toEqual({
      kind: XPromptKind.START,
      pilot: false,
      replacedRoundId: null,
    })
  })

  it('finishes the pilot when the first competitor is still missing', () => {
    const round = buildRound({ missing: ['tl;dv', 'Fathom'] })

    expect(chooseXPrompt([round], { startNew: false })).toEqual({
      kind: XPromptKind.FINISH_PILOT,
      roundId: ROUND_ID,
    })
  })

  it('finishes a pilot that still lacks the reputation and the people stages', () => {
    const round = buildRound({
      missing: ['tl;dv', 'Fathom'],
      reputation: XStageStatus.NOT_STARTED,
      people: XStageStatus.NOT_STARTED,
    })

    expect(chooseXPrompt([round], { startNew: false })).toEqual({
      kind: XPromptKind.FINISH_PILOT,
      roundId: ROUND_ID,
    })
  })

  it('continues the round when the pilot is done', () => {
    const round = buildRound({ missing: ['Fathom'] })

    expect(chooseXPrompt([round], { startNew: false })).toEqual({
      kind: XPromptKind.CONTINUE,
      roundId: ROUND_ID,
    })
  })

  it('continues a complete round whose synthesis is stale', () => {
    const round = buildRound({ status: XRoundStatus.COMPLETE, staleSynthesis: true })

    expect(chooseXPrompt([round], { startNew: false })).toEqual({
      kind: XPromptKind.CONTINUE,
      roundId: ROUND_ID,
    })
  })

  it.each([XTool.EXAMPLE, XTool.CLAUDE_CODE])('ignores a %s round', (tool) => {
    const round = buildRound({ tool, status: XRoundStatus.COMPLETE })

    expect(chooseXPrompt([round], { startNew: false })).toEqual({
      kind: XPromptKind.START,
      pilot: true,
      replacedRoundId: null,
    })
  })

  const olderRound = { id: ABANDONED_ID, startedAt: '2026-12-25T09:00:00-03:00' }
  const newerRound = buildRound({ missing: ['tl;dv', 'Fathom'] })

  it('continues the newest round when the pilot was done in an earlier one', () => {
    const rounds = [buildRound({ ...olderRound, missing: ['Fathom'] }), newerRound]

    expect(chooseXPrompt(rounds, { startNew: false })).toEqual({
      kind: XPromptKind.CONTINUE,
      roundId: ROUND_ID,
    })
  })

  it('finishes the pilot when the earlier round was abandoned before it', () => {
    const rounds = [buildRound({ ...olderRound, missing: ['tl;dv', 'Fathom'] }), newerRound]

    expect(chooseXPrompt(rounds, { startNew: false })).toEqual({
      kind: XPromptKind.FINISH_PILOT,
      roundId: ROUND_ID,
    })
  })

  it('picks the newest round by instant, not by the written text', () => {
    const earlier = buildRound({
      id: ABANDONED_ID,
      startedAt: '2026-12-26T10:00:00+02:00',
      missing: ['Fathom'],
    })
    const later = buildRound({ startedAt: '2026-12-26T06:00:00-03:00', missing: ['Fathom'] })

    expect(chooseXPrompt([earlier, later], { startNew: false })).toEqual({
      kind: XPromptKind.CONTINUE,
      roundId: ROUND_ID,
    })
  })
})

describe('X prompts', () => {
  const newRoundUrl = `${ROUNDS_URL}/ID`
  const roundUrl = `${ROUNDS_URL}/${ROUND_ID}`

  it('start with the pilot joins its blocks in order', () => {
    expectSectionsInOrder(
      START_PILOT,
      expectedTitles([...COMMON_TITLES, ...COMPETITOR_TITLES, PILOT_END_TITLE], newRoundUrl),
    )
  })

  it('start without the pilot joins its blocks in order', () => {
    expectSectionsInOrder(START_FULL, expectedTitles(WHOLE_ROUND_TITLES, newRoundUrl))
  })

  it('finish of the pilot joins its blocks in order', () => {
    expectSectionsInOrder(
      FINISH_PILOT,
      expectedTitles([...COMMON_TITLES, ...COMPETITOR_TITLES, PILOT_END_TITLE], roundUrl),
    )
  })

  it('continue joins its blocks in order', () => {
    expectSectionsInOrder(CONTINUE, expectedTitles(WHOLE_ROUND_TITLES, roundUrl))
  })

  it.each(PILOT_PROMPTS)(
    'keeps the passes, creators, category and synthesis out of a pilot prompt',
    (prompt) => {
      expect(prompt).not.toContain(PASSES_TITLE)
      expect(prompt).not.toContain('## Criadores')
      expect(prompt).not.toContain('## Categoria')
      expect(prompt).not.toContain('## Síntese')
      expect(prompt).not.toContain('/synthesis')
    },
  )

  it('tells that a searched quarter needs the query and the method', () => {
    expect(START_PILOT).toContain('query e method são obrigatórios em done e confirmed_empty')
  })

  it('does not use a semester, a word only the creators define, in the competitor reading', () => {
    expect(START_PILOT).not.toContain('semestre')
  })

  it('tells that the number of each stage is its ceiling of seen posts', () => {
    expect(START_PILOT).toContain('O número em cada etapa é o teto de posts vistos nela')
  })

  it('leaves no mark to be replaced', () => {
    EVERY_PROMPT.forEach((prompt) => {
      expect(prompt).not.toMatch(/\{(PROJETO|RODADAS|RODADA|ABANDONADA)\}/)
    })
  })

  it('writes every saving address under the given API address', () => {
    EVERY_PROMPT.forEach((prompt) => {
      const addresses = [...prompt.matchAll(/\b(?:PUT|POST) (?!com )(\S+)/g)].map(
        ([, address]) => address,
      )

      expect(addresses.length).toBeGreaterThan(0)
      addresses.forEach((address) => {
        expect(address.startsWith(`${ROUNDS_URL}`)).toBe(true)
      })
    })
  })

  it('asks to open the round at the rounds address and explains the ID', () => {
    expect(START_PILOT).toContain(`POST ${ROUNDS_URL} com {"tool": "${XTool.GROK_BOT}"`)
    expect(START_PILOT).toContain('use-o onde estiver escrito ID')
    expect(START_FULL).toContain(`PUT ${ROUNDS_URL}/ID/synthesis`)
  })

  it.each([FINISH_PILOT, CONTINUE])('works on the open round', (prompt) => {
    expect(prompt).toContain(`A rodada já está aberta: ${ROUNDS_URL}/${ROUND_ID}. Não abra outra.`)
    expect(prompt).not.toContain(`POST ${ROUNDS_URL}`)
  })

  it.each([
    { plain: START_PILOT, replaced: REPLACE_PILOT },
    { plain: START_FULL, replaced: REPLACE_FULL },
  ])('swaps only the first step when a partial round is abandoned', ({ plain, replaced }) => {
    const step = `1. Siga "Conferir o app". Eu decidi deixar de lado a rodada parcial ${ABANDONED_ID}: abra outra, sem continuar, mudar nem apagar aquela. Se a rodada "grok-bot" mais nova de ${ROUNDS_URL} não for essa, não abra outra: pare e peça que eu copie o prompt de novo.`
    const plainLines = plain.split('\n')
    const replacedLines = replaced.split('\n')
    const changed = replacedLines.filter((line, index) => line !== plainLines[index])

    expect(replacedLines).toHaveLength(plainLines.length)
    expect(changed).toEqual([step])
  })

  it.each([
    '(até 555 posts)',
    'recent (40)',
    'mentions (60)',
    'reputation (140)',
    'people (195)',
    'best (60)',
    'inside (18)',
    'conversations (42)',
    '## Categoria (até 160 posts)',
    '## Criadores (até 328 posts)',
    'posts (até 70: 30 recent, 24 search, 1 pinned, 15 reply)',
    'signals (até 222: 72 reply e 150 mention)',
    'mentions (até 150)',
    'mentionSearches (até 8)',
    'events* (até 12)',
    'representatives (até 10)',
    'posts de pessoa (até 16: 10 recent e 6 search)',
    'até 2 abertos por pessoa e 8 no total',
    'até 15 assuntos na rodada inteira',
    'signals (até 120',
    'posts (até 40)',
    'terms (até 15 por idioma)',
    'requests (até 40',
    'searches (até 16)',
    'creators (até 15)',
    'abra os 8 com mais interações',
    'conclusions (até 12)',
    'Até 2 por chapter',
    'publicQuotes (até 3)',
    'gaps (até 6)',
    'saturated (até 5)',
    'de 1 a 6 por item',
    '280 em quote, quotePt e nos textos de replyTo e brandResponse',
    '160 em speaker.evidence',
    '1.000 caracteres em post fechado da empresa, 2.500 em aberto; 600 em menção',
    '300 em whyItWorked de post de pessoa, firstScene',
    '400 em post de pessoa',
    'nas url de replyTo, itemUrl, brandResponse, evidenceUrls de events e posts de pessoa',
    'text "" e textPt, theme, opening, video e whyItWorked null',
    '200 em beats, cta, finalCta e offer',
    '120 em nomes',
    'themes (até 8)',
    'links (até 3)',
    'beats (2 a 6)',
    'evidenceUrls (1 a 3)',
    'summary* (3 a 5 em complete; 0 a 5 em partial ou sem conta)',
    'tools (1 a 10 nomes)',
    'signals (até 72)',
    'summary (até 5)',
    'approachNotes* (até 8)',
    'outOfFilter (até 5)',
  ])('states the limit "%s"', (limit) => {
    expect(START_FULL).toContain(limit)
  })

  it.each([
    `stages: {${Object.values(XStage).join(', ')}}, cada uma ${Object.values(XStageStatus).join('|')}`,
    'status: complete|partial',
    'status: found|not_found|unavailable',
    'handleSource?: official_site|x_search|user',
    'verification: none|blue|gold|grey|unknown',
    'method?: top_tab|latest_min_likes|advanced_form|profile_scroll',
    'status: done|confirmed_empty|unavailable|interrupted|not_started',
    'searchCheck: {status: passed|failed|not_possible',
    'source: recent|search|pinned|reply',
    'format: text|image|gif|video|poll|article|other',
    'opening*: situation|demo|announcement|number|opinion|question|other',
    'ctaType*: trial|guide|demo_request|reply|none|other',
    'destination?*: home|guide|trial|demo_request|pricing|other',
    'placement: post|first_reply',
    'watched: full|partial|not_watched',
    'origin: reply|mention',
    'kind*: question|complaint|objection|request|praise',
    'stance*: praise|criticism|comparison|neutral',
    'interest*: ad|affiliate|vendor|none_declared',
    'relation*: customer|former_customer|evaluating|unknown',
    'status: switched|threatens',
    'status: replied|none_public|not_checked|unavailable, by?: company|person',
    'kind: launch|incident|campaign|other',
    'purpose: handle|brand|comparison|complaint|switch|portuguese',
    'outcome?: found|confirmed_empty|operator_failed',
    'roleType?*: founder|executive|product|marketing|sales|other',
    'evidenceType: bio|affiliate_badge|company_post',
    'foundVia: read_posts|affiliates|people_search|mention|company_reply',
    'about*: company|product|market|other',
    'language: pt|en',
    'type*: ai_curator|educator|productivity|developer|founder|reviewer|sales_marketing|other',
    'approach*: tutorial|review|comparison|tool_list|news|demo|opinion|other',
    'disclosure: declared|not_declared|unclear',
    'origin creator_video',
    'origin: category',
    'kind: problem|recent_request',
    'chapter: mentions|people|posts|category|moments|creators|gaps',
    'certainty: high|medium|low',
    'strength: strong|medium|weak',
    '{kind: post|person_post|video|mention|category_post, url}',
    '{kind: signal, source: competitor|creators|category, competitor?, id}',
    '{kind: indicator, key}',
  ])('states the closed list "%s"', (list) => {
    expect(START_FULL).toContain(list)
  })

  it.each([
    'menos repost cujo original é anterior a recent.start: conte esse em limits.postsSeen e diga quantos em limits.notes',
    'oldestPostRead = data do post próprio mais antigo lido dentro desses 90 dias, sem fixado nem repost, nunca antes de start (não houve: null)',
    'reachedLimit = parou em 30 gravados ou 40 vistos',
    'wasInterrupted = parou antes dos 90 dias e do limite',
    'reachedLimit = parou nos 15 vistos',
    'os 3 posts de recent com mais interações, sem repost nem resposta e com data até o end do trimestre 4',
    'rolar o perfil (só serve para o trimestre que os 15 vistos alcançam)',
    'ou rolar o perfil não alcançou este (nunca confirmed_empty)',
  ])('states the reading rule "%s"', (rule) => {
    expect(START_FULL).toContain(rule)
  })

  it.each([
    'dos 30 dias até collectedAt',
    'Ao retomar a categoria, mantenha collectedAt',
    'Se houver corpo salvo desta rodada em ~/pesquisa-x/, ou se eu colar um na conversa, grave-o no app, confira com GET e apague o arquivo',
    'App fora do ar ou resposta 5xx',
    'sem acesso a arquivo, cole os dois na conversa',
    'comece n com as curtidas do menos forte dos posts do searchCheck (sem esse número, 10)',
    'vieram menos de 6 posts, corte n pela metade, dentro dos 15 vistos',
    'preencha theme em cada post (null só se nenhum servir)',
    'mentionedCompetitors: [nomes]',
    'rivals: [nomes]',
    'queries (até 4): [buscas feitas]',
    'productAppears?: true|false, productAtSecond?: número, captions?: true|false, person?: true|false (alguém aparece)',
    'hasAffiliateLink?: true|false',
    'valid = os vistos que servem, gravados ou não: em coverage, da conta, sem repost e na data; nas outras buscas, os que passam no filtro',
  ])('states what was left open "%s"', (rule) => {
    expect(START_FULL).toContain(rule)
  })

  it.each([
    'gerais, que sirvam a qualquer concorrente; o primeiro concorrente cria até 6',
    'post, menção, post de pessoa ou o perfil no X, nunca o site',
    '(trimestres 1 e 2, ou 3 e 4)',
    'handle, url e handleSource só podem ser null em not_found',
    'Em profile_scroll, query = endereço do perfil',
    'full ou partial pedem ao menos 2 beats; productAtSecond só com productAppears true',
    'vídeo hospedado fora do X',
    'disclosureEvidence é obrigatório em declared',
    'cada prova só com as chaves da sua forma',
    'by, date e url são obrigatórios em replied',
    'posts (até 40): {url, publishedAt, text, textPt, textTruncated, language, theme*,',
    'textPt, language e theme vão sempre no item, mesmo quando o valor é null',
    'com field = nome da lista, como "mentionSearches", ou "brandReplySearch"',
  ])('states what the API would refuse "%s"', (rule) => {
    expect(START_FULL).toContain(rule)
  })

  it.each([
    'Se o searchCheck falhar e recent tiver parado no limite antes de completar os 90 dias, refaça também o 4 por essa ordem, com 15 vistos, que saem do teto de inside',
  ])('redoes the newest quarter "%s"', (rule) => {
    expect(START_FULL).toContain(rule)
  })

  it.each([
    'collectionFormat precisa ser 2',
    'Se a chave não existir ou for menor que 2, pare',
    'Conta logada ou acesso direto?',
    'Só mude de modo se eu pedir',
    'Leia até 300 posts por dia, somando tudo, e pare ao chegar lá',
    'espere 8 s entre ações na página e 90 s entre etapas',
    'Não resolva o captcha',
    'não troque de modo, conta, navegador, rede ou endereço',
    'Resposta com erro nunca é busca vazia',
    'confirmed_empty',
    'operator_failed',
    'Não invente, não estime',
    'Não proponha pauta, roteiro, calendário, resposta nem ideia de conteúdo',
    '200 em query de mentionSearches, brandReplySearch, categoria e criadores',
    'só está feita se houver um segundo item done com o mesmo purpose',
    'nenhum post da conta pode ficar com isReply null',
  ])('tells every prompt "%s"', (rule) => {
    EVERY_PROMPT.forEach((prompt) => {
      expect(prompt).toContain(rule)
    })
  })

  it('never assumes the account is already logged in', () => {
    EVERY_PROMPT.forEach((prompt) => {
      expect(prompt).not.toContain('conta já logada')
    })
  })

  it('no longer asks for any field of an action plan', () => {
    EVERY_PROMPT.forEach((prompt) => {
      expect(prompt).not.toMatch(
        /\b(fitForUs|useForUs|forUs|agenda|scripts|toCheck|avoid|creatorsToContact|draftReply)\b/,
      )
    })
  })

  it.each(WHOLE_ROUND_PROMPTS)('keeps conversations out of the synthesis', (prompt) => {
    expect(sectionOf(prompt, '## Síntese')).toContain('/synthesis')
    expect(sectionOf(prompt, '## Síntese')).not.toContain('conversations')
  })

  it.each([START_PILOT, START_FULL, REPLACE_PILOT, REPLACE_FULL])(
    'checks the app and the reading mode before opening the round',
    (prompt) => {
      expectInOrder(sectionOf(prompt, '## O que fazer agora'), [
        'Conferir o app',
        'Modo de leitura',
        'POST',
      ])
    },
  )

  it.each([FINISH_PILOT, CONTINUE])(
    'checks the app and the reading mode before resuming',
    (prompt) => {
      expectInOrder(sectionOf(prompt, '## O que fazer agora'), [
        'Conferir o app',
        'Modo de leitura',
        'Retomar',
      ])
    },
  )

  it.each(PILOT_PROMPTS)('reads the pilot stages in the order of the passes', (prompt) => {
    expect(sectionOf(prompt, '## O que fazer agora')).toContain(
      'recent, mentions, reputation, people, best, inside, conversations',
    )
  })

  it('numbers the competitor stages in every prompt', () => {
    EVERY_PROMPT.forEach((prompt) => {
      expectInOrder(sectionOf(prompt, '## Concorrente'), [
        '\n1. recent (40)',
        '\n2. mentions (60)',
        '\n3. reputation (140)',
        '\n4. people (195)',
        '\n5. best (60)',
        '\n6. inside (18) e conversations (42)',
      ])
    })
  })

  it.each(WHOLE_ROUND_PROMPTS)('reads every company a pass at a time', (prompt) => {
    const passes = sectionOf(prompt, PASSES_TITLE).split('\n')
    const findPass = (start: string) => passes.find((line) => line.startsWith(start)) ?? ''

    expect(findPass('1. Passada 1')).toContain('recent, mentions, reputation e people')
    expect(findPass('2. Passada 2')).toContain('best, inside e conversations')
    expectInOrder(findPass('3. Passada 3'), ['categoria', 'criadores'])
  })

  it.each([
    {
      search: 'handle',
      logged: '"@{conta}" -from:{conta} since:{ini} until:{fim+1}',
      direct: '"@{conta}" -from:{conta} -is:retweet',
    },
    {
      search: 'brand',
      logged: '"{marca}" -from:{conta} since:{ini} until:{fim+1}',
      direct: '"{marca}" -from:{conta} -is:retweet',
    },
    {
      search: 'comparison',
      logged:
        '"{marca}" (vs OR alternative OR alternativa) -from:{conta} since:{ini} until:{fim+1}',
      direct: '"{marca}" (vs OR alternative OR alternativa) -from:{conta} -is:retweet',
    },
    {
      search: 'complaint',
      logged:
        '"{marca}" (support OR bug OR refund OR cancel OR privacy OR scam) -from:{conta} since:{ini} until:{fim+1}',
      direct:
        '"{marca}" (support OR bug OR refund OR cancel OR privacy OR scam) -from:{conta} -is:retweet',
    },
    {
      search: 'switch',
      logged:
        '"{marca}" ("switched from" OR "switched to" OR "instead of" OR "used to use" OR replaced) -from:{conta} since:{ini} until:{fim+1}',
      direct:
        '"{marca}" ("switched from" OR "switched to" OR "instead of" OR "used to use" OR replaced) -from:{conta} -is:retweet',
    },
    {
      search: 'portuguese',
      logged: '"{marca}" lang:pt -from:{conta} since:{ini} until:{fim+1}',
      direct: '"{marca}" lang:pt -from:{conta} -is:retweet',
    },
    {
      search: 'brandReplySearch',
      logged: 'from:{conta} filter:replies since:{ini} until:{fim+1}',
      direct: 'from:{conta} is:reply',
    },
    {
      search: 'best',
      logged: 'from:{conta} since:{start} until:{dia seguinte ao end}',
      direct: 'from:{conta} -is:retweet',
    },
    {
      search: 'person in sequence',
      logged: 'from:{pessoa} -filter:replies until:{hoje − 6 dias}',
      direct:
        'from:{pessoa} -is:reply -is:retweet, com início em period.start e fim em {hoje − 6 dias}',
    },
    {
      search: 'person best',
      logged: 'from:{pessoa} -filter:replies since:{ini} until:{fim+1}',
      direct: 'from:{pessoa} -is:reply -is:retweet',
    },
  ])('writes the $search search of both modes in every prompt', ({ logged, direct }) => {
    EVERY_PROMPT.forEach((prompt) => {
      expect(prompt).toContain(`Logada: ${logged}`)
      expect(prompt).toContain(`Direto: ${direct}`)
    })
  })

  it.each([
    {
      search: 'problem',
      logged: '"{problema}" lang:pt -filter:replies since:{ini} until:{fim+1}',
      direct: '"{problema}" lang:pt -is:reply -is:retweet',
    },
    {
      search: 'request in Portuguese',
      logged:
        '"{categoria}" (recomendam OR indicam OR "alguém usa") lang:pt since:{hoje − 30 dias}',
      direct: '"{categoria}" (recomendam OR indicam OR "alguém usa") lang:pt -is:retweet',
    },
    {
      search: 'request in English',
      logged:
        '"{categoria}" (recommend OR "looking for" OR "anyone use") lang:en since:{hoje − 30 dias}',
      direct: '"{categoria}" (recommend OR "looking for" OR "anyone use") lang:en -is:retweet',
    },
    {
      search: 'video',
      logged: '{termo} filter:videos (lang:pt OR lang:en) since:{ini} until:{fim+1}',
      direct: '{termo} has:videos (lang:pt OR lang:en) -is:retweet',
    },
  ])('writes the $search search of both modes for the whole round', ({ logged, direct }) => {
    WHOLE_ROUND_PROMPTS.forEach((prompt) => {
      expect(prompt).toContain(`Logada: ${logged}`)
      expect(prompt).toContain(`Direto: ${direct}`)
    })
  })

  it.each([
    '"{marca}" support, depois refund, depois cancel',
    '"{marca}" switched e "{marca}" replaced',
    '"{marca}" vs e "{marca}" alternative',
    '"{marca}" (reunião OR ferramenta)',
    'o termo em inglês sem lang:, descartando outros idiomas',
    'a aba Respostas do perfil; no acesso direto, from:{conta}',
    'a aba Posts do perfil, pulando respostas',
    'o termo sem o operador, ficando só com posts que têm vídeo',
    'se não chegar nela, reachedLimit true',
    'sem ele, descartando os posts da conta',
    'sem ele, descartando reposts',
  ])('gives every prompt the alternative "%s"', (alternative) => {
    EVERY_PROMPT.forEach((prompt) => {
      expect(prompt).toContain(alternative)
    })
  })
})
