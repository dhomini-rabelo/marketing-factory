export function quoteOpening(opening: string): string {
  return opening ? `“${opening}”` : 'sem abertura anotada'
}
