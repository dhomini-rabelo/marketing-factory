import { DangerErrors, DomainError, UseCase, createID } from '@domain/base'
import type { ProjectsRepos } from '@domain/projects/application/types/repositories'
import { buildDocumentSlug } from '@domain/projects/application/use-cases/document/save-document/build-document-slug'
import { setCalendarPostStatus } from '@domain/projects/application/use-cases/calendar/mark-calendar-post/edit-calendar-table'
import { Document } from '@domain/projects/enterprise/entities/document'
import { getNow } from '@modules/utils'

export const CALENDAR_DOCUMENT_TITLE = 'Calendário de posts'
export const CALENDAR_POST_NOT_FOUND = 'CALENDAR_POST_NOT_FOUND'

interface Payload {
  projectId: string
  date: string
  title: string
  generated: boolean
}

type Response = { date: string; title: string; generated: boolean }

export class MarkCalendarPostUseCase implements UseCase<Payload, Response> {
  constructor(private readonly repos: Pick<ProjectsRepos, 'project' | 'document'>) {}

  async execute(payload: Payload): Promise<Response> {
    const projectId = createID(payload.projectId)

    await this.repos.project.getOrThrow(projectId)

    const calendar = await this.repos.document.getOrThrow({
      projectId,
      slug: buildDocumentSlug(CALENDAR_DOCUMENT_TITLE),
    })
    const body = setCalendarPostStatus(calendar.props.body, payload)

    if (body === null) {
      throw new DomainError({
        code: CALENDAR_POST_NOT_FOUND,
        errorType: DangerErrors.NOT_FOUND,
        variables: [payload.date, payload.title],
      })
    }

    await this.repos.document.saveByTitle(
      Document.create({ ...calendar.props, body, updatedAt: getNow() }),
    )

    return { date: payload.date, title: payload.title, generated: payload.generated }
  }
}
