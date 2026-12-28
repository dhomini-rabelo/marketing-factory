import { existsSync, readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { z } from 'zod'
import { ResearchMaterialKind } from '@domain/competitor-analysis'
import { ImportRefusal } from './utils/import-refusal'

function manifestSchema(directory: string) {
  const file = z
    .string()
    .min(1)
    .transform((path) => resolve(directory, path))
    .refine((path) => existsSync(path), 'arquivo não encontrado')

  const column = z.string().min(1)
  const sheetSet = z.strictObject({
    kind: z.enum([ResearchMaterialKind.POST, ResearchMaterialKind.AD, ResearchMaterialKind.CREATOR]),
    keyPrefix: z.string().min(1),
    files: z.array(file).min(1),
    keyColumn: column,
    titleColumn: column.optional(),
    linkColumn: column.optional(),
  })

  return z
    .strictObject({
      youtube: z.strictObject({ collection: file, commentsWithoutQuote: file }).optional(),
      reddit: z.array(sheetSet).min(1).optional(),
      'x': file.optional(),
      instagram: file.optional(),
      linkedin: file.optional(),
      tiktok: file.optional(),
    })
    .refine((manifest) => Object.values(manifest).some(Boolean), 'nenhuma origem informada')
}

export type Manifest = z.infer<ReturnType<typeof manifestSchema>>

export function readManifest(path: string): Manifest {
  let content: unknown

  try {
    content = JSON.parse(readFileSync(path, 'utf8'))
  } catch {
    throw new ImportRefusal(`Manifesto ausente ou com JSON inválido: ${path}`)
  }

  const manifest = manifestSchema(dirname(resolve(path))).safeParse(content)

  if (!manifest.success) {
    const problems = manifest.error.issues.map((issue) => `${issue.path.join('.')}: ${issue.message}`)

    throw new ImportRefusal(`Manifesto inválido. ${problems.join('; ')}`)
  }

  return manifest.data
}
