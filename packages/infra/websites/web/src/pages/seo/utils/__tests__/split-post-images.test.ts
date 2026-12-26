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
        {
          name: 'Imagem 1: capa',
          kind: 'generated',
          placement: 'capa do post',
          altText: 'Mesa de trabalho',
          prompt: 'A desk, 16:9',
          screen: '',
          highlight: '',
        },
        {
          name: 'Imagem 2: gráfico',
          kind: 'generated',
          placement: 'depois do primeiro H2',
          altText: 'Gráfico de linhas',
          prompt: 'A line chart, 16:9',
          screen: '',
          highlight: '',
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

  describe('image type', () => {
    const SCREENSHOT_CARD = [
      '### Imagem 3: tela do relatório',
      '- Tipo: captura',
      '- Onde entra: depois do título "Como funciona"',
      '- Texto alternativo: Relatório de reunião aberto',
      '- Tela: Relatórios, aba Resumo (/relatorios)',
      '- Mostrar: o resumo de uma reunião de teste, sem e-mail de cliente',
    ].join('\n')

    it('reads Tipo gerada as a generated image', () => {
      const text = '## Imagens do post\n\n### Imagem 1: capa\n- Tipo: gerada\n- Prompt: A desk, 16:9'

      expect(splitPostImages(text).images[0]).toMatchObject({ kind: 'generated', prompt: 'A desk, 16:9' })
    })

    it('treats a missing Tipo as generated', () => {
      expect(splitPostImages(SECTION).images.map((image) => image.kind)).toEqual(['generated', 'generated'])
    })

    it('reads a captura card with Tela and Mostrar and no Prompt', () => {
      const result = splitPostImages(`# Título\n\n${SECTION}\n\n${SCREENSHOT_CARD}\n`)

      expect(result.images).toHaveLength(3)
      expect(result.images[2]).toEqual({
        name: 'Imagem 3: tela do relatório',
        kind: 'screenshot',
        placement: 'depois do título "Como funciona"',
        altText: 'Relatório de reunião aberto',
        prompt: '',
        screen: 'Relatórios, aba Resumo (/relatorios)',
        highlight: 'o resumo de uma reunião de teste, sem e-mail de cliente',
      })
    })

    it('accepts a captura card without Mostrar', () => {
      const text = '## Imagens do post\n\n### Imagem 1: tela\n- Tipo: captura\n- Tela: Painel inicial'

      expect(splitPostImages(text).images[0]).toMatchObject({ kind: 'screenshot', screen: 'Painel inicial', highlight: '' })
    })

    it('returns the whole text and no image when a captura card has no Tela', () => {
      const text = `# Título\n\n${SECTION}\n\n${SCREENSHOT_CARD.replace(/- Tela: .*\n/, '')}`

      expect(splitPostImages(text)).toEqual({ body: text, images: [] })
    })

    it('returns the whole text and no image when a gerada card has only Tela', () => {
      const text = '## Imagens do post\n\n### Imagem 1: capa\n- Tipo: gerada\n- Tela: Painel inicial'

      expect(splitPostImages(text)).toEqual({ body: text, images: [] })
    })

    it('returns the whole text and no image when Tipo is not gerada or captura', () => {
      const text = '## Imagens do post\n\n### Imagem 1: capa\n- Tipo: video\n- Prompt: A desk, 16:9'

      expect(splitPostImages(text)).toEqual({ body: text, images: [] })
    })
  })
})
