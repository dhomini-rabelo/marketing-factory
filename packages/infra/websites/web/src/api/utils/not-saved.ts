import { ApiError } from '@/api/client'

export const MARKET_RESEARCH_NOT_FOUND_CODE = 'MARKET_RESEARCH_NOT_FOUND'
export const YOUTUBE_RESEARCH_NOT_FOUND_CODE = 'YOUTUBE_RESEARCH_NOT_FOUND'
export const YOUTUBE_COLLECTION_NOT_FOUND_CODE = 'YOUTUBE_COLLECTION_NOT_FOUND'
export const ANALYSIS_NOT_FOUND_CODE = 'ANALYSIS_NOT_FOUND'
export const LINKEDIN_POSTS_NOT_FOUND_CODE = 'LINKEDIN_POSTS_NOT_FOUND'
export const LINKEDIN_ANALYSIS_NOT_FOUND_CODE = 'LINKEDIN_ANALYSIS_NOT_FOUND'

export async function nullWhenNotFound<Data>(request: Promise<Data>, notFoundCode: string): Promise<Data | null> {
  try {
    return await request
  } catch (error) {
    if (error instanceof ApiError && error.code === notFoundCode) return null
    throw error
  }
}
