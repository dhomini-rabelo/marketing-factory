import { describe, expect, it } from 'vitest'
import { buildSearchSnapshotPrompt } from '@/layout/utils/prompts/build-search-snapshot-prompt'

const PROJECT_ID = '3f1c2a9e-7b4d-4e0a-9d51-0c6a8e2b7f14'
const API_URL = 'http://127.0.0.1:7341'
const PROJECT_URL = `${API_URL}/projects/${PROJECT_ID}`

const REFUSAL_CODES = [
  'NEGATIVE_NUMBER',
  'CLICKS_ABOVE_IMPRESSIONS',
  'POSITION_BELOW_ONE',
  'CTR_OUT_OF_RANGE',
  'END_BEFORE_START',
  'END_AFTER_COLLECTION',
  'SUM_ABOVE_TOTAL',
  'TOO_MANY_ROWS',
]

describe('buildSearchSnapshotPrompt', () => {
  const prompt = buildSearchSnapshotPrompt({ projectId: PROJECT_ID, apiUrl: API_URL })

  it('saves with a POST to the search snapshots of the given project and API address', () => {
    const otherPrompt = buildSearchSnapshotPrompt({
      projectId: 'other-project',
      apiUrl: 'http://127.0.0.1:4444',
    })

    expect(prompt).toContain(`POST ${PROJECT_URL}/search-snapshots`)
    expect(otherPrompt).toContain('POST http://127.0.0.1:4444/projects/other-project/search-snapshots')
    expect(otherPrompt).not.toContain(PROJECT_ID)
  })

  it('stops without saving when the Performance report is missing and asks to export again', () => {
    expect(prompt).toContain('relatório de Desempenho')
    expect(prompt).toContain('pare sem gravar')
    expect(prompt).toContain('exportar de novo')
  })

  it('names the eight refusal codes and asks which number, file and line is wrong', () => {
    REFUSAL_CODES.forEach((code) => {
      expect(prompt).toContain(code)
    })
    expect(prompt).toContain('qual número, de qual arquivo e linha')
  })

  it('refuses lists above 1.000 rows and points to the Search Console screen export', () => {
    expect(prompt).toContain('TOO_MANY_ROWS')
    expect(prompt).toContain('1.000')
    expect(prompt).toContain('exportar pela tela do Search Console')
  })

  it('asks for a short final answer with the warnings and without the file lines', () => {
    expect(prompt).toContain('Na resposta final, diga só')
    expect(prompt).toContain('"warnings"')
    expect(prompt).toContain('Não escreva as linhas dos arquivos na conversa')
  })

  it('does not use the Search Console API nor a Google account', () => {
    expect(prompt).toContain('Não use a API do Search Console nem entre em conta Google')
    expect(prompt).not.toContain('searchconsole.googleapis.com')
    expect(prompt).not.toContain('googleapis')
    expect(prompt).not.toContain('OAuth')
  })
})
