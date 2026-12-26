import type { RichText } from '@/pages/reddit/utils/research-view'

export function toPlainText(richText: RichText): string {
  return richText.map((node) => ('children' in node ? toPlainText(node.children) : node.text)).join('')
}
