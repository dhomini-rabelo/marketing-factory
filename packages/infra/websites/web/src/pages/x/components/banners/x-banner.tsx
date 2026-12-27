import type { ReactNode } from 'react'

type XBannerProps = {
  children: ReactNode
}

export function XBanner({ children }: XBannerProps) {
  return (
    <div
      role="status"
      className="border-l-4 border-attention pl-3"
    >
      {children}
    </div>
  )
}
