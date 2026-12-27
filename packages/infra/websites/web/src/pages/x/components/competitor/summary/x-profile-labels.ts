import { XHandleSource, XProfileStatus, XVerification } from '@/api/models/x-competitor'

export const X_HANDLE_SOURCE_LABELS: Record<XHandleSource, string> = {
  [XHandleSource.OFFICIAL_SITE]: 'site oficial',
  [XHandleSource.X_SEARCH]: 'busca no X',
  [XHandleSource.USER]: 'informado por você',
}

export const X_VERIFICATION_LABELS: Record<XVerification, string> = {
  [XVerification.NONE]: 'sem selo',
  [XVerification.BLUE]: 'selo azul',
  [XVerification.GOLD]: 'selo dourado',
  [XVerification.GREY]: 'selo cinza',
  [XVerification.UNKNOWN]: 'selo não mostrado',
}

export const X_NO_ACCOUNT_LABELS: Record<
  Exclude<XProfileStatus, XProfileStatus.FOUND>,
  string
> = {
  [XProfileStatus.NOT_FOUND]: 'Sem conta no X',
  [XProfileStatus.UNAVAILABLE]: 'Conta indisponível',
}
