import type {
  InstagramCreator,
  InstagramCreatorConnection,
  InstagramCreatorFollowers,
  InstagramCreatorFoundThrough,
} from '@domain/competitor-analysis/enterprise/entities/instagram-creator'

type Delivered<Value, DateField extends keyof Value> = Omit<Value, DateField> &
  Record<DateField, string>

type MeasuredCreatorFields = Pick<
  InstagramCreator,
  'accountType' | 'area' | 'areaDetail' | 'audience' | 'profileUnavailable' | 'hasPartnershipNotice'
>

export type InstagramCreatorDelivery = Pick<InstagramCreator, 'language'> &
  Partial<MeasuredCreatorFields> & {
    readAt: string
    followers?: Delivered<InstagramCreatorFollowers, 'readAt'> | null
    foundThrough: Delivered<InstagramCreatorFoundThrough, 'foundAt'>[]
    connections?: Delivered<InstagramCreatorConnection, 'readAt'>[] | null
    notMeasured?: Record<string, string>
  }
