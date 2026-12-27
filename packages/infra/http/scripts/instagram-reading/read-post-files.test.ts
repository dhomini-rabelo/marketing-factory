import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { createID } from '@domain/base'
import { buildInstagramPost } from '@domain/competitor-analysis/application/use-cases/instagram/save-instagram-post/build-instagram-post'
import { validateInstagramPost } from '@domain/competitor-analysis/application/validation/instagram-post'
import { instagramPostDeliverySchema } from '@infra/http/routes/instagram/post-delivery-schema'
import { type PostFilesReading, readPostFiles } from './read-post-files'

const HASHTAG_POST = {
  codigo: 'DgFw8w-xrJD',
  link: 'https://www.instagram.com/p/DgFw8w-xrJD/',
  tema: 2,
  tema_nome: 'ata e resumo de reunião',
  tema_confirmado: true,
  origem: 'hashtag',
  hashtag: 'meetingnotes',
  motivo_escolha: 'posição 1 na grade de #meetingnotes',
  data: '2026-11-24',
  data_origem: 'calculada pelo código do link (regra não oficial)',
  tipo: 'GraphVideo',
  conta: 'alex_prompter',
  conta_e_marca: false,
  seguidores: 41300,
  visualizacoes: null,
  curtidas: 54300,
  comentarios: 8115,
  duracao_s: 42.1,
  primeira_frase: 'Comment AI',
  legenda_trecho: 'Comment AI to get it',
  hashtags_da_legenda: [],
  marcas_citadas: [],
  idioma_fala: { idioma: 'en' },
  idioma_autor: 'pt',
  fala: [{ ini: 0, fim: 1, texto: 'Hello' }],
  lido_em: '2026-12-26T15:47:38-03:00',
  leitura_visual: { feita: false },
  nao_medido: { visualizacoes: 'a página pública não trouxe', vezes_o_normal: 'sem aba' },
}

const CREATOR_POST = {
  ...HASHTAG_POST,
  codigo: 'De9-rsAB-SD',
  link: 'https://www.instagram.com/p/De9-rsAB-SD/',
  tema_confirmado: false,
  origem: 'criador',
  hashtag: null,
  conta: 'tldv.io',
  conta_e_marca: true,
  idioma_fala: null,
  idioma_autor: null,
  nao_medido: { video_arquivo: 'a página não trouxe video_url' },
}

const SPEECH_ONLY_POST = {
  ...HASHTAG_POST,
  codigo: 'DcBjCFTJyeg',
  link: 'https://www.instagram.com/p/DcBjCFTJyeg/',
  idioma_autor: null,
}

const DOUBTFUL_POST = {
  ...HASHTAG_POST,
  codigo: 'DesJ6gToUWT',
  tema_confirmado: null,
  fora_do_acervo: 'sem dado',
  tipo: null,
}

const QUEUE = { fila: [{ codigo: CREATOR_POST.codigo, autor: 'mpaige13' }] }

describe('readPostFiles', () => {
  const folderPath = mkdtempSync(join(tmpdir(), 'post-files-'))
  let reading: PostFilesReading

  beforeAll(() => {
    mkdirSync(join(folderPath, 'posts'))
    writeFileSync(join(folderPath, 'fila.json'), JSON.stringify(QUEUE))

    for (const post of [HASHTAG_POST, CREATOR_POST, SPEECH_ONLY_POST, DOUBTFUL_POST]) {
      writeFileSync(join(folderPath, 'posts', `${post.codigo}.json`), JSON.stringify(post))
    }

    reading = readPostFiles(folderPath)
  })

  afterAll(() => rmSync(folderPath, { recursive: true, force: true }))

  function findBody({ codigo }: { codigo: string }) {
    const found = reading.posts.find(({ code }) => code === codigo)

    if (!found) {
      throw new Error(`post ${codigo} was not read`)
    }

    return found.body
  }

  it('builds bodies accepted by the post route, with a reason for every empty field', () => {
    for (const { code, body } of reading.posts) {
      const delivery = instagramPostDeliverySchema.parse(body)
      const post = buildInstagramPost({ collectionId: createID('collection'), code, delivery })
      const topics = (delivery.topics ?? []).map((topic) => ({
        ...topic,
        collectionId: post.collectionId,
        code,
      }))

      expect(() =>
        validateInstagramPost({ post, delivered: post, topics, isCompetitorAccount: false }),
      ).not.toThrow()
    }
  })

  function readChangedPost(changes: object) {
    const singlePath = mkdtempSync(join(tmpdir(), 'post-file-'))
    mkdirSync(join(singlePath, 'posts'))
    writeFileSync(join(singlePath, 'fila.json'), JSON.stringify(QUEUE))
    writeFileSync(
      join(singlePath, 'posts', `${HASHTAG_POST.codigo}.json`),
      JSON.stringify({ ...HASHTAG_POST, ...changes }),
    )
    const [post] = readPostFiles(singlePath).posts
    rmSync(singlePath, { recursive: true, force: true })

    return post.body
  }

  it('sends the topic as confirmed or not, with where the post came from', () => {
    const [creator, hashtag] = [CREATOR_POST, HASHTAG_POST].map(findBody)

    expect(creator.topics).toMatchObject([
      { topic: 'minutes-and-summary', confirmed: false, origin: 'video-tab', source: 'mpaige13' },
    ])
    expect(creator).toMatchObject({ accountType: 'brand', language: null })
    expect(creator.notMeasured?.language).toContain('idioma da busca não vale')
    expect(hashtag.topics).toMatchObject([
      { confirmed: true, origin: 'hashtag', source: 'meetingnotes' },
    ])
    expect(hashtag).toMatchObject({
      accountType: null,
      language: 'pt',
      publishedAtSource: 'link-code',
      facts: { publicPageViews: null, speechLanguage: 'en', asksForWordComment: null },
    })
    expect(hashtag.notMeasured).toMatchObject({
      accountType: 'a leitura não separa criador de empresa',
      'facts.publicPageViews': 'a página pública não trouxe',
      'facts.asksForWordComment': 'a leitura não anotou se o post pede uma palavra',
      'claudeReading.opening': 'leitura visual não feita',
    })
  })

  it('sends the whole speech of any account, brand or not', () => {
    const speech = [{ startSeconds: 0, endSeconds: 1, text: 'Hello' }]

    for (const post of [HASHTAG_POST, CREATOR_POST]) {
      const body = findBody(post)

      expect(body.facts?.speech).toEqual(speech)
      expect(body.notMeasured).not.toHaveProperty(['facts.speech'])
    }
  })

  it.each([
    {
      scenario: 'the reading gave a reason for the speech',
      changes: {
        fala: null,
        nao_medido: { fala: 'o vídeo não tem fala', video_arquivo: 'sem video_url' },
      },
      reason: 'o vídeo não tem fala',
    },
    {
      scenario: 'only the video file is missing',
      changes: { fala: null, nao_medido: { video_arquivo: 'sem video_url' } },
      reason: 'sem video_url',
    },
    {
      scenario: 'the reading gave no reason',
      changes: { fala: undefined, nao_medido: {} },
      reason: 'a leitura não registrou a fala',
    },
    {
      scenario: 'the speech is an empty list',
      changes: { fala: [], nao_medido: {} },
      reason: 'a leitura não registrou a fala',
    },
  ])('sends no speech with its reason when $scenario', ({ changes, reason }) => {
    const body = readChangedPost(changes)

    expect(body.facts?.speech).toBeNull()
    expect(body.notMeasured?.['facts.speech']).toBe(reason)
  })

  it('tells that the post asks to comment a word, without a reason', () => {
    const body = readChangedPost({ pede_palavra: true })

    expect(body.facts?.asksForWordComment).toBe(true)
    expect(body.notMeasured).not.toHaveProperty(['facts.asksForWordComment'])
  })

  it('takes the language of the author and falls back to the language of the audio', () => {
    expect(findBody(HASHTAG_POST)).toMatchObject({
      language: 'pt',
      facts: { speechLanguage: 'en' },
    })
    expect(findBody(SPEECH_ONLY_POST)).toMatchObject({ language: 'en' })
  })

  it('gives the missing video file as the reason of the fields the visual reading fills', () => {
    const creator = findBody(CREATOR_POST)

    expect(creator.notMeasured).toMatchObject({
      'facts.screenText': 'a página não trouxe video_url',
      'facts.ending': 'a página não trouxe video_url',
      'claudeReading.opening': 'a página não trouxe video_url',
      'claudeReading.structure': 'a página não trouxe video_url',
      'claudeReading.whyItWorked': 'a página não trouxe video_url',
    })
  })

  it('leaves a post without topic answer waiting and lists the fields with no place', () => {
    expect(reading.posts).toHaveLength(3)
    expect(reading.awaiting).toEqual([{ code: DOUBTFUL_POST.codigo, reason: 'sem dado' }])
    expect(reading.unfittedFields).toEqual({ tema_nome: 4, fora_do_acervo: 1 })
  })
})
