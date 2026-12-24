import type { ReactNode } from 'react'

type XBannerProps = {
  children: ReactNode
}

export function XBanner({ children }: XBannerProps) {
  return (
    <div
      role="status"
      className="rounded-2 border-l-4 border-attention bg-card px-3.5 py-2.5 text-[13px] shadow-1"
    >
      {children}
    </div>
  )
}
