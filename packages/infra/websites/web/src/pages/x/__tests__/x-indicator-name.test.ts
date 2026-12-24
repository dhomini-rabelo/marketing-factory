import { describe, expect, it } from 'vitest'

import { getXIndicatorTab, nameXIndicator } from '../utils/x-indicator-name'
import { buildXCompetitorTab, X_CREATORS_TAB, X_OVERVIEW_TAB } from '../utils/x-tab'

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

  it('leads to the tab that shows the number', () => {
    expect(getXIndicatorTab('competitor/tl%3Bdv/followers')).toEqual(buildXCompetitorTab('tl;dv'))
    expect(getXIndicatorTab('creators/approach/tutorial/views')).toEqual(X_CREATORS_TAB)
    expect(getXIndicatorTab('all/signals/topic/x/share')).toEqual(X_OVERVIEW_TAB)
  })
})
