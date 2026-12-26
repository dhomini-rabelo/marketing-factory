import { describe, expect, it } from 'vitest'
import { formatPostText, TRUNCATION_MARK } from '@/pages/channel/linkedin/utils/post-text'
import { buildPost } from '@/pages/channel/linkedin/utils/__tests__/linkedin-factory'

describe('formatPostText', () => {
  it('ends the text with the ellipsis when the post was cut by the app limit', () => {
    const text = 'a'.repeat(1500)

    const result = formatPostText(buildPost({ text, textTruncated: true }))

    expect(result).toBe(`${text}${TRUNCATION_MARK}`)
    expect(result.endsWith('…')).toBe(true)
  })

  it('keeps the text as saved when the post was not cut', () => {
    const post = buildPost({ textTruncated: false })

    expect(formatPostText(post)).toBe(post.text)
  })
})
