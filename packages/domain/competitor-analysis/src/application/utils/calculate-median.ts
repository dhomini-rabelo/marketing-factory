export function calculateMedian(values: number[]): number {
  const ordered = [...values].sort((left, right) => left - right)
  const lowerMiddle = ordered[Math.floor((ordered.length - 1) / 2)]
  const upperMiddle = ordered[Math.ceil((ordered.length - 1) / 2)]

  return (lowerMiddle + upperMiddle) / 2
}
