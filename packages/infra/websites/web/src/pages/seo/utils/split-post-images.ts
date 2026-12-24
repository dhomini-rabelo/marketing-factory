export type PostImage = {
  name: string
  placement: string
  altText: string
  prompt: string
}

export type SplitPostImages = {
  body: string
  images: PostImage[]
}

const IMAGES_HEADING = '## Imagens do post'
const IMAGE_HEADING_PREFIX = '### '
const FIELD_PATTERN = /^-\s*(Onde entra|Texto alternativo|Prompt):\s*(.*)$/

const FIELD_KEYS = {
  'Onde entra': 'placement',
  'Texto alternativo': 'altText',
  Prompt: 'prompt',
} as const

function readImage(name: string, lines: string[]): PostImage {
  const image: PostImage = { name, placement: '', altText: '', prompt: '' }

  for (const line of lines) {
    const match = FIELD_PATTERN.exec(line.trim())
    if (match) image[FIELD_KEYS[match[1] as keyof typeof FIELD_KEYS]] = match[2].trim()
  }

  return image
}

function readImages(sectionLines: string[]): PostImage[] {
  const images: PostImage[] = []
  let currentName: string | null = null
  let currentLines: string[] = []

  function closeCurrent() {
    if (currentName !== null) images.push(readImage(currentName, currentLines))
  }

  for (const line of sectionLines) {
    if (line.startsWith(IMAGE_HEADING_PREFIX)) {
      closeCurrent()
      currentName = line.slice(IMAGE_HEADING_PREFIX.length).trim()
      currentLines = []
    } else {
      currentLines.push(line)
    }
  }
  closeCurrent()

  return images
}

export function splitPostImages(text: string): SplitPostImages {
  const lines = text.split('\n')
  const headingIndex = lines.findIndex((line) => line.trimEnd() === IMAGES_HEADING)
  if (headingIndex === -1) return { body: text, images: [] }

  const images = readImages(lines.slice(headingIndex + 1))
  const isWellFormed = images.length > 0 && images.every((image) => image.prompt !== '')
  if (!isWellFormed) return { body: text, images: [] }

  return { body: lines.slice(0, headingIndex).join('\n').trim(), images }
}
