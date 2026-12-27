import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { z } from 'zod'

export const SETTINGS_FILE = 'pesquisa.json'

const text = z.string().min(1)

const projectSettingsSchema = z.object({
  homeMarket: z.object({ name: text, language: text, currency: text }),
  competitors: z.array(z.object({ key: text, name: text, channel: text.nullable() })).min(1),
  otherBrands: z.record(z.string(), text).optional(),
})

export type ProjectSettings = z.infer<typeof projectSettingsSchema>

export type ProjectCompetitor = ProjectSettings['competitors'][number]

export function readProjectSettings(directory: string): ProjectSettings {
  const content: unknown = JSON.parse(readFileSync(join(directory, SETTINGS_FILE), 'utf8'))
  const result = projectSettingsSchema.safeParse(content)

  if (!result.success) {
    const problems = result.error.issues.map(
      (issue) => `${SETTINGS_FILE}, campo ${issue.path.join('.') || '(raiz)'}: ${issue.message}`,
    )

    throw new Error(`Arquivo do projeto inválido:\n${problems.join('\n')}`)
  }

  return result.data
}
