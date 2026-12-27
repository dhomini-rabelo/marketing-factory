import type { InstagramAnswerSources, InstagramComparisons } from '@/api/models/instagram'
import { ComparisonBlock } from '@/pages/instagram/components/questions/comparisons/comparison-block'
import { LibraryFilterButton } from '@/pages/instagram/components/questions/comparisons/library-filter-button'
import { TableVisual } from '@/pages/instagram/components/questions/visuals/table-visual'
import {
  describeUnannotated,
  PRODUCT_MOMENT_LABELS,
} from '@/pages/instagram/utils/comparison-labels'
import { buildProductVisual } from '@/pages/instagram/utils/product-visual'

const NO_SOURCES: InstagramAnswerSources = {
  posts: [],
  facts: [],
  creators: [],
  profiles: [],
  comments: [],
}

type ProductGroupsProps = {
  product: InstagramComparisons['product']
}

function ProductGroups({ product }: ProductGroupsProps) {
  const { groups, unclassifiedVideos } = product

  if (groups.every(({ videos }) => videos.length === 0)) {
    return (
      <p className="text-[12.5px] text-ink-2">
        Nenhum vídeo com o momento do produto anotado; {unclassifiedVideos} sem essa anotação.
      </p>
    )
  }

  return (
    <>
      <TableVisual visual={buildProductVisual(groups)} sources={NO_SOURCES} />
      {unclassifiedVideos > 0 && (
        <p className="text-[12.5px] text-ink-3">{describeUnannotated(unclassifiedVideos)}</p>
      )}
      {groups.map(({ productMoment, videos }) => (
        <LibraryFilterButton
          key={productMoment}
          codes={videos}
          about={PRODUCT_MOMENT_LABELS[productMoment]}
        />
      ))}
    </>
  )
}

export function ProductComparison() {
  return (
    <ComparisonBlock questionId="5.2">
      {({ product }) => <ProductGroups product={product} />}
    </ComparisonBlock>
  )
}
