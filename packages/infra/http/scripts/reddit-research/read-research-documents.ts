import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import {
  DOCUMENT_BODY_MAX_LENGTH,
  DOCUMENT_DESCRIPTION_MAX_LENGTH,
  DOCUMENT_TITLE_MAX_LENGTH,
} from '@domain/projects'

const REPORT_FILE = 'relatorio.md'
const PART_FILE = /^0\d-.+\.md$/
const APPENDIX_FILE = /^apendice.*\.md$/
const MARKDOWN_EXTENSION = /\.md$/
const TITLE_PREFIX = 'Reddit '
const HEADING_PREFIX = '# '

export type ResearchDocument = {
  title: string
  description: string
  body: string
}

export function readResearchDocuments(folderPath: string): ResearchDocument[] {
  return listResearchFiles(folderPath).map((fileName) => readResearchDocument(folderPath, fileName))
}

function listResearchFiles(folderPath: string): string[] {
  const fileNames = readdirSync(folderPath)
  const partFiles = fileNames.filter((fileName) => PART_FILE.test(fileName))
  const appendixFiles = fileNames.filter((fileName) => APPENDIX_FILE.test(fileName))

  if (!fileNames.includes(REPORT_FILE)) {
    throw new Error(`A pasta ${folderPath} não tem ${REPORT_FILE}`)
  }

  if (partFiles.length === 0) {
    throw new Error(`A pasta ${folderPath} não tem nenhuma parte 0N-*.md`)
  }

  return [...partFiles, ...appendixFiles, REPORT_FILE].sort()
}

function readResearchDocument(folderPath: string, fileName: string): ResearchDocument {
  const body = readFileSync(join(folderPath, fileName), 'utf8')
  const firstLine = body.split('\n', 1)[0]
  const heading = firstLine.startsWith(HEADING_PREFIX) ? firstLine.slice(HEADING_PREFIX.length).trim() : ''
  const title = `${TITLE_PREFIX}${fileName.replace(MARKDOWN_EXTENSION, '')}`

  if (heading.length === 0) {
    throw new Error(`${fileName} precisa começar com "${HEADING_PREFIX}Título"`)
  }

  if (title.length > DOCUMENT_TITLE_MAX_LENGTH) {
    throw new Error(`O nome de ${fileName} gera um título acima de ${DOCUMENT_TITLE_MAX_LENGTH} caracteres`)
  }

  if (body.trim().length > DOCUMENT_BODY_MAX_LENGTH) {
    throw new Error(`${fileName} passa de ${DOCUMENT_BODY_MAX_LENGTH} caracteres`)
  }

  return { title, description: heading.slice(0, DOCUMENT_DESCRIPTION_MAX_LENGTH), body }
}
