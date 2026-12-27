import type { ReactNode } from 'react'

type CreatorsPaceStackProps = { note: string | null; children: ReactNode }

export function CreatorsPaceStack({ note, children }: CreatorsPaceStackProps) {
  return (
    <>
      {children}
      {note && <span className="block text-[11.5px] text-ink-3">{note}</span>}
    </>
  )
}
