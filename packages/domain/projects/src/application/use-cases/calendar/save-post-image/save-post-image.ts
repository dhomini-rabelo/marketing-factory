import { DangerErrors, DomainError, UseCase, createID } from '@domain/base'
import type { ProjectsRepos } from '@domain/projects/application/types/repositories'
import { validatePostImageFields } from '@domain/projects/application/validation/post-image'
import {
  CALENDAR_DOCUMENT_TITLE,
  CALENDAR_POST_NOT_FOUND,
} from '@domain/projects/application/use-cases/calendar/mark-calendar-post/mark-calendar-post'
import { hasCalendarPost } from '@domain/projects/application/use-cases/calendar/mark-calendar-post/edit-calendar-table'
import { buildDocumentSlug } from '@domain/projects/application/use-cases/document/save-document/build-document-slug'
import { getNow } from '@modules/utils'

interface Payload {
  projectId: string
  date: string
  title: string
  slot: number
  mime: string
  data: Uint8Array
}

type Response = { slot: number; mime: string; size: number }

export class SaveCalendarPostImageUseCase implements UseCase<Payload, Response> {
  constructor(private readonly repos: Pick<ProjectsRepos, 'project' | 'document' | 'postImage'>) {}

  async execute(payload: Payload): Promise<Response> {
    const projectId = createID(payload.projectId)

    await this.repos.project.getOrThrow(projectId)

    const calendar = await this.repos.document.getOrThrow({
      projectId,
      slug: buildDocumentSlug(CALENDAR_DOCUMENT_TITLE),
    })

    if (!hasCalendarPost(calendar.props.body, payload)) {
      throw new DomainError({
        code: CALENDAR_POST_NOT_FOUND,
        errorType: DangerErrors.NOT_FOUND,
        variables: [payload.date, payload.title],
      })
    }

    validatePostImageFields({ slot: payload.slot, mime: payload.mime, size: payload.data.byteLength })

    await this.repos.postImage.save({
      projectId,
      date: payload.date,
      title: payload.title,
      slot: payload.slot,
      mime: payload.mime,
      data: payload.data,
      updatedAt: getNow(),
    })

    return { slot: payload.slot, mime: payload.mime, size: payload.data.byteLength }
  }
}
