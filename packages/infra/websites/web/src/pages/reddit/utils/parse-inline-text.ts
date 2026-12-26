import type { RichText, RichTextNode } from '@/pages/reddit/utils/research-view'
import { resolveResearchLink } from '@/pages/reddit/utils/resolve-research-link'

const CODE_PATTERN = /`([^`]+)`/g
const LINK_PATTERN = /\[((?:[^[\]]|\[[^[\]]*\])+)\]\(((?:[^()\s]|\([^()\s]*\))+)\)/g
const BARE_LINK_PATTERN =
  /<(https?:\/\/[^>\s]+)>|(?<![">=])(https?:\/\/[^\s<>"“”‘’]*[^\s<>"“”‘’.,;:!?)\]])/g
const STRONG_PATTERN = /\*\*(.+?)\*\*/g
const EMPHASIS_PATTERN = /(?<![\p{L}\p{N}_*])\*(?=\S)(.+?)(?<=\S)\*(?![\p{L}\p{N}_*])/gu
const HELD_MARK = '\uE000'
const HELD_PATTERN = /\uE000(\d+)\uE000/

function unescapePipes(text: string): string {
  return text.replaceAll('\\|', '|')
}

export function parseInlineText(source: string, knownSlugs: ReadonlySet<string>): RichText {
  const held: RichTextNode[] = []

  function hold(node: RichTextNode): string {
    return `${HELD_MARK}${held.push(node) - 1}${HELD_MARK}`
  }

  function expand(text: string): RichText {
    return text.split(HELD_PATTERN).flatMap((piece, position): RichText => {
      if (position % 2 === 1) return [held[Number(piece)]]

      return piece ? [{ kind: 'text', text: unescapePipes(piece) }] : []
    })
  }

  function readEmphasis(text: string): RichText {
    return expand(
      text.replace(EMPHASIS_PATTERN, (_, inner: string) => hold({ kind: 'emphasis', children: expand(inner) })),
    )
  }

  function readMarks(text: string): RichText {
    return readEmphasis(
      text.replace(STRONG_PATTERN, (_, inner: string) => hold({ kind: 'strong', children: readEmphasis(inner) })),
    )
  }

  const prepared = source
    .replaceAll(HELD_MARK, '')
    .replace(CODE_PATTERN, (_, code: string) => hold({ kind: 'code', text: unescapePipes(code) }))
    .replace(LINK_PATTERN, (_, label: string, url: string) => {
      const link = resolveResearchLink(url, knownSlugs)

      return link ? hold({ kind: 'link', link, children: readMarks(label) }) : label
    })
    .replace(BARE_LINK_PATTERN, (_, bracketed: string | undefined, bare: string | undefined) => {
      const href = bracketed ?? bare ?? ''

      return hold({ kind: 'link', link: { kind: 'external', href }, children: [{ kind: 'text', text: href }] })
    })

  return readMarks(prepared)
}
