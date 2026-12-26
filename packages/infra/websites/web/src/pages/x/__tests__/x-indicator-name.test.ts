import { describe, expect, it } from 'vitest'

import { nameXIndicator } from '../utils/x-indicator-name'
import {
  buildXCompanyDestination,
  X_CREATORS_DESTINATION,
  X_POSTS_DESTINATION,
} from '../utils/x-destination'
import { findXIndicatorDestination } from '../utils/x-indicator-tab'
import { buildIndicator } from './x-util-fixtures'

describe('nameXIndicator', () => {
  it.each([
    ['competitor/tl%3Bdv/followers', 'Seguidores · tl;dv'],
    ['competitor/Fathom/medianInteractions', 'Interações (mediana) · Fathom'],
    ['competitor/Fathom/mentions/stance/criticism', 'Menções com tom Crítica · Fathom'],
    ['competitor/Fathom/year/topInteractions', 'Melhor post em 12 meses · Fathom'],
    [
      'competitor/Fathom/year/opening/question/quarters',
      'Trimestres no topo · abertura Pergunta · Fathom',
    ],
    ['competitor/Fathom/group/theme/Pre%C3%A7o/yield', 'Rendimento · tema Preço · Fathom'],
    ['all/signals/topic/Pre%C3%A7o/share', 'Fatia dos sinais sobre Preço · todos os concorrentes'],
    ['category/signals/kind/complaint/count', 'Sinais do tipo Reclamação · categoria'],
    ['competitor/Fathom/signals/replyRate', 'Respostas da marca · Fathom'],
    ['creators/approach/tutorial/views', 'Visualizações (mediana) · Tutorial · criadores'],
    ['baseline/postsPerWeek/low', 'Régua de partida: Posts por semana, menor valor'],
    ['competitor/Fathom/mentions/interest/affiliate', 'Menções com afiliação declarada · Fathom'],
    ['competitor/Fathom/mentions/relation/former_customer', 'Menções de ex-clientes · Fathom'],
    [
      'competitor/Fathom/mentions/brandResponse/none_public',
      'Menções sem resposta pública · Fathom',
    ],
    ['competitor/Fathom/mentions/switch/threatens', 'Menções de quem ameaça trocar · Fathom'],
    ['competitor/Fathom/mentions/month/2026-05', 'Menções em 05/2026 · Fathom'],
    ['competitor/Fathom/mentions/group/complaints', 'Menções de queixa · Fathom'],
    [
      'competitor/Fathom/mentions/replyRate/complaints',
      'Queixas respondidas pela empresa, em percentual · Fathom',
    ],
    ['competitor/Fathom/people/active', 'Pessoas ativas · Fathom'],
    ['competitor/Fathom/people/ana/about/market', 'Posts de @ana sobre o mercado · Fathom'],
    ['competitor/Fathom/people/ana/postsPerWeek', 'Posts por semana de @ana · Fathom'],
    [
      'competitor/Fathom/people/ana/versusBrand/views',
      'Visualizações em relação à conta oficial de @ana · Fathom',
    ],
  ])('names %s in Portuguese', (key, name) => {
    expect(nameXIndicator(key)).toBe(name)
  })

  it('keeps an unknown key as it is', () => {
    expect(nameXIndicator('something/else')).toBe('something/else')
  })
})

describe('findXIndicatorDestination', () => {
  const indicators = Object.entries({
    'all/signals/topic/price/count': 2,
    'all/signals/topic/support/count': 0,
    'all/group/opening/question/posts': 3,
    'all/group/opening/story/posts': 0,
    'all/group/opening/story/bestPresence': 0,
    'competitor/Fathom/signals/topic/price/count': 0,
    'competitor/Fathom/signals/topic/support/count': 0,
    'competitor/Fathom/mentions/stance/praise': 1,
    'competitor/Fathom/mentions/stance/criticism': 0,
    'competitor/Otter/mentions/stance/praise': 0,
    'category/signals/topic/price/count': 1,
    'category/signals/topic/support/count': 0,
    'creators/signals/topic/price/count': 1,
    'creators/signals/topic/support/count': 0,
    'creators/approach/tutorial/videos': 2,
    'creators/approach/demo/videos': 0,
  }).map(([key, value]) => buildIndicator({ key, value }))
  const fathom = buildXCompanyDestination('Fathom')
  const published = buildXCompanyDestination('Fathom', 'published')

  it.each([
    ['competitor/tl%3Bdv/followers', buildXCompanyDestination('tl;dv')],
    ['competitor/Fathom/postsPerWeek', fathom],
    ['competitor/Fathom/medianViews', fathom],
    ['competitor/Fathom/year/topInteractions', published],
    ['competitor/Fathom/year/opening/question/quarters', published],
    ['competitor/Fathom/group/duration/short/yield', published],
    ['competitor/Fathom/people/active', buildXCompanyDestination('Fathom', 'people')],
    ['competitor/Fathom/mentions/stance/criticism', buildXCompanyDestination('Fathom', 'mentions')],
    ['competitor/Fathom/signals/replyRate', X_POSTS_DESTINATION],
    ['all/group/opening/question/yield', X_POSTS_DESTINATION],
    ['creators/approach/tutorial/views', X_CREATORS_DESTINATION],
    ['creators/volume/videos', X_CREATORS_DESTINATION],
    ['creators/signals/topic/price/count', X_CREATORS_DESTINATION],
  ])('leads %s to the place that shows the number', (key, destination) => {
    expect(findXIndicatorDestination(key, indicators)).toEqual(destination)
  })

  it.each([
    'competitor/Fathom/signals/topic/price/count',
    'all/signals/topic/price/count',
    'category/signals/topic/price/count',
    'baseline/postsPerWeek/low',
    'competitor/Fathom/signals/kind/complaint/count',
    'all/signals/kind/complaint/count',
    'category/signals/kind/complaint/count',
    'creators/signals/kind/complaint/count',
    'competitor/Fathom/signals/topic/price/share',
    'all/signals/topic/price/share',
    'category/signals/topic/price/share',
    'creators/signals/topic/price/share',
    'all/signals/replyRate',
    'all/signals/replyRate/price',
    'all/group/format/video/yield',
    'all/group/theme/price/yield',
    'all/group/opening/story/yield',
    'all/signals/topic/support/count',
    'competitor/Fathom/signals/topic/support/count',
    'competitor/Otter/mentions/stance/praise',
    'category/signals/topic/support/count',
    'creators/signals/topic/support/count',
    'creators/approach/demo/videos',
  ])('has nowhere to take %s', (key) => {
    expect(findXIndicatorDestination(key, indicators)).toBeNull()
  })
})
