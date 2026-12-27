import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { getTiktokRoundScript } from '@domain/competitor-analysis'

const SCRIPT_FILE = join(__dirname, '..', '..', '..', '..', '..', 'docs', 'pesquisa-tiktok', 'roteiro-paginas.md')
const BLOCK_TITLE = /^## Bloco [A-H]\. (.+) \(itens (\d+) a (\d+)\)$/gm

describe('the blocks of roteiro-paginas.md', () => {
  const script = readFileSync(SCRIPT_FILE, 'utf8')
  const blocks = [...script.matchAll(BLOCK_TITLE)].map(([, block, first, last]) => ({
    block,
    first: Number(first),
    last: Number(last),
  }))

  it('are the blocks and numbers the API validates', () => {
    expect(blocks).toEqual(getTiktokRoundScript({ scriptVersion: 2 }).blocks)
  })

  it('end at the total of items the API validates', () => {
    expect(blocks.at(-1)?.last).toBe(getTiktokRoundScript({ scriptVersion: 2 }).queryTotal)
  })
})
