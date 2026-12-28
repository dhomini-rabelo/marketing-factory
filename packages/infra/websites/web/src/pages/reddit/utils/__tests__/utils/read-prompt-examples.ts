import type { Document } from '@/api/models/document'

const EXAMPLE_PATTERN = /^`(Reddit [^`\n]+)`\n+```markdown\n([\s\S]*?)\n```$/gm
const EXAMPLE_DATE = '2026-12-28T12:00:00.000Z'

export function readPromptExamples(template: string): Document[] {
  return [...template.matchAll(EXAMPLE_PATTERN)].map(([, title, body]) => ({
    slug: title.toLowerCase().replaceAll(' ', '-'),
    title,
    description: body.split('\n', 1)[0].replace(/^# /, ''),
    body,
    createdAt: EXAMPLE_DATE,
    updatedAt: EXAMPLE_DATE,
  }))
}
