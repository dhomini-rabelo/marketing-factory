import { useState } from 'react'
import type { YoutubeTopic } from '@/api/models/youtube-research-topics'
import { DataTable } from '@/layout/components/research/data-table'
import { TopicTableRow } from '@/pages/youtube/components/chapters/topics/topic-table-row'
import { TOPIC_SORT_COLUMNS, sortTopics, type TopicSortColumn } from '@/pages/youtube/utils/topic-table-order'

const COLUMNS = [
  'Tema',
  'Vídeos',
  'Canais',
  'Mediana em português',
  'Mediana em inglês',
  'Renderam',
  'Contra o normal do canal',
]

type TopicsTableProps = {
  topics: YoutubeTopic[]
  onSelect: (topicId: string) => void
}

export function TopicsTable({ topics, onSelect }: TopicsTableProps) {
  const [sortColumn, setSortColumn] = useState<TopicSortColumn>('Vídeos')

  return (
    <div className="rounded-3 bg-card p-3 shadow-1">
      <DataTable
        label="Todos os temas"
        columns={COLUMNS}
        sort={{
          columns: [...TOPIC_SORT_COLUMNS],
          activeColumn: sortColumn,
          onSort: (column) => setSortColumn(column as TopicSortColumn),
        }}
      >
        {sortTopics(topics, sortColumn).map((topic) => (
          <TopicTableRow key={topic.id} topic={topic} onSelect={onSelect} />
        ))}
      </DataTable>
    </div>
  )
}
