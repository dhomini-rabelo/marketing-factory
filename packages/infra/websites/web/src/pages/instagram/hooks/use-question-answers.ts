import { useParams } from 'react-router'
import { useInstagramAnswersData } from '@/layout/hooks/api/use-instagram-answers-data'
import { useInstagramCollectionId } from '@/pages/instagram/hooks/use-instagram-collection-id'

export function useQuestionAnswers() {
  const { projectId = '' } = useParams()
  const { collectionId } = useInstagramCollectionId().state

  return useInstagramAnswersData({ projectId, collectionId, enabled: collectionId !== '' })
}
