import type { Components } from 'react-markdown'
import { MARKDOWN_COMPONENTS } from '@/layout/components/common/markdown-content/markdown-components'
import { AppendixLink } from '@/pages/reddit/components/advanced-research/appendix/appendix-link'

export const APPENDIX_COMPONENTS: Components = {
  ...MARKDOWN_COMPONENTS,
  'a': AppendixLink,
  img: ({ alt }) => <span>{alt}</span>,
  table: ({ children }) => (
    <div className="my-2 overflow-x-auto">
      <table className="w-full min-w-xl border-collapse text-left text-[12.5px]">{children}</table>
    </div>
  ),
  th: ({ children }) => <th className="border-b border-ink px-2 py-1 align-top font-bold">{children}</th>,
  td: ({ children }) => <td className="border-b border-line px-2 py-1 align-top">{children}</td>,
}
