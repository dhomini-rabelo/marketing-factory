import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { instagramSessionBlockSchema } from '@infra/http/routes/instagram/session-block-schema'
import { type GrokLinksReading, readGrokLinks } from './read-grok-links'

const HASHTAG_LINK = 'https://www.instagram.com/p/DgFw8w-xrJD/'
const TAB_LINK = 'https://www.instagram.com/reel/De9-rsAB-SD/'
const GRID_POSITION_KEY = 'n'
const BROKEN_LINE = 'LINK | pg=1 | n=2 | https://www.instagram.com/p/Dex7_dYBDo4_/'
const TAB_URL = 'https://www.instagram.com/mpaige13/reels/'

const GROK_READING = {
  hashtags: [{ pg: 1, tema: 2, hashtag: 'meetingnotes', idioma_da_busca: 'en', links_declarados: 20 }],
  links: [{ pg: 1, tema: 2, codigo: 'DgFw8w-xrJD', link: HASHTAG_LINK, [GRID_POSITION_KEY]: 1, tipo: 'video' }],
  videos: [
    {
      pg: 3,
      tema: 2,
      codigo: 'DgFw8w-xrJD',
      hashtag: 'meetingnotes',
      autor: 'alex_prompter',
      data_texto: 'November 24',
      idioma: 'en',
      curtidas_texto: '54.3K',
      comentarios_texto: 'null(não exibido na página)',
      serve: 'sim',
      motivo: 'escreve notas da reunião',
      legenda: 'Comment AI',
    },
  ],
  abas: [{ pg: 2, tema: 2, autor: 'mpaige13', seguidores: 56700, idioma: 'en', videos_declarados: 30 }],
  itens: [
    {
      pg: 2,
      tema: 2,
      link: TAB_LINK,
      [GRID_POSITION_KEY]: 1,
      autor: 'mpaige13',
      views_aba_com_login: { texto: 'null(sem contagem)', valor: null },
    },
  ],
  nao_medido: [{ item: 'https://www.instagram.com/p/Dex7_dYBDo4_/', motivo: 'indisponível' }],
  nao_entendidas: [{ texto: BROKEN_LINE, motivo: 'LINK sem link legível' }],
  partes: { 2: { data_da_leitura: '2026-12-26' } },
  fechamento: {
    PAGINAS_NA_ORDEM: `1 https://www.instagram.com/explore/tags/meetingnotes/ (redirecionou)\n2 ${TAB_URL}`,
    AVISO_DO_INSTAGRAM: 'nenhum',
    FALTOU: 'aba de um autor (sem 3ª tentativa)',
    INICIO_E_FIM: '15:26:30 a 15:33:38 (America/Fortaleza, UTC-3)',
    TOTAL_DE_REGISTROS: '9',
  },
}

describe('readGrokLinks', () => {
  const folderPath = mkdtempSync(join(tmpdir(), 'grok-links-'))
  let reading: GrokLinksReading

  beforeAll(() => {
    writeFileSync(join(folderPath, 'grok.json'), JSON.stringify(GROK_READING))
    reading = readGrokLinks(folderPath)
  })

  afterAll(() => rmSync(folderPath, { recursive: true, force: true }))

  it('builds a session block accepted by the session route', () => {
    expect(instagramSessionBlockSchema.parse(reading.block)).toMatchObject({
      collectionStartedAt: '2026-12-26',
      step: 1,
      session: 1,
      readAt: '2026-12-26T15:33:38-03:00',
      notice: null,
      missing: [{ part: 'leitura do Grok', reason: 'aba de um autor (sem 3ª tentativa)' }],
      pages: [{ number: 1 }, { number: 2, url: TAB_URL, place: 'instagram' }],
      end: true,
    })
  })

  it('turns hashtags, tabs, grid links, opened videos and tab items into records', () => {
    expect(reading.block.records).toEqual([
      {
        type: 'hashtag',
        tag: 'meetingnotes',
        topic: 'minutes-and-summary',
        language: 'en',
        status: 'approved',
      },
      {
        type: 'profile',
        handle: 'mpaige13',
        language: 'en',
        followers: 56700,
        followersReadAt: '2026-12-26',
        followersSource: TAB_URL,
      },
      {
        type: 'link',
        origin: 'hashtag',
        source: 'meetingnotes',
        position: 1,
        format: 'video',
        link: HASHTAG_LINK,
        openedVideo: {
          author: 'alex_prompter',
          publishedAtText: 'November 24',
          language: 'en',
          likesText: '54.3K',
          commentsText: null,
          matchesTopic: true,
          reason: 'escreve notas da reunião',
          caption: 'Comment AI',
        },
      },
      {
        type: 'link',
        origin: 'video-tab',
        source: 'mpaige13',
        position: 1,
        format: 'video',
        link: TAB_LINK,
        videoTabViews: null,
        videoTabViewsReason: 'o Grok não trouxe o número: null(sem contagem)',
      },
    ])
  })

  it('keeps the unreadable link and counts the records it built, not the declared ones', () => {
    expect(reading.block.notMeasured).toContainEqual({
      item: BROKEN_LINE,
      reason: 'LINK sem link legível',
    })
    expect(reading).toMatchObject({ declaredRecordCount: 9, recordCount: 4 })
    expect(reading.block.recordCount).toBe(4)
  })

  it('counts the joined videos, the unmeasured items and the fields with no place', () => {
    expect(reading).toMatchObject({ joinedVideoCount: 1, notMeasuredCount: 2 })
    expect(reading.unfittedFields).toEqual({
      'abas.tema': 1,
      'abas.videos_declarados': 1,
      'hashtags.links_declarados': 1,
    })
  })
})
