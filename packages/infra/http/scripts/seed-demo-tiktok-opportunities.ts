import {
  type TiktokAd,
  TiktokBrandMentionAnswer,
  TiktokEvidence,
  TiktokMarket,
  type TiktokPost,
  TiktokTestOrigin,
  type TiktokTestSuggestion,
  TiktokTone,
  type TiktokOpportunitiesStudy,
} from '@domain/competitor-analysis'

const EXAMPLE_EVIDENCE: TiktokEvidence = { origin: 'example', statement: 'Sugestão inventada para mostrar a tela.' }

const DEMONSTRATION = 'Demonstração na tela'
const SPEAKING = 'Pessoa falando para a câmera'
const CAROUSEL = 'Carrossel de imagens'

const FORMATS = [
  {
    title: DEMONSTRATION,
    conclusionId: 'c-2',
    reason: 'Exemplo: mostra o resumo da reunião pronto, sem depender de quem apresenta.',
    proof: 'Exemplo: aparece em anúncio do Brasil e em post de marca.',
  },
  {
    title: SPEAKING,
    conclusionId: 'c-4',
    reason: 'Exemplo: quem usa conta a própria rotina de anotar reunião.',
    proof: 'Exemplo: aparece em vídeo de usuário que cita a marca.',
  },
  {
    title: CAROUSEL,
    conclusionId: 'c-3',
    reason: 'Exemplo: cada imagem mostra um passo para fazer a ata.',
    proof: 'Exemplo: aparece em post de marca.',
  },
]

const CREATORS = [
  {
    title: '@exemplo.criador1',
    conclusionId: 'c-4',
    reason: 'Exemplo: fala de ata e resumo de reunião com frequência.',
    proof: 'Exemplo: tem vídeos sobre a marca nas buscas salvas.',
  },
  {
    title: '@exemplo.criador2',
    conclusionId: 'c-4',
    reason: 'Exemplo: fala do robô na chamada para um público de fora.',
    proof: 'Exemplo: tem vídeo sobre a marca nas buscas salvas.',
  },
]

const TEST_DETAILS: Record<string, Pick<TiktokTestSuggestion, 'format' | 'openingExample' | 'unknown'>> = {
  [DEMONSTRATION]: {
    format: 'vídeo, tela gravada',
    openingExample: 'Olha a ata saindo pronta.',
    unknown: 'Se a tela sozinha prende quem ainda não conhece o produto.',
  },
  [SPEAKING]: {
    format: 'vídeo, pessoa falando',
    openingExample: 'Parei de anotar reunião. Olha o que mudou.',
    unknown: 'Se o relato funciona com alguém da empresa no lugar de um criador.',
  },
  [CAROUSEL]: {
    format: 'fotos em sequência',
    openingExample: 'A ata da sua reunião em poucos passos.',
    unknown: 'Se as fotos seguram a atenção até a última imagem.',
  },
}

export function buildExampleSuggestions(input: {
  ads: TiktokAd[]
  posts: TiktokPost[]
  brandAccounts: string[]
  metric: string
}): Pick<TiktokOpportunitiesStudy, 'formats' | 'creatorsToContact' | 'tests'> {
  const { ads, posts, brandAccounts, metric } = input
  const brandPosts = posts.filter((post) => brandAccounts.includes(post.account))
  const brazilAd = requireExample(
    ads.find((ad) => ad.market === TiktokMarket.BRAZIL),
    'ad of Brazil',
  )
  const demonstrationPost = requireExample(brandPosts[0], 'post of a brand')
  const carouselPost = requireExample(brandPosts[1], 'second post of a brand')
  const userPost = requireExample(
    posts.find(
      (post) =>
        !brandAccounts.includes(post.account) &&
        post.brandMentions?.some((mention) => mention.about === TiktokBrandMentionAnswer.YES),
    ),
    'post of a user about a brand',
  )
  const inspirations: Record<string, string[]> = {
    [DEMONSTRATION]: [brazilAd.id, demonstrationPost.videoId],
    [SPEAKING]: [userPost.videoId],
    [CAROUSEL]: [carouselPost.videoId],
  }

  return {
    formats: FORMATS.map((format) => ({ ...format, evidence: EXAMPLE_EVIDENCE })),
    creatorsToContact: CREATORS.map((creator) => ({ ...creator, evidence: EXAMPLE_EVIDENCE })),
    tests: FORMATS.map(({ title }) => ({
      ...TEST_DETAILS[title],
      title,
      formatTitle: title,
      theme: 'ata e resumo sem trabalho',
      tone: TiktokTone.INFORMAL,
      inspiredByIds: inspirations[title],
      publications: 3,
      metric,
      from: { type: TiktokTestOrigin.PAIN, id: 'x-4' },
      accountHistory: null,
      evidence: EXAMPLE_EVIDENCE,
    })),
  }
}

function requireExample<Item>(item: Item | undefined, description: string): Item {
  if (item === undefined) throw new Error(`No example ${description} for the suggestions of the pages with edges`)

  return item
}
