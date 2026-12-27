import { CharacteristicReadings } from '@/pages/instagram/components/questions/comparisons/characteristic-readings'
import { ComparisonBlock } from '@/pages/instagram/components/questions/comparisons/comparison-block'
import { OpeningTable } from '@/pages/instagram/components/questions/comparisons/opening-table'

export function BestComparison() {
  return (
    <ComparisonBlock questionId="5.3">
      {({ bestAgainstCommon, openings }) => (
        <>
          <CharacteristicReadings comparison={bestAgainstCommon} />
          <OpeningTable
            openings={openings}
            comparison={bestAgainstCommon.characteristics.find(
              ({ characteristic }) => characteristic === 'opening',
            )}
          />
        </>
      )}
    </ComparisonBlock>
  )
}
