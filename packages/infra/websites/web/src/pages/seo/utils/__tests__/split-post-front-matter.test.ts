import { describe, expect, it } from 'vitest'
import { splitPostFrontMatter } from '@/pages/seo/utils/split-post-front-matter'

describe('splitPostFrontMatter', () => {
  it('removes the front matter block and reads a double quoted meta description with escaped quotes', () => {
    const text = ['---', 'title: "Guia"', 'meta_description: "Veja o \\"guia\\" completo"', '---', '', '# Guia', 'Texto.'].join('\n')

    expect(splitPostFrontMatter(text)).toEqual({ body: '# Guia\nTexto.', metaDescription: 'Veja o "guia" completo' })
  })

  it('reads a single quoted meta description with a doubled quote', () => {
    const text = ["---", "meta_description: 'Como o ''SEO'' funciona'", '---', '# Título'].join('\n')

    expect(splitPostFrontMatter(text)).toEqual({ body: '# Título', metaDescription: "Como o 'SEO' funciona" })
  })

  it('reads an unquoted meta description', () => {
    const text = ['---', 'meta_description: Descrição simples', '---', '# Título'].join('\n')

    expect(splitPostFrontMatter(text).metaDescription).toBe('Descrição simples')
  })

  it('returns no meta description when the front matter does not have one', () => {
    const text = ['---', 'title: "Guia"', '---', '# Guia'].join('\n')

    expect(splitPostFrontMatter(text)).toEqual({ body: '# Guia', metaDescription: null })
  })

  it('returns no meta description when its value is empty', () => {
    const text = ['---', 'meta_description: ""', '---', '# Guia'].join('\n')

    expect(splitPostFrontMatter(text).metaDescription).toBeNull()
  })

  it('keeps the whole text when there is no front matter', () => {
    const text = '# Guia\n\n---\n\nTexto depois de uma linha horizontal.'

    expect(splitPostFrontMatter(text)).toEqual({ body: text, metaDescription: null })
  })

  it('keeps the whole text when the front matter block is never closed', () => {
    const text = ['---', 'meta_description: "Sem fim"', '# Guia'].join('\n')

    expect(splitPostFrontMatter(text)).toEqual({ body: text, metaDescription: null })
  })

  it('keeps a horizontal rule of the body after the front matter', () => {
    const text = ['---', 'title: "A"', '---', '# A', '---', 'Fim'].join('\n')

    expect(splitPostFrontMatter(text).body).toBe('# A\n---\nFim')
  })
})
