import { describe, expect, it } from 'vitest'
import { splitPostImages } from '@/pages/seo/utils/split-post-images'

const SECTION = [
  '## Imagens do post',
  '',
  '### Imagem 1: capa',
  '- Onde entra: capa do post',
  '- Texto alternativo: Mesa de trabalho',
  '- Prompt: A desk, 16:9',
  '',
  '### Imagem 2: gráfico',
  '- Onde entra: depois do primeiro H2',
  '- Texto alternativo: Gráfico de linhas',
  '- Prompt: A line chart, 16:9',
].join('\n')

describe('splitPostImages', () => {
  it('splits the text before the section from one image per card', () => {
    expect(splitPostImages(`# Título\n\nTexto.\n\n${SECTION}\n`)).toEqual({
      body: '# Título\n\nTexto.',
      images: [
        { name: 'Imagem 1: capa', placement: 'capa do post', altText: 'Mesa de trabalho', prompt: 'A desk, 16:9' },
        {
          name: 'Imagem 2: gráfico',
          placement: 'depois do primeiro H2',
          altText: 'Gráfico de linhas',
          prompt: 'A line chart, 16:9',
        },
      ],
    })
  })

  it('returns the text unchanged and no image when there is no section', () => {
    expect(splitPostImages('# Título\n\nTexto.')).toEqual({ body: '# Título\n\nTexto.', images: [] })
  })

  it('returns the whole text and no image when one card has no Prompt', () => {
    const text = `# Título\n\n${SECTION.replace('- Prompt: A line chart, 16:9', '')}`

    expect(splitPostImages(text)).toEqual({ body: text, images: [] })
  })

  it('returns the whole text and no image when the section has no card', () => {
    const text = '# Título\n\n## Imagens do post\n\nSem cartões.'

    expect(splitPostImages(text)).toEqual({ body: text, images: [] })
  })

  it('keeps the colon and the dashes inside the prompt value', () => {
    const text = '## Imagens do post\n\n### Imagem 1: capa\n- Prompt: A desk: warm light - wide shot, 16:9'

    expect(splitPostImages(text).images[0].prompt).toBe('A desk: warm light - wide shot, 16:9')
  })
})
