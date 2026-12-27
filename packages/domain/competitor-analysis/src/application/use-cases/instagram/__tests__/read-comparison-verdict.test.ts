import { describe, expect, it } from 'vitest'
import { readComparisonVerdict } from '@domain/competitor-analysis/application/use-cases/instagram/get-instagram-comparisons/read-comparison-verdict'

function side(matching: number, total: number, matchingBrands = 2) {
  return { total, matching, matchingBrands }
}

describe('readComparisonVerdict', () => {
  it.each([
    ['5 best against 1.5 times the common share', side(6, 10), side(4, 10), 'more'],
    ['just below 1.5 times the common share', side(59, 100), side(40, 100), 'no-clear-difference'],
    ['5 best and nothing among the common', side(5, 5), side(0, 5), 'more'],
    ['4 best with the option', side(4, 5), side(1, 10), 'no-clear-difference'],
    ['5 best of a single brand', side(5, 5, 1), side(0, 5), 'no-clear-difference'],
    ['5 common against 1.5 times the best share', side(4, 10), side(6, 10), 'less'],
    ['4 common with the option', side(1, 10), side(4, 5), 'no-clear-difference'],
    ['5 common of a single brand', side(0, 5), side(5, 5, 1), 'no-clear-difference'],
    ['4 best in total', side(4, 4), side(1, 10), 'few-posts'],
    ['4 common in total', side(5, 10), side(0, 4), 'few-posts'],
    ['5 in total on each side', side(3, 5), side(2, 5), 'no-clear-difference'],
    ['4 posts with the option in all', side(4, 10), side(0, 10), 'few-posts'],
    ['5 posts with the option in all', side(3, 10), side(2, 10), 'no-clear-difference'],
  ])('reads %s', (_, best, common, verdict) => {
    expect(readComparisonVerdict({ best, common })).toBe(verdict)
  })
})
