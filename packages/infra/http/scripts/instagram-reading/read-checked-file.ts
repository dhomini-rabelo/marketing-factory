import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import type { z } from 'zod'

export function readCheckedFile<Schema extends z.ZodType>(
  folderPath: string,
  fileName: string,
  schema: Schema,
): z.input<Schema> | null {
  const path = join(folderPath, fileName)

  if (!existsSync(path)) {
    return null
  }

  const content: unknown = JSON.parse(readFileSync(path, 'utf8'))
  const { error } = schema.safeParse(content)

  if (error) {
    const issues = error.issues.map((issue) => `- ${issue.path.join('.')}: ${issue.message}`)

    throw new Error([`${fileName} fora da forma esperada:`, ...issues].join('\n'))
  }

  return content as z.input<Schema>
}
