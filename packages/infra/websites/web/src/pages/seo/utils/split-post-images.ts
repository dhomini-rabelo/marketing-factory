export type PostImageKind = 'generated' | 'screenshot'

export type PostImage = {
  name: string
  kind: PostImageKind
  placement: string
  altText: string
  prompt: string
  screen: string
  highlight: string
}

export type SplitPostImages = {
  body: string
  images: PostImage[]
}

const IMAGES_HEADING = '## Imagens do post'
const IMAGE_HEADING_PREFIX = '### '
const FIELD_PATTERN = /^-\s*(Tipo|Onde entra|Texto alternativo|Prompt|Tela|Mostrar):\s*(.*)$/

const FIELD_KEYS = {
  'Onde entra': 'placement',
  'Texto alternativo': 'altText',
  Prompt: 'prompt',
  Tela: 'screen',
  Mostrar: 'highlight',
} as const

const KIND_BY_LABEL: Record<string, PostImageKind> = {
  gerada: 'generated',
  captura: 'screenshot',
}

const REQUIRED_FIELD_BY_KIND = {
  generated: 'prompt',
  screenshot: 'screen',
} as const

function readKind(label: string | undefined): PostImageKind | null {
  if (label === undefined) return 'generated'
  return KIND_BY_LABEL[label.toLowerCase()] ?? null
}

function readImage(name: string, lines: string[]): PostImage | null {
  const image: PostImage = {
    name,
    kind: 'generated',
    placement: '',
    altText: '',
    prompt: '',
    screen: '',
    highlight: '',
  }
  let kindLabel: string | undefined

  for (const line of lines) {
    const match = FIELD_PATTERN.exec(line.trim())
    if (!match) continue
    if (match[1] === 'Tipo') kindLabel = match[2].trim()
    else image[FIELD_KEYS[match[1] as keyof typeof FIELD_KEYS]] = match[2].trim()
  }

  const kind = readKind(kindLabel)
  if (kind === null) return null
  image.kind = kind

  return image[REQUIRED_FIELD_BY_KIND[kind]] === '' ? null : image
}

function readImages(sectionLines: string[]): Array<PostImage | null> {
  const images: Array<PostImage | null> = []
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

  const readResults = readImages(lines.slice(headingIndex + 1))
  const images = readResults.filter((image): image is PostImage => image !== null)
  const isWellFormed = images.length > 0 && images.length === readResults.length
  if (!isWellFormed) return { body: text, images: [] }

  return { body: lines.slice(0, headingIndex).join('\n').trim(), images }
}
