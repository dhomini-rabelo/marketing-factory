import type { ReactNode } from 'react'

type TiktokFrameProps = {
  children: ReactNode
}

export function TiktokFrame({ children }: TiktokFrameProps) {
  return <div className="min-w-0 px-6 pb-16 pt-4 max-xl:[contain:inline-size] max-md:px-3">{children}</div>
}
