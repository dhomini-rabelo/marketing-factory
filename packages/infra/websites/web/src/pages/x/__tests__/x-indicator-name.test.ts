import { describe, expect, it } from 'vitest'

import { nameXIndicator } from '../utils/x-indicator-name'
import { findXIndicatorTab } from '../utils/x-indicator-tab'
import { buildXCompetitorTab, X_CREATORS_TAB, X_OVERVIEW_TAB } from '../utils/x-tab'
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
  ])('names %s in Portuguese', (key, name) => {
    expect(nameXIndicator(key)).toBe(name)
  })

  it('keeps an unknown key as it is', () => {
    expect(nameXIndicator('something/else')).toBe('something/else')
  })
})

describe('findXIndicatorTab', () => {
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
  const fathom = buildXCompetitorTab('Fathom')

  it.each([
    ['competitor/tl%3Bdv/followers', buildXCompetitorTab('tl;dv')],
    ['competitor/Fathom/year/topInteractions', X_OVERVIEW_TAB],
    ['competitor/Fathom/year/opening/question/quarters', fathom],
    ['competitor/Fathom/group/duration/short/yield', fathom],
    ['competitor/Fathom/signals/replyRate', fathom],
    ['competitor/Fathom/signals/topic/price/count', X_OVERVIEW_TAB],
    ['competitor/Fathom/mentions/stance/criticism', fathom],
    ['all/signals/topic/price/count', X_OVERVIEW_TAB],
    ['all/group/opening/question/yield', X_OVERVIEW_TAB],
    ['category/signals/topic/price/count', X_OVERVIEW_TAB],
    ['creators/signals/topic/price/count', X_CREATORS_TAB],
    ['creators/approach/tutorial/views', X_CREATORS_TAB],
    ['baseline/postsPerWeek/low', X_OVERVIEW_TAB],
  ])('leads %s to the tab that shows the number', (key, tab) => {
    expect(findXIndicatorTab(key, indicators)).toEqual(tab)
  })

  it.each([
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
    expect(findXIndicatorTab(key, indicators)).toBeNull()
  })
})
