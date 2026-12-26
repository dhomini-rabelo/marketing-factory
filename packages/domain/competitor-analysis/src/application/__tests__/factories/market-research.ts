import type {
  HomeMarket,
  MarketClaim,
  MarketEvidence,
  MarketOpening,
  MarketResearchChapters,
} from '@domain/competitor-analysis/enterprise/entities/market-research'

export const BAKERY_COMPETITORS = ['Padaria Ribeiro', 'Forno do Bairro']

export const portugal: HomeMarket = { name: 'Portugal', language: 'pt-PT', currency: 'EUR' }

const evidence: MarketEvidence = {
  kind: 'page',
  text: 'Pão de fermentação lenta a 4,20 € o quilo',
  isLiteral: true,
  language: 'pt',
  translation: null,
  sourceName: 'Padaria Ribeiro',
  url: 'https://padaria.example.test/precos',
  method: null,
  publishedAt: null,
  readAt: '2026-12-20',
  market: 'home',
  isInterested: true,
  warnings: [],
}

const claim: MarketClaim = { text: 'Entrega pão quente de manhã', evidences: [evidence] }

const opening: MarketOpening = {
  question: 'Quem compra pão artesanal no bairro?',
  answers: { home: 'Famílias que passam antes do trabalho', abroad: 'Sem leitura de fora' },
  certainty: 'medium',
  certaintyReason: 'Poucas páginas lidas',
  unknowns: [],
}

export function makeMarketResearchChapters(): MarketResearchChapters {
  return structuredClone({
    summary: {
      opening,
      conclusions: [
        {
          id: 'c1',
          text: 'O preço aparece em quase toda página',
          markets: ['home'],
          certainty: 'medium',
          evidences: [{ ...evidence, chapterId: 'market' }],
        },
      ],
      crossReading: [],
      spaces: [],
      reading: { pagesOpened: 12, webSearches: 8, note: null, notCollected: [] },
    },
    market: { opening, usage: [], sizes: [], alternatives: [], rules: [] },
    customers: {
      opening,
      situations: [],
      goals: [],
      barriers: [],
      praises: [],
      stages: [],
      questions: [],
      vocabulary: [],
    },
    competitors: {
      opening,
      profiles: [
        {
          brand: 'Padaria Ribeiro',
          promise: claim,
          audience: claim,
          highlights: claim,
          proof: claim,
          callToAction: claim,
          changes: claim,
          difference: claim,
          pricing: claim,
        },
      ],
      promises: [],
      homePresence: [
        { brand: 'Forno do Bairro', site: claim, localPrice: claim, localLanguage: claim, localCustomer: claim },
      ],
      criticisms: [],
      otherBrands: [],
    },
  } satisfies MarketResearchChapters)
}
