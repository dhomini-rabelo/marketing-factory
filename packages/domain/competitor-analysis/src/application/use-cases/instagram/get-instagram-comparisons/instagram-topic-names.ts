import { normalizeInstagramSubject } from '@domain/competitor-analysis/application/utils/normalize-instagram-subject'
import { InstagramTopic } from '@domain/competitor-analysis/enterprise/entities/instagram-topic'

export const INSTAGRAM_TOPIC_NAMES: Record<InstagramTopic, string> = {
  [InstagramTopic.AI_MEETING_NOTES]: 'anotar reunião com IA',
  [InstagramTopic.MINUTES_AND_SUMMARY]: 'ata e resumo',
  [InstagramTopic.TRANSCRIPTION]: 'transcrever áudio e vídeo',
  [InstagramTopic.MEETING_TOOL_COMPARISON]: 'comparar ferramentas de reunião',
  [InstagramTopic.AI_RECORDERS]: 'gravadores e canetas com IA',
  [InstagramTopic.RECORDING_PRIVACY]: 'privacidade ao gravar',
  [InstagramTopic.UNPRODUCTIVE_MEETINGS]: 'reuniões improdutivas',
  [InstagramTopic.CORPORATE_HUMOR]: 'humor corporativo',
  [InstagramTopic.REMOTE_WORK]: 'trabalho remoto',
  [InstagramTopic.TIME_MANAGEMENT]: 'gestão do tempo',
  [InstagramTopic.MEETING_COMMUNICATION]: 'comunicação em reunião',
  [InstagramTopic.FOREIGN_LANGUAGE_MEETINGS]: 'reunião em outro idioma',
  [InstagramTopic.AI_TOOLS]: 'ferramentas de IA',
  [InstagramTopic.CHATGPT_AT_WORK]: 'ChatGPT no trabalho',
  [InstagramTopic.AUTOMATION]: 'automação',
  [InstagramTopic.NOTION_AND_NOTES]: 'Notion e notas',
  [InstagramTopic.MEET_ZOOM_TEAMS]: 'Meet, Zoom e Teams',
  [InstagramTopic.SALES]: 'vendas',
  [InstagramTopic.RECRUITING]: 'recrutamento',
  [InstagramTopic.LEADERSHIP]: 'liderança',
  [InstagramTopic.PROJECT_MANAGEMENT]: 'gestão de projetos',
  [InstagramTopic.CUSTOMER_SUCCESS]: 'sucesso do cliente',
  [InstagramTopic.CONSULTANTS_FREELANCERS]: 'consultores e freelancers',
  [InstagramTopic.CLASSES_AND_STUDIES]: 'aulas e estudos',
}

const WHOLE_TOPIC_SUBJECTS = new Set(
  Object.values(InstagramTopic).flatMap((topic) =>
    [topic, topic.replace(/-/g, ' '), INSTAGRAM_TOPIC_NAMES[topic]].map(
      normalizeInstagramSubject,
    ),
  ),
)

export function isInstagramWholeTopic(subject: string): boolean {
  return WHOLE_TOPIC_SUBJECTS.has(normalizeInstagramSubject(subject))
}
