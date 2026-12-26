import { FieldErrorCode } from '@domain/projects/application/errors/fields-validation-error'
import { checkOption, validateFieldIssues } from '@domain/projects/application/validation/field-issues'

export const POST_IMAGE_MIMES = ['image/png', 'image/jpeg', 'image/webp']
export const POST_IMAGE_SLOTS = [1, 2, 3, 4]
export const POST_IMAGE_MAX_BYTES = 5 * 1024 * 1024

export function validatePostImageFields(input: { slot: number; mime: string; size: number }): void {
  validateFieldIssues([
    checkOption({
      field: 'slot',
      value: String(input.slot),
      options: POST_IMAGE_SLOTS.map(String),
    }),
    checkOption({ field: 'file', value: input.mime, options: POST_IMAGE_MIMES }),
    input.size === 0 ? { field: 'file', code: FieldErrorCode.REQUIRED } : null,
    input.size > POST_IMAGE_MAX_BYTES
      ? { field: 'file', code: FieldErrorCode.TOO_LARGE, variables: [String(POST_IMAGE_MAX_BYTES)] }
      : null,
  ])
}
