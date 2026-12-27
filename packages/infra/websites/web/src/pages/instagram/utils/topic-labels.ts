import { InstagramTopic } from '@/api/models/instagram'

export const TOPIC_LABELS: Record<InstagramTopic, string> = {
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

export type InstagramTopicGroup = {
  name: string
  topics: InstagramTopic[]
}

export const TOPIC_GROUPS: InstagramTopicGroup[] = [
  {
    name: 'Sobre a categoria',
    topics: [
      InstagramTopic.AI_MEETING_NOTES,
      InstagramTopic.MINUTES_AND_SUMMARY,
      InstagramTopic.TRANSCRIPTION,
      InstagramTopic.MEETING_TOOL_COMPARISON,
      InstagramTopic.AI_RECORDERS,
      InstagramTopic.RECORDING_PRIVACY,
    ],
  },
  {
    name: 'Sobre o dia de trabalho',
    topics: [
      InstagramTopic.UNPRODUCTIVE_MEETINGS,
      InstagramTopic.CORPORATE_HUMOR,
      InstagramTopic.REMOTE_WORK,
      InstagramTopic.TIME_MANAGEMENT,
      InstagramTopic.MEETING_COMMUNICATION,
      InstagramTopic.FOREIGN_LANGUAGE_MEETINGS,
    ],
  },
  {
    name: 'Sobre IA e organização',
    topics: [
      InstagramTopic.AI_TOOLS,
      InstagramTopic.CHATGPT_AT_WORK,
      InstagramTopic.AUTOMATION,
      InstagramTopic.NOTION_AND_NOTES,
      InstagramTopic.MEET_ZOOM_TEAMS,
    ],
  },
  {
    name: 'Sobre profissões',
    topics: [
      InstagramTopic.SALES,
      InstagramTopic.RECRUITING,
      InstagramTopic.LEADERSHIP,
      InstagramTopic.PROJECT_MANAGEMENT,
      InstagramTopic.CUSTOMER_SUCCESS,
      InstagramTopic.CONSULTANTS_FREELANCERS,
      InstagramTopic.CLASSES_AND_STUDIES,
    ],
  },
]
