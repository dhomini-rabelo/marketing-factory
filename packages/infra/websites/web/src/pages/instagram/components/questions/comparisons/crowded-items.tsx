import type { InstagramAnswerSources, InstagramComparisons } from '@/api/models/instagram'
import { ComparisonBlock } from '@/pages/instagram/components/questions/comparisons/comparison-block'
import { LibraryFilterButton } from '@/pages/instagram/components/questions/comparisons/library-filter-button'
import { TableVisual } from '@/pages/instagram/components/questions/visuals/table-visual'
import {
  buildCrowdedVisual,
  describeCrowdedCoverage,
  describeCrowdedItem,
  describeNoCrowdedItem,
  isCoveragePartial,
} from '@/pages/instagram/utils/crowded-visual'

const NO_SOURCES: InstagramAnswerSources = {
  posts: [],
  facts: [],
  creators: [],
  profiles: [],
  comments: [],
}

type CrowdedListProps = {
  comparisons: InstagramComparisons
}

function CrowdedList({ comparisons }: CrowdedListProps) {
  const { crowded, crowdedCoverage } = comparisons.subjects

  if (crowded.length === 0) {
    return <p className="text-[12.5px] text-ink-2">{describeNoCrowdedItem(crowdedCoverage)}</p>
  }

  return (
    <>
      <TableVisual visual={buildCrowdedVisual(crowded)} sources={NO_SOURCES} />
      {isCoveragePartial(crowdedCoverage) && (
        <p className="text-[12.5px] text-ink-3">{describeCrowdedCoverage(crowdedCoverage)}</p>
      )}
      {crowded.map((item) => (
        <LibraryFilterButton
          key={`${item.kind}-${item.name}`}
          codes={item.videos}
          about={describeCrowdedItem(item)}
        />
      ))}
    </>
  )
}

export function CrowdedItems() {
  return (
    <ComparisonBlock questionId="7.2">
      {(comparisons) => <CrowdedList comparisons={comparisons} />}
    </ComparisonBlock>
  )
}
