import { describe, expect, it } from 'vitest'

import { parseInlineText } from '@/pages/reddit/utils/parse-inline-text'

const knownSlugs = new Set(['reddit-03-fornos', 'reddit-apendice-receitas'])
const read = (source: string) => parseInlineText(source, knownSlugs)
const text = (value: string) => ({ kind: 'text', text: value })

describe('parseInlineText', () => {
  it('reads strong, emphasis and code', () => {
    expect(read('**muito *bom* mesmo** e `a*b`')).toEqual([
      { kind: 'strong', children: [text('muito '), { kind: 'emphasis', children: [text('bom')] }, text(' mesmo')] },
      text(' e '),
      { kind: 'code', text: 'a*b' },
    ])
  })

  it('reads web and mail links, including bare ones', () => {
    expect(read('[Farol](https://farol.example) <mailto> [e-mail](mailto:oi@farol.example) https://pao.example.')).toEqual([
      { kind: 'link', link: { kind: 'external', href: 'https://farol.example' }, children: [text('Farol')] },
      text(' <mailto> '),
      { kind: 'link', link: { kind: 'external', href: 'mailto:oi@farol.example' }, children: [text('e-mail')] },
      text(' '),
      { kind: 'link', link: { kind: 'external', href: 'https://pao.example' }, children: [text('https://pao.example')] },
      text('.'),
    ])
  })

  it('turns a known research file into a document link, dropping the fragment', () => {
    expect(read('[receitas](apendice-receitas.md#broa)')).toEqual([
      { kind: 'link', link: { kind: 'document', slug: 'reddit-apendice-receitas' }, children: [text('receitas')] },
    ])
  })

  it.each(['javascript:alert(1)', 'data:text/html,x', 'outro.md', '../03-fornos.md', '/projects', '#topo'])(
    'turns a link to %s into plain text',
    (url) => {
      expect(read(`veja [aqui](${url}) já`)).toEqual([text('veja aqui já')])
    },
  )

  it('keeps HTML as literal text', () => {
    expect(read('<img src=x onerror=alert(1)>')).toEqual([text('<img src=x onerror=alert(1)>')])
  })

  it('unescapes pipes and leaves a lone asterisk alone', () => {
    expect(read('a \\| b * c')).toEqual([text('a | b * c')])
  })
})
