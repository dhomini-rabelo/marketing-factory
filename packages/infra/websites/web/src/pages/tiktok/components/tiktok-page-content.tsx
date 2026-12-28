import type { ReactNode } from 'react'

type TiktokPageContentProps = {
  children: ReactNode
}

export function TiktokPageContent({ children }: TiktokPageContentProps) {
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] content-start gap-8 pt-5 md:max-xl:[&_table]:table-auto md:max-lg:[&_.grid-cols-2]:grid-cols-1">
      {children}
    </div>
  )
}
