export type SplitPostText = {
  body: string
  metaDescription: string | null
}

const FRONT_MATTER_FENCE = '---'
const META_DESCRIPTION_PATTERN = /^meta_description:\s*(.*)$/

function readYamlText(rawValue: string): string | null {
  const value = rawValue.trim()
  const isDoubleQuoted = value.length >= 2 && value.startsWith('"') && value.endsWith('"')
  const isSingleQuoted = value.length >= 2 && value.startsWith("'") && value.endsWith("'")

  if (isDoubleQuoted) return value.slice(1, -1).replaceAll('\\"', '"').replaceAll('\\\\', '\\') || null
  if (isSingleQuoted) return value.slice(1, -1).replaceAll("''", "'") || null
  return value || null
}

function readMetaDescription(frontMatterLines: string[]): string | null {
  for (const line of frontMatterLines) {
    const match = META_DESCRIPTION_PATTERN.exec(line)
    if (match) return readYamlText(match[1])
  }
  return null
}

export function splitPostFrontMatter(text: string): SplitPostText {
  const lines = text.split('\n')
  const hasFrontMatter = lines[0].trimEnd() === FRONT_MATTER_FENCE
  const closingIndex = hasFrontMatter
    ? lines.findIndex((line, index) => index > 0 && line.trimEnd() === FRONT_MATTER_FENCE)
    : -1

  if (closingIndex === -1) return { body: text, metaDescription: null }

  return {
    body: lines.slice(closingIndex + 1).join('\n').trim(),
    metaDescription: readMetaDescription(lines.slice(1, closingIndex)),
  }
}
