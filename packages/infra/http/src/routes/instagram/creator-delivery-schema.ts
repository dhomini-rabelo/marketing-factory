import { z } from 'zod'
import {
  InstagramAccountType,
  InstagramCreatorArea,
  InstagramCreatorConnectionKind,
  InstagramCreatorFoundThroughKind,
  InstagramLanguage,
} from '@domain/competitor-analysis'
import {
  dateOrInstantSchema,
  instagramCollectionParamsSchema,
  instantSchema,
  nameSchema,
} from '@infra/http/routes/instagram/instagram-schemas'

const optionalTextSchema = z.string().nullable().optional()

const optionalFlagSchema = z.boolean().nullable().optional()

const followersSchema = z.strictObject({
  value: z.number().int().nonnegative(),
  asPublished: nameSchema,
  readAt: dateOrInstantSchema,
  sourceUrl: nameSchema,
  dateOnSource: z.string().nullable(),
  isInstagramOnly: z.literal(true),
})

const foundThroughSchema = z.strictObject({
  kind: z.enum(InstagramCreatorFoundThroughKind),
  source: nameSchema,
  url: nameSchema.nullable(),
  foundAt: dateOrInstantSchema,
})

const connectionSchema = z.strictObject({
  kind: z.enum(InstagramCreatorConnectionKind),
  brand: nameSchema,
  url: nameSchema,
  readAt: dateOrInstantSchema,
})

export const instagramCreatorDeliverySchema = z.strictObject({
  readAt: instantSchema,
  language: z.enum(InstagramLanguage),
  accountType: z.enum(InstagramAccountType).nullable().optional(),
  area: z.enum(InstagramCreatorArea).nullable().optional(),
  areaDetail: optionalTextSchema,
  audience: optionalTextSchema,
  profileUnavailable: optionalFlagSchema,
  followers: followersSchema.nullable().optional(),
  foundThrough: z.array(foundThroughSchema).min(1),
  connections: z.array(connectionSchema).nullable().optional(),
  hasPartnershipNotice: optionalFlagSchema,
  notMeasured: z.record(z.string(), z.string()).optional(),
})

export const instagramCreatorParamsSchema = instagramCollectionParamsSchema.extend({
  handle: z.string(),
})
