import type { ReactNode } from 'react'

type XExternalLinkProps = {
  href: string | null
  children: ReactNode
}

const WEB_URL_PATTERN = /^https?:\/\//i

export function XExternalLink({ href, children }: XExternalLinkProps) {
  if (!href || !WEB_URL_PATTERN.test(href)) {
    return <span>{children}</span>
  }

  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      className="font-semibold text-brand underline [overflow-wrap:anywhere]"
    >
      {children}
    </a>
  )
}
