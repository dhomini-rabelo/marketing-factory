import { XStage, XTool, XRoundStatus } from '@/api/models/x'
import {
  type XBrandResponse,
  XBrandResponseAuthor,
  XBrandResponseStatus,
  XCtaType,
  XLinkDestination,
  XLinkPlacement,
  XMentionStance,
  XOpening,
  XPostFormat,
  XSignalKind,
  type XSpeaker,
  XSpeakerInterest,
  XSpeakerRelation,
  type XSwitch,
  XSwitchStatus,
} from '@/api/models/x-competitor'
import {
  XCertainty,
  XContentLanguage,
  XCreatorType,
  XDisclosure,
  XGapStrength,
  XVideoApproach,
} from '@/api/models/x-round-document'
import { formatXDate } from './format-x-date'

export const X_STAGE_LABELS: Record<XStage, string> = {
  [XStage.RECENT]: 'posts recentes',
  [XStage.BEST]: 'melhores posts',
  [XStage.INSIDE]: 'posts abertos',
  [XStage.CONVERSATIONS]: 'conversas',
  [XStage.MENTIONS]: 'menções',
  [XStage.REPUTATION]: 'reputação',
  [XStage.PEOPLE]: 'quem fala pela empresa',
}

export const X_TOOL_LABELS: Record<XTool, string> = {
  [XTool.GROK_BOT]: 'Grok bot',
  [XTool.CLAUDE_CODE]: 'Claude Code',
  [XTool.EXAMPLE]: 'Exemplo',
}

export const X_ROUND_STATUS_LABELS: Record<XRoundStatus, string> = {
  [XRoundStatus.COMPLETE]: 'Completa',
  [XRoundStatus.PARTIAL]: 'Parcial',
}

export const X_OPENING_LABELS: Record<XOpening, string> = {
  [XOpening.SITUATION]: 'Situação',
  [XOpening.DEMO]: 'Demonstração',
  [XOpening.ANNOUNCEMENT]: 'Novidade',
  [XOpening.NUMBER]: 'Número',
  [XOpening.OPINION]: 'Opinião',
  [XOpening.QUESTION]: 'Pergunta',
  [XOpening.OTHER]: 'Outra',
}

export const X_FORMAT_LABELS: Record<XPostFormat, string> = {
  [XPostFormat.TEXT]: 'Texto',
  [XPostFormat.IMAGE]: 'Imagem',
  [XPostFormat.GIF]: 'GIF',
  [XPostFormat.VIDEO]: 'Vídeo',
  [XPostFormat.POLL]: 'Enquete',
  [XPostFormat.ARTICLE]: 'Artigo',
  [XPostFormat.OTHER]: 'Outro',
}

export const X_CTA_LABELS: Record<XCtaType, string> = {
  [XCtaType.TRIAL]: 'Teste do produto',
  [XCtaType.GUIDE]: 'Guia',
  [XCtaType.DEMO_REQUEST]: 'Pedido de demonstração',
  [XCtaType.REPLY]: 'Resposta',
  [XCtaType.NONE]: 'Sem chamada',
  [XCtaType.OTHER]: 'Outra',
}

export const X_DESTINATION_LABELS: Record<XLinkDestination | 'none', string> = {
  [XLinkDestination.HOME]: 'Página inicial',
  [XLinkDestination.GUIDE]: 'Guia',
  [XLinkDestination.TRIAL]: 'Teste do produto',
  [XLinkDestination.DEMO_REQUEST]: 'Pedido de demonstração',
  [XLinkDestination.PRICING]: 'Preços',
  [XLinkDestination.OTHER]: 'Outro destino',
  none: 'Sem link',
}

export const X_DURATION_LABELS = {
  up_to_30: 'Até 30 s',
  '31_to_60': 'De 31 a 60 s',
  over_60: 'Mais de 60 s',
}

export const X_PLACEMENT_LABELS: Record<XLinkPlacement, string> = {
  [XLinkPlacement.POST]: 'Link no post',
  [XLinkPlacement.FIRST_REPLY]: 'Link na primeira resposta',
}

export const X_SIGNAL_KIND_LABELS: Record<XSignalKind, string> = {
  [XSignalKind.QUESTION]: 'Dúvida',
  [XSignalKind.COMPLAINT]: 'Reclamação',
  [XSignalKind.OBJECTION]: 'Objeção',
  [XSignalKind.REQUEST]: 'Pedido',
  [XSignalKind.PRAISE]: 'Elogio',
}

export const X_STANCE_LABELS: Record<XMentionStance, string> = {
  [XMentionStance.PRAISE]: 'Elogio',
  [XMentionStance.CRITICISM]: 'Crítica',
  [XMentionStance.COMPARISON]: 'Comparação',
  [XMentionStance.NEUTRAL]: 'Neutra',
}

export const X_APPROACH_LABELS: Record<XVideoApproach, string> = {
  [XVideoApproach.TUTORIAL]: 'Tutorial',
  [XVideoApproach.REVIEW]: 'Avaliação',
  [XVideoApproach.COMPARISON]: 'Comparação',
  [XVideoApproach.TOOL_LIST]: 'Lista de ferramentas',
  [XVideoApproach.NEWS]: 'Notícia',
  [XVideoApproach.DEMO]: 'Demonstração',
  [XVideoApproach.OPINION]: 'Opinião',
  [XVideoApproach.OTHER]: 'Outro',
}

export const X_CREATOR_TYPE_LABELS: Record<XCreatorType, string> = {
  [XCreatorType.AI_CURATOR]: 'Curadoria de IA',
  [XCreatorType.EDUCATOR]: 'Ensino',
  [XCreatorType.PRODUCTIVITY]: 'Produtividade',
  [XCreatorType.DEVELOPER]: 'Desenvolvimento',
  [XCreatorType.FOUNDER]: 'Fundação de empresa',
  [XCreatorType.REVIEWER]: 'Avaliação de ferramentas',
  [XCreatorType.SALES_MARKETING]: 'Vendas e marketing',
  [XCreatorType.OTHER]: 'Outro',
}

export const X_LANGUAGE_LABELS: Record<XContentLanguage, string> = {
  [XContentLanguage.PT]: 'Português',
  [XContentLanguage.EN]: 'Inglês',
}

export const X_DISCLOSURE_LABELS: Record<XDisclosure, string> = {
  [XDisclosure.DECLARED]: 'Publicidade declarada',
  [XDisclosure.NOT_DECLARED]: 'Sem aviso de publicidade',
  [XDisclosure.UNCLEAR]: 'Não deu para saber',
}

export const X_GAP_STRENGTH_LABELS: Record<XGapStrength, string> = {
  [XGapStrength.STRONG]: 'forte',
  [XGapStrength.MEDIUM]: 'média',
  [XGapStrength.WEAK]: 'fraca',
}

export const X_CERTAINTY_LABELS: Record<XCertainty, string> = {
  [XCertainty.HIGH]: 'alta',
  [XCertainty.MEDIUM]: 'média',
  [XCertainty.LOW]: 'baixa',
}

export const X_INTEREST_LABELS: Record<XSpeakerInterest, string> = {
  [XSpeakerInterest.AD]: 'publicidade declarada',
  [XSpeakerInterest.AFFILIATE]: 'link de afiliado',
  [XSpeakerInterest.VENDOR]: 'vende concorrente ou serviço',
  [XSpeakerInterest.NONE_DECLARED]: 'não declarou interesse',
}

export const X_RELATION_LABELS: Record<XSpeakerRelation, string | null> = {
  [XSpeakerRelation.CUSTOMER]: 'cliente',
  [XSpeakerRelation.FORMER_CUSTOMER]: 'ex-cliente',
  [XSpeakerRelation.EVALUATING]: 'está avaliando',
  [XSpeakerRelation.UNKNOWN]: null,
}

export function getXInterestLabel(speaker: XSpeaker | null): string {
  return speaker ? X_INTEREST_LABELS[speaker.interest] : 'interesse não conferido'
}

export function getXBrandResponseLabel(response: XBrandResponse | null, readAt: string): string {
  switch (response?.status) {
    case XBrandResponseStatus.REPLIED:
      return response.by === XBrandResponseAuthor.PERSON
        ? 'alguém da empresa respondeu'
        : 'a marca respondeu'
    case XBrandResponseStatus.NONE_PUBLIC:
      return `sem resposta pública até ${formatXDate(readAt)}`
    case XBrandResponseStatus.UNAVAILABLE:
      return 'o X não mostrou as respostas'
    default:
      return 'resposta não conferida'
  }
}

export function getXSwitchLabel({ status, to }: Pick<XSwitch, 'status' | 'to'>): string {
  if (status === XSwitchStatus.SWITCHED) {
    return to ? `trocou por ${to}` : 'trocou'
  }

  return to ? `ameaça trocar por ${to}` : 'ameaça trocar'
}
