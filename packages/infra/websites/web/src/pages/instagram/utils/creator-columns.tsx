import type { ReactNode } from 'react'
import type { InstagramCreator } from '@/api/models/instagram'
import {
  describeCitedTools,
  describeConnectedBrands,
  describeCreatorArea,
  describeCreatorFollowers,
  describeHabitualMedian,
  describeListDate,
} from './creator-labels'
import { CreatorGroup, findListSource } from './creators'

type CreatorColumn = {
  label: string
  width: number
  read: (creator: InstagramCreator) => ReactNode
}

const AREA_COLUMN: CreatorColumn = { label: 'Área', width: 130, read: describeCreatorArea }

const FOLLOWERS_COLUMN: CreatorColumn = {
  label: 'Seguidores no Instagram',
  width: 110,
  read: describeCreatorFollowers,
}

const MEASURE_COLUMNS: CreatorColumn[] = [
  { label: 'Visualizações habituais', width: 110, read: describeHabitualMedian },
  { label: 'Cita ferramenta de reunião', width: 110, read: describeCitedTools },
  { label: 'Ligação declarada', width: 150, read: describeConnectedBrands },
]

const LIST_COLUMNS: CreatorColumn[] = [
  { label: 'Data da lista', width: 90, read: describeListDate },
  {
    label: 'Fonte',
    width: 80,
    read: (creator) => {
      const url = findListSource(creator)?.url

      return url ? (
        <a href={url} target="_blank" rel="noopener noreferrer" className="font-semibold text-brand">
          ver lista ↗
        </a>
      ) : (
        findListSource(creator)?.source
      )
    },
  },
]

const SHARED_COLUMNS = [AREA_COLUMN, FOLLOWERS_COLUMN]

export const CREATOR_DATA_COLUMNS: Record<CreatorGroup, CreatorColumn[]> = {
  [CreatorGroup.LIBRARY]: [...SHARED_COLUMNS, ...MEASURE_COLUMNS],
  [CreatorGroup.EXTERNAL_LIST]: [...SHARED_COLUMNS, ...LIST_COLUMNS, ...MEASURE_COLUMNS],
  [CreatorGroup.OTHER_ORIGIN]: [...SHARED_COLUMNS, ...MEASURE_COLUMNS],
}

export const CREATOR_ACCOUNT_COLUMN = { label: 'Conta', width: 170 }
