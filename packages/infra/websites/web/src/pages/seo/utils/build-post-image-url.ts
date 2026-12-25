import { API_URL } from '@/core/config'
import { buildImageEndpointUrl } from '@/layout/utils/prompts/build-image-upload-steps'

type PostImageUrlInput = {
  projectId: string
  date: string
  title: string
  slot: number
}

export function buildPostImageUrl(input: PostImageUrlInput): string {
  return buildImageEndpointUrl({ apiUrl: API_URL, ...input })
}
