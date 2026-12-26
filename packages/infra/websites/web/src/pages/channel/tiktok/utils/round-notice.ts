import { TiktokRoundStatus } from '@/api/models/tiktok'

export function describeRoundNotice(status: TiktokRoundStatus, missingCount: number | undefined): string {
  if (status === TiktokRoundStatus.COMPLETE) {
    return 'para uma nova rodada, refaça as consultas e copie o prompt'
  }

  if (!missingCount) {
    return 'rodada parcial: anote as consultas que faltam e copie o prompt para completar'
  }

  return missingCount === 1
    ? 'rodada parcial: falta 1 consulta; anote-a e copie o prompt para completar'
    : `rodada parcial: faltam ${missingCount} consultas; anote-as e copie o prompt para completar`
}
