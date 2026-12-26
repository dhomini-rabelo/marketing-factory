import { basename } from 'node:path'
import { CHAPTER_IDS, isChapterId, readChapter } from './youtube-research/read-chapters'
import { TOPIC_READINGS_ID, readTopicReadingsFile } from './youtube-research/read-topic-readings'

const USAGE = `Uso: check-youtube-chapter.ts <caminho de ${[...CHAPTER_IDS, TOPIC_READINGS_ID].join(' | ')}>.json`

const [path] = process.argv.slice(2)
const id = path ? basename(path, '.json') : ''

if (!path || !(isChapterId(id) || id === TOPIC_READINGS_ID)) {
  console.error(USAGE)
  process.exit(1)
}

try {
  if (isChapterId(id)) {
    readChapter(id, path)
  } else {
    readTopicReadingsFile(path)
  }

  console.log(`Capítulo válido: ${id}.json`)
} catch (error) {
  console.error((error as Error).message)
  process.exit(1)
}
