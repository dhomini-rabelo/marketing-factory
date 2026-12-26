import { screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { plain } from '@/pages/reddit/components/blocks/__tests__/utils/block-samples'
import { renderBlock } from '@/pages/reddit/components/blocks/__tests__/utils/render-block'
import { RichTextContent } from '@/pages/reddit/components/blocks/text/rich-text-content'

describe('RichTextContent', () => {
  it('renders text, code, strong and emphasis, keeping markup from the text as plain characters', () => {
    const { container } = renderBlock(
      <RichTextContent
        content={[
          { kind: 'text', text: '<img src=x onerror=alert(1)> ' },
          { kind: 'code', text: 'npm' },
          { kind: 'strong', children: plain('forte') },
          { kind: 'emphasis', children: plain('leve') },
        ]}
      />,
    )

    expect(container).toHaveTextContent('<img src=x onerror=alert(1)>')
    expect(container.querySelector('img')).toBeNull()
    expect(container.querySelector('code')).toHaveTextContent('npm')
    expect(container.querySelector('strong')).toHaveTextContent('forte')
    expect(container.querySelector('em')).toHaveTextContent('leve')
  })

  it('opens an external link in a new tab without opener or referrer', () => {
    renderBlock(
      <RichTextContent
        content={[{ kind: 'link', link: { kind: 'external', href: 'https://exemplo.test/pao' }, children: plain('fonte') }]}
      />,
    )

    const link = screen.getByRole('link', { name: 'fonte' })
    expect(link).toHaveAttribute('href', 'https://exemplo.test/pao')
    expect(link).toHaveAttribute('target', '_blank')
    expect(link).toHaveAttribute('rel', 'noopener noreferrer')
  })

  it('hands a link to a document over to the parent', async () => {
    const { user, openDocument } = renderBlock(
      <RichTextContent
        content={[{ kind: 'link', link: { kind: 'document', slug: 'reddit-apendice-fornos' }, children: plain('anexo') }]}
      />,
    )

    await user.click(screen.getByRole('link', { name: 'anexo' }))

    expect(openDocument).toHaveBeenCalledExactlyOnceWith('reddit-apendice-fornos')
  })
})
