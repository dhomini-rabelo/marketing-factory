import type { ResearchNote } from '@/api/models/youtube-research'

function joinText({ body }: ResearchNote): string {
  return body.map(({ text }) => text).join('')
}

export function removeCompetitorNotes(notes: ResearchNote[], competitorNames: string[]): ResearchNote[] {
  const brands = competitorNames.map((name) => name.split('.')[0])

  function describesCompetitor(note: ResearchNote): boolean {
    return brands.some((brand) => note.title === brand || joinText(note).startsWith(`${brand}: `))
  }

  return notes.filter((note, index) => {
    if (describesCompetitor(note)) return false
    const next = notes[index + 1]
    return !(next && describesCompetitor(next) && joinText(note).endsWith(':'))
  })
}
