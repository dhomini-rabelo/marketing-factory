import { act, renderHook } from '@testing-library/react'
import type { ReactNode } from 'react'
import { describe, expect, it } from 'vitest'
import { XChapterContext } from '@/pages/x/contexts/x-chapter-context'
import { XNavigationContext } from '@/pages/x/contexts/x-navigation-context'
import { useXGroupCut } from '@/pages/x/hooks/use-x-group-cut'
import { buildXCompetitorKey } from '@/pages/x/utils/x-competitor-keys'
import { buildXIndicatorFocusKey } from '@/pages/x/utils/x-focus-key'
import { XGroupCut } from '@/pages/x/utils/x-groups'
import { X_OVERVIEW_DESTINATION } from '@/pages/x/utils/x-destination'

const NAME = 'tl;dv'

function focusOn(path: string, competitorName = NAME) {
  return buildXIndicatorFocusKey(buildXCompetitorKey(competitorName, path))
}

function renderGroupCut() {
  const navigation = { focusKey: null as string | null, focusRequest: 0 }
  const wrapper = ({ children }: { children: ReactNode }) => (
    <XNavigationContext.Provider
      value={{
        chapterId: 'overview',
        companyName: null,
        focusTarget:
          navigation.focusKey === null
            ? null
            : { ...X_OVERVIEW_DESTINATION, key: navigation.focusKey },
        focusRequest: navigation.focusRequest,
        openChapter: () => undefined,
        selectCompany: () => undefined,
        goTo: () => undefined,
      }}
    >
      <XChapterContext.Provider value="overview">{children}</XChapterContext.Provider>
    </XNavigationContext.Provider>
  )
  const view = renderHook(() => useXGroupCut(NAME), { wrapper })

  function goTo(focusKey: string) {
    navigation.focusKey = focusKey
    navigation.focusRequest += 1
    view.rerender()
  }

  return { ...view, goTo }
}

describe('corte da tabela por grupo', () => {
  it('troca para o corte do indicador pedido por uma prova', () => {
    const { result, goTo } = renderGroupCut()

    expect(result.current.state.cut).toBe(XGroupCut.OPENING)

    goTo(focusOn('group/duration/up_to_30/yield'))
    expect(result.current.state.cut).toBe(XGroupCut.DURATION)

    goTo(focusOn('group/placement/post/posts'))
    expect(result.current.state.cut).toBe(XGroupCut.DESTINATION)
  })

  it('mantém a escolha quando a prova é de outro concorrente ou de outro bloco', () => {
    const { result, goTo } = renderGroupCut()

    act(() => result.current.actions.selectCut(XGroupCut.THEME))
    goTo(focusOn('group/format/video/yield', 'Fireflies'))
    goTo(focusOn('followers'))

    expect(result.current.state.cut).toBe(XGroupCut.THEME)
  })
})
