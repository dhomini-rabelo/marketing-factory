import { readFileSync } from 'node:fs'
import { z } from 'zod'
import { ImportRefusal } from '../../research-materials/utils/import-refusal'

const commentKeysSchema = z.array(z.strictObject({ videoId: z.string().min(1), 'n': z.int() }))

function parseJson(content: string): unknown {
  try {
    return JSON.parse(content)
  } catch {
    return undefined
  }
}

export function parseCuratedCommentKeys(path: string) {
  const keys = commentKeysSchema.safeParse(parseJson(readFileSync(path, 'utf8')))

  if (!keys.success) {
    throw new ImportRefusal(`Lista curada de comentários inválida (o conteúdo não é mostrado): ${path}`)
  }

  return keys.data
}
