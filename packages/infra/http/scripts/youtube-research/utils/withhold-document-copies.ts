import type { YoutubeResearchDocument } from '@domain/competitor-analysis'
import type { CopyWithholding } from './withheld-copies'

type QuotingParts = Pick<YoutubeResearchDocument, 'videos' | 'statements' | 'comments'>

export function withholdDocumentCopies(
  { videos, statements, comments }: QuotingParts,
  copies: CopyWithholding,
): QuotingParts {
  return {
    videos: videos.map((video) =>
      copies.isCopy(video.id, 'sinal_trecho', video.commercialExcerpt)
        ? { ...video, commercialExcerpt: null }
        : video,
    ),
    statements: statements.map((statement) =>
      copies.isCopy(statement.videoId, 'trecho', statement.quote) ? { ...statement, quote: null } : statement,
    ),
    comments: comments.map((comment) =>
      copies.repeatsComment(comment.videoId, comment.quote) ? { ...comment, quote: null } : comment,
    ),
  }
}
