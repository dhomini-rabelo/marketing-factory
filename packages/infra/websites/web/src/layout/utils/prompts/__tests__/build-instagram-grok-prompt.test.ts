import {
  InstagramCollectionStatus,
  InstagramHashtagStatus,
  InstagramLanguage,
  InstagramStepStatus,
  InstagramTopic,
} from '@/api/models/instagram'
import { buildInstagramGrokPrompt } from '@/layout/utils/prompts/build-instagram-grok-prompt'
import { buildInstagramGrokCreatorExample } from '@/layout/utils/prompts/instagram-creator-example'
import {
  INSTAGRAM_ACCOUNT_CANDIDATES,
  INSTAGRAM_HASHTAGS,
  INSTAGRAM_RESERVE_HASHTAGS,
  type InstagramPromptCollection,
} from '@/layout/utils/prompts/instagram-prompt-text'
import { buildInstagramSessionExample } from '@/layout/utils/prompts/instagram-session-example'
import { describe, expect, it } from 'vitest'

const input = { apiUrl: 'http://api.test', projectId: 'project-1' }
const collectionsUrl = 'http://api.test/projects/project-1/channels/instagram/collections'
const unfilled = ['(ainda vazio)', 'PREENCHIDO PELO APP', 'AAAA-MM-DD', 'undefined', 'NaN']

const collection: InstagramPromptCollection = {
  progress: {
    id: 'collection-9',
    startedAt: '2026-01-02',
    status: InstagramCollectionStatus.PARTIAL,
    steps: [{ step: 1, status: InstagramStepStatus.HALF, sessions: 2, missing: [] }],
    pages: {
      grok: { used: 47, limit: 120 },
      claudeInstagram: { used: 0, limit: 500 },
      external: { used: 0, limit: 100 },
    },
    posts: { total: 0, discarded: 0, partial: 0, awaitingRead: 0 },
  },
  links: {
    links: [],
    profiles: [],
    hashtags: [
      {
        tag: 'meetingnotes',
        topic: InstagramTopic.MINUTES_AND_SUMMARY,
        language: InstagramLanguage.ENGLISH,
        status: InstagramHashtagStatus.APPROVED,
        reason: null,
      },
    ],
    notMeasured: [],
    selected: [],
  },
}

describe('instagram grok prompt', () => {
  it('asks for one approval and opens the collection when there is none', () => {
    const prompt = buildInstagramGrokPrompt({ ...input, collection: null })

    for (const { handle } of INSTAGRAM_ACCOUNT_CANDIDATES) {
      expect(prompt).toContain(`@${handle}`)
    }
    for (const tag of [...INSTAGRAM_HASHTAGS, ...INSTAGRAM_RESERVE_HASHTAGS]) {
      expect(prompt).toContain(`#${tag}`)
    }
    expect(prompt).not.toContain('#reuniaocomia')
    expect(prompt).toContain('COMECE ASSIM: UMA APROVAÇÃO SÓ')
    expect(prompt).toContain(`POST ${collectionsUrl}`)
    expect(prompt).toContain('A próxima sessão é a 1 e a próxima página da coleta é a de número 1.')
    expect(prompt).toContain('restam 120 de 120 páginas')
    expect(prompt).toContain('No máximo 30 páginas por conversa e 120 em toda a coleta')
    expect(prompt).toContain('pode haver uma sessão a mais')
    expect(prompt).toContain('esperar pelo menos 24 horas')
    expect(prompt).toContain('BLOCO DA ETAPA 1')
    expect(prompt).toContain('43 de hashtags + 27 vídeos abertos + 29 abas de criadores + 7 de')
    for (const text of unfilled) {
      expect(prompt).not.toContain(text)
    }
  })

  it('continues the open collection from where it stopped', () => {
    const prompt = buildInstagramGrokPrompt({ ...input, collection })

    expect(prompt).toContain(
      'A próxima sessão é a 3 e a próxima página da coleta é a de número 48.',
    )
    expect(prompt).toContain('restam 73 de 120 páginas (47 usadas)')
    expect(prompt).toContain(`PUT ${collectionsUrl}/collection-9/steps/1/sessions/3`)
    expect(prompt).toContain('Hashtags já aprovadas: #meetingnotes.')
    expect(prompt).toContain('coleta: 2026-01-02 | etapa: 1')
    expect(prompt).not.toContain(`POST ${collectionsUrl}`)
    for (const text of unfilled) {
      expect(prompt).not.toContain(text)
    }
  })

  it('asks again about a saved profile that is not linked to a brand', () => {
    const profile = {
      handle: 'otter.ai',
      competitorId: null,
      confirmationEvidence: null,
      language: null,
      followers: null,
      followersReadAt: null,
      followersSource: null,
      notMeasured: {},
    }
    const prompt = buildInstagramGrokPrompt({
      ...input,
      collection: { ...collection, links: { ...collection.links, profiles: [profile] } },
    })

    expect(prompt).toMatch(/Contas a confirmar: [^\n]*@otter\.ai/)
  })

  it('reads one session per conversation and asks for a new one', () => {
    const prompt = buildInstagramGrokPrompt({ ...input, collection })

    expect(prompt).toContain('cada conversa faz uma sessão só')
    expect(prompt).toContain('Copie o prompt de novo no app e cole em uma conversa nova')
    expect(prompt).toContain('a sessão é a seguinte à do último bloco')
    expect(prompt).not.toContain('espere a pessoa responder "continue"')
    expect(prompt).not.toContain('Responda continue para a próxima')
  })

  it('repeats the date of the first pasted block in the next blocks', () => {
    for (const current of [null, collection]) {
      const prompt = buildInstagramGrokPrompt({ ...input, collection: current })

      expect(prompt).toContain('a data da linha coleta: é a mesma do primeiro bloco colado')
    }
  })

  it('carries the example body of the session', () => {
    const prompt = buildInstagramGrokPrompt({ ...input, collection })
    const example = buildInstagramSessionExample({
      collectionStartedAt: '2000-01-01',
      session: 3,
      firstPage: 48,
    })

    expect(prompt).toContain(JSON.stringify(example, null, 2))
  })

  it('keeps a page line in the block and an empty list when nothing is missing', () => {
    const prompt = buildInstagramGrokPrompt({ ...input, collection })

    expect(prompt).toContain('PAGINA | pg=número | link=...')
    expect(prompt).toContain('Lista vazia quando não faltar leitura')
    expect(prompt).toContain('grave no app o que ainda não estiver lá')
  })

  it('records the creator of an opened video with what was seen with login', () => {
    const prompt = buildInstagramGrokPrompt({ ...input, collection })
    const example = buildInstagramGrokCreatorExample({ readDate: '2000-01-01' })

    expect(prompt).toContain(`PUT ${collectionsUrl}/collection-9/creators/{@ do criador`)
    expect(prompt).toContain(`GET ${collectionsUrl}/collection-9/creators`)
    expect(prompt).toContain('o autor de um vídeo que você abriu com login')
    expect(prompt).toContain('Não abra página a mais para isso')
    expect(prompt).toContain('[] quer dizer que você olhou e não viu sinal nenhum')
    expect(prompt).toContain(JSON.stringify(example, null, 2))
  })

  it('demands the language spoken in the video for the creator', () => {
    const prompt = buildInstagramGrokPrompt({ ...input, collection })

    expect(prompt).toContain('language é o idioma falado no vídeo')
    expect(prompt).toContain('Nunca o da bio, do nome, da legenda, da hashtag ou o da busca')
    expect(prompt).toContain('Sem isso, não grave nem entregue esse criador')
  })

  it('puts the creator in the text block when the app is out of reach', () => {
    const prompt = buildInstagramGrokPrompt({ ...input, collection: null })

    expect(prompt).toContain('CRIADOR | autor=@...')
    expect(prompt).toContain('idioma_falado=pt, en ou other')
    expect(prompt).toContain('inclusive as de PAGINA, de CRIADOR e de NÃO MEDIDO')
  })
})
