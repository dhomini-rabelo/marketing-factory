import { XChapter } from '@/pages/x/components/chapters/x-chapter'
import { XCollectionAbout } from '@/pages/x/components/overview/x-collection-about'
import { XOverviewQuotes } from '@/pages/x/components/chapters/overview/x-overview-quotes'
import { XComparison } from '@/pages/x/components/overview/x-comparison'
import { XLearned } from '@/pages/x/components/overview/x-learned'

const PARTS = [
  { id: 'x-visao-conclusoes', label: 'Conclusões' },
  { id: 'x-visao-empresas', label: 'As empresas lado a lado' },
  { id: 'x-visao-frases', label: 'O público em três frases' },
  { id: 'x-visao-lido', label: 'O que foi lido' },
]

export function XOverviewChapter() {
  return (
    <XChapter id="overview" parts={PARTS}>
      <XLearned />
      <XComparison />
      <XOverviewQuotes />
      <XCollectionAbout />
    </XChapter>
  )
}
