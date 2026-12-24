import { FieldIssue, FieldsValidationError } from '@domain/projects'

export function validateFieldIssues(candidates: (FieldIssue | null)[]): void {
  const issues = candidates.filter((issue): issue is FieldIssue => issue !== null)

  if (issues.length > 0) {
    throw new FieldsValidationError(issues)
  }
}
