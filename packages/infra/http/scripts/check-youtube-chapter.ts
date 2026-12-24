import { basename } from 'node:path'
import { CHAPTER_IDS, isChapterId, readChapter } from './youtube-research/read-chapters'

const USAGE = `Uso: check-youtube-chapter.ts <caminho de ${CHAPTER_IDS.join(' | ')}>.json`

const [path] = process.argv.slice(2)
const id = path ? basename(path, '.json') : ''

if (!path || !isChapterId(id)) {
  console.error(USAGE)
  process.exit(1)
}

try {
  readChapter(id, path)
  console.log(`Capítulo válido: ${id}.json`)
} catch (error) {
  console.error((error as Error).message)
  process.exit(1)
}
