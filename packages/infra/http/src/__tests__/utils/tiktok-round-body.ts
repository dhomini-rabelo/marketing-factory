import {
  TiktokAnnotationEvidence,
  TiktokBrandStatus,
  TiktokCallToAction,
  TiktokCertainty,
  TiktokChapterId,
  TiktokContentSheet,
  TiktokCustomerPointKind,
  TiktokEvidenceMarket,
  TiktokExpressionAuthor,
  TiktokGapMissing,
  TiktokMarket,
  TiktokMediaFormat,
  TiktokQuery,
  TiktokQueryStatus,
  TiktokRoundData,
  TiktokSpeaker,
  TiktokStatementKind,
  TiktokTestOrigin,
  TiktokTone,
  TiktokVideoGroup,
  TiktokVideoType,
  TiktokWebEvidence,
  TiktokYesNo,
  TiktokAccountConfirmation,
  TiktokBrandMentionAnswer,
  TiktokPageSource,
  TiktokPostKind,
  TiktokInsideVideo,
  TiktokPagesStudy,
  TiktokPost,
  TiktokProfile,
  TiktokSavedPage,
  TiktokVideoSearch,
} from '@domain/competitor-analysis'

const QUERY_TOTAL = 33
const PAGE_VIDEO_ID = '7720299344687205655'
const PAGE_BRAND = 'tl;dv'
const PAGE_ACCOUNT = 'tldv.io'
const PAGE_READ_AT = '2026-12-24T00:10:00-03:00'
const READ_AT = '2026-12-01'
const HELP_CENTER_URL = 'https://example.com/help-center'
const REVIEW_URL = 'https://example.com/review'
const STUDY_URL = 'https://example.com/study'
const VIDEO_URL = 'https://example.com/video'

function buildWebEvidence(url: string, statement: string): TiktokWebEvidence {
  return {
    origin: 'web',
    kind: TiktokStatementKind.FACT,
    statement,
    translation: null,
    sourceName: 'Central de ajuda',
    url,
    publishedAt: null,
    readAt: READ_AT,
    market: TiktokEvidenceMarket.BRAZIL,
    warnings: [],
  }
}

function buildAnnotationEvidence(): TiktokAnnotationEvidence {
  return {
    origin: 'annotation',
    kind: TiktokStatementKind.FACT,
    tool: 'Creative Center',
    queryNumber: 1,
    collectedAt: READ_AT,
    url: null,
    example: false,
  }
}

function buildContentSheet(): TiktokContentSheet {
  return {
    onScreenText: 'Sua ata pronta em um minuto',
    about: 'Resumo automático de reunião',
    theme: { kind: TiktokStatementKind.HYPOTHESIS, text: 'Produtividade' },
    pain: { kind: TiktokStatementKind.HYPOTHESIS, text: 'Anotar durante a reunião' },
    promise: { kind: TiktokStatementKind.HYPOTHESIS, text: 'Ata sem esforço' },
    mediaFormat: TiktokMediaFormat.VIDEO,
    videoType: TiktokVideoType.DEMONSTRATION,
    tone: TiktokTone.INFORMAL,
    humor: TiktokYesNo.NO,
    speaker: TiktokSpeaker.CREATOR,
    productEarly: TiktokYesNo.YES,
  }
}

export function buildTiktokQueries(total: number = QUERY_TOTAL): TiktokQuery[] {
  return Array.from({ length: total }, (_, offset) => ({
    number: offset + 1,
    status: TiktokQueryStatus.DONE,
    reason: null,
  }))
}

function buildTiktokSavedPage(overrides: Partial<TiktokSavedPage> = {}): TiktokSavedPage {
  return {
    item: 1,
    source: TiktokPageSource.FILE,
    fileName: 'tiktok-page.html',
    readAt: PAGE_READ_AT,
    ...overrides,
  }
}

function buildTiktokProfile(overrides: Partial<TiktokProfile> = {}): TiktokProfile {
  return {
    item: 1,
    owner: { brand: PAGE_BRAND },
    account: PAGE_ACCOUNT,
    confirmation: TiktokAccountConfirmation.CONFIRMED,
    proofUrl: 'https://tldv.io',
    followers: '12,3 mil',
    ...overrides,
  }
}

function buildTiktokPost(overrides: Partial<TiktokPost> = {}): TiktokPost {
  const post = {
    videoId: PAGE_VIDEO_ID,
    account: PAGE_ACCOUNT,
    kind: TiktokPostKind.VIDEO,
    seenIn: [1, 7, 25],
    views: '1,2 mil',
    viewsItem: 7,
    caption: 'Sua ata pronta em um minuto',
    hashtags: ['reuniao'],
    pinned: false,
    theme: { kind: TiktokStatementKind.HYPOTHESIS as const, text: 'Produtividade' },
    format: { kind: TiktokStatementKind.HYPOTHESIS as const, text: 'Demonstração' },
    hook: { kind: TiktokStatementKind.HYPOTHESIS as const, text: 'Pergunta direta' },
    language: { kind: TiktokStatementKind.HYPOTHESIS as const, text: 'Português' },
    brandMentions: [
      { brand: PAGE_BRAND, about: TiktokBrandMentionAnswer.YES, reason: 'Cita a marca' },
    ],
    ...overrides,
  }

  return {
    ...post,
    url: overrides.url ?? `https://www.tiktok.com/@${post.account}/${post.kind}/${post.videoId}`,
  }
}

export function buildTiktokVideoSearch(
  overrides: Partial<TiktokVideoSearch> = {},
): TiktokVideoSearch {
  return {
    item: 7,
    term: PAGE_BRAND,
    brand: PAGE_BRAND,
    videoIds: [PAGE_VIDEO_ID],
    ...overrides,
  }
}

function buildTiktokInsideVideo(
  overrides: Partial<TiktokInsideVideo> = {},
): TiktokInsideVideo {
  return {
    item: 25,
    videoId: PAGE_VIDEO_ID,
    country: 'BR',
    paidLabelSeen: false,
    sheet: buildContentSheet(),
    opening: 'Ainda anotando à mão?',
    callToAction: TiktokCallToAction.FREE_TRIAL,
    likes: '120',
    saves: '15',
    comments: '8',
    commentQuestions: ['Funciona em português?'],
    ...overrides,
  }
}

export function buildTiktokPages(overrides: Partial<TiktokPagesStudy> = {}): TiktokPagesStudy {
  return {
    pages: [1, 7, 25].map((item) => buildTiktokSavedPage({ item })),
    profiles: [buildTiktokProfile()],
    posts: [buildTiktokPost()],
    searches: [buildTiktokVideoSearch()],
    insideVideos: [buildTiktokInsideVideo()],
    ...overrides,
  }
}

export function buildTiktokRoundBody(overrides: Partial<TiktokRoundData> = {}): TiktokRoundData {
  const helpCenter = () => buildWebEvidence(HELP_CENTER_URL, 'A central de ajuda descreve a ata')
  const review = () => buildWebEvidence(REVIEW_URL, 'Perco o fio da conversa quando anoto')
  const claim = (text: string) => ({ text, evidences: [helpCenter()] })

  return {
    collectedAt: READ_AT,
    queries: buildTiktokQueries(),
    notCollected: [],
    web: {
      pages: [HELP_CENTER_URL, REVIEW_URL, STUDY_URL, VIDEO_URL].map((url) => ({
        url,
        competitor: null,
        opened: true,
      })),
      searches: [{ text: 'ata de reunião automática', competitor: null }],
      notSearched: [],
    },
    summary: {
      opening: null,
      conclusions: [
        {
          id: 'conclusion-1',
          text: 'Quem faz reunião quer parar de anotar',
          markets: [TiktokMarket.BRAZIL],
          certainty: TiktokCertainty.MEDIUM,
          evidences: [
            { ...helpCenter(), chapterId: TiktokChapterId.MARKET },
            { ...review(), chapterId: TiktokChapterId.CUSTOMERS },
          ],
        },
      ],
      explanation: 'Só uma conclusão se sustentou com as fontes abertas',
    },
    market: { opening: null, usage: [], sizes: [], alternatives: [], rules: [] },
    customers: {
      opening: null,
      points: [
        {
          kind: TiktokCustomerPointKind.COMPLAINT,
          market: TiktokMarket.BRAZIL,
          summary: 'Anotar atrapalha a conversa',
          brandsSeen: null,
          quotes: [{ ...review(), product: 'Planilha' }],
        },
      ],
      vocabulary: [
        {
          expression: 'fazer a ata',
          market: TiktokMarket.BRAZIL,
          usedBy: TiktokExpressionAuthor.CUSTOMER,
          reveals: 'A ata é vista como tarefa',
          evidence: review(),
        },
      ],
      blockers: [review()],
    },
    competitors: {
      opening: null,
      sheets: [],
      onTikTok: [
        {
          brand: 'tl;dv',
          status: TiktokBrandStatus.PUBLISHED_CASE,
          address: 'https://example.com/tldv',
          whatItDoes: 'Publica demonstrações curtas',
          numbers: null,
          declaredBy: null,
          searchedIn: 'Busca da web',
          evidences: [helpCenter()],
        },
      ],
      ads: [
        {
          id: 'competitor-ad-1',
          advertiser: 'tl;dv',
          opening: 'Ainda anotando à mão?',
          callToAction: TiktokCallToAction.FREE_TRIAL,
          sheet: buildContentSheet(),
          evidence: buildAnnotationEvidence(),
        },
      ],
      promises: [],
      brazil: [],
      criticisms: [],
    },
    channel: { opening: null, reach: [], trending: [], cases: [], measures: [] },
    content: {
      opening: null,
      describedVideos: [
        {
          id: 'video-1',
          account: 'criadora.produtiva',
          brand: null,
          market: TiktokEvidenceMarket.BRAZIL,
          group: TiktokVideoGroup.WORK,
          opening: 'O que eu faço depois da reunião',
          openingKind: null,
          scene: null,
          format: 'Tela gravada',
          whoAppears: null,
          duration: null,
          numbers: null,
          declaredBy: null,
          paid: null,
          banned: null,
          evidence: buildWebEvidence(VIDEO_URL, 'O vídeo mostra a tela do resumo'),
        },
      ],
      themes: { brazil: { missing: 'Nenhum tema separado por país' }, abroad: [] },
      ads: [
        {
          id: 'ad-1',
          market: TiktokMarket.BRAZIL,
          advertiser: 'Exemplo',
          opening: 'Reunião sem anotação',
          callToAction: TiktokCallToAction.LEARN_MORE,
          likes: '1.200',
          clickRank: { missing: 'A ferramenta não mostrou' },
          sheet: buildContentSheet(),
          evidence: buildAnnotationEvidence(),
        },
      ],
      hashtags: { brazil: [], abroad: [] },
      studies: [
        {
          measured: 'Retenção por formato',
          numbers: '12% a mais nos vídeos com tela',
          sample: '500 vídeos',
          country: 'Estados Unidos',
          period: '2026',
          sourceName: 'Instituto de exemplo',
          url: STUDY_URL,
          sellsRelated: 'Não',
          readAt: READ_AT,
          reused: false,
          offline: false,
        },
      ],
      studyWarnings: [],
      readings: {
        brazil: { suggests: 'Mostrar a tela', cannotConclude: 'Que venda mais' },
        abroad: { suggests: 'Abrir pela dor', cannotConclude: 'Que valha para o Brasil' },
      },
    },
    creators: {
      opening: null,
      fromTool: [
        {
          handle: 'criadora.produtiva',
          market: TiktokMarket.BRAZIL,
          country: 'Brasil',
          followers: '40 mil',
          views: '12 mil',
          type: 'Produtividade',
          sponsored: 'Sim',
          reason: 'Fala de reunião',
          video: {
            id: 'creator-video-1',
            opening: 'Minha rotina de reuniões',
            callToAction: TiktokCallToAction.NONE,
            views: '15 mil',
            sheet: buildContentSheet(),
            evidence: buildAnnotationEvidence(),
          },
          evidence: buildAnnotationEvidence(),
        },
      ],
      real: [
        {
          handle: 'rotina.remota',
          market: TiktokMarket.BRAZIL,
          niche: 'Trabalho remoto',
          size: '20 mil seguidores',
          sizeDate: READ_AT,
          brands: null,
          missing: [],
          confirmed: true,
          evidence: helpCenter(),
        },
      ],
      cited: [],
      webMentions: [],
      payments: [],
      searchedWords: ['ata de reunião'],
      foundInBrazil: 1,
    },
    opportunities: {
      opening: null,
      crossReading: [
        {
          id: 'cross-1',
          pain: 'Anotar atrapalha a conversa',
          market: TiktokMarket.BRAZIL,
          customers: claim('Reclamam de anotar'),
          promisedBy: claim('Prometem a ata pronta'),
          criticized: claim('Criticam a transcrição em português'),
          contentTheme: null,
          suggests: 'Mostrar a ata saindo sozinha',
          doesNotProve: 'Que paguem por isso',
        },
      ],
      gaps: [
        {
          id: 'gap-1',
          crossReadingId: 'cross-1',
          title: 'Ata em português',
          pain: 'A transcrição erra',
          missing: TiktokGapMissing.CONTENT,
          searchedIn: 'Busca da web',
          wouldConfirm: 'Cinco entrevistas',
          whoCanCheck: 'O fundador',
        },
      ],
      formats: [
        {
          title: 'Tela gravada',
          reason: 'Mostra o produto',
          proof: 'Visto no anúncio',
          conclusionId: 'conclusion-1',
          evidence: buildAnnotationEvidence(),
        },
      ],
      creatorsToContact: [
        {
          title: 'criadora.produtiva',
          reason: 'Fala de reunião',
          proof: 'Visto na ferramenta',
          conclusionId: 'conclusion-1',
          evidence: buildAnnotationEvidence(),
        },
      ],
      tests: [
        {
          title: 'Ata sem anotar',
          formatTitle: 'Tela gravada',
          format: 'Tela gravada',
          theme: 'Fim da reunião',
          tone: TiktokTone.INFORMAL,
          openingExample: 'Saí da reunião e a ata já estava pronta',
          inspiredByIds: ['ad-1'],
          publications: 3,
          metric: 'Visualizações em sete dias',
          unknown: 'Se o público é o comprador',
          from: { type: TiktokTestOrigin.PAIN, id: 'cross-1' },
          accountHistory: null,
          evidence: buildAnnotationEvidence(),
        },
      ],
    },
    ...(overrides.scriptVersion === 2 ? { tiktokPages: buildTiktokPages() } : {}),
    ...overrides,
  }
}
