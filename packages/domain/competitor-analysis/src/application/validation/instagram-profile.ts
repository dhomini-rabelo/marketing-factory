import type { InstagramProfileRecord } from '@domain/competitor-analysis/application/use-cases/instagram/save-instagram-session/instagram-session-block'
import {
  checkOptionalUrl,
  checkRequiredWhen,
} from '@domain/competitor-analysis/application/validation/field-issues'
import type { FieldIssue } from '@domain/projects'

export function checkInstagramProfile(input: {
  profile: InstagramProfileRecord
  position: number
}): (FieldIssue | null)[] {
  const { profile, position } = input
  const prefix = `records[${position}]`
  const hasFollowers = profile.followers !== null && profile.followers !== undefined

  return [
    checkRequiredWhen({
      field: `${prefix}.followersReadAt`,
      value: profile.followersReadAt,
      isRequired: hasFollowers,
    }),
    checkRequiredWhen({
      field: `${prefix}.followersSource`,
      value: profile.followersSource,
      isRequired: hasFollowers,
    }),
    checkOptionalUrl({ field: `${prefix}.followersSource`, value: profile.followersSource }),
    checkRequiredWhen({
      field: `${prefix}.confirmationEvidence`,
      value: profile.confirmationEvidence,
      isRequired: Boolean(profile.competitorId),
    }),
  ]
}
