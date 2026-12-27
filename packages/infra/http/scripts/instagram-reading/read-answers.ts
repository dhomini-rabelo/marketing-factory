import { z } from 'zod'
import { instagramAnswerDeliverySchema } from '@infra/http/routes/instagram/answer-delivery-schema'
import { readCheckedFile } from './read-checked-file'

const ANSWERS_FILE = 'respostas.json'

const answerEntrySchema = z.strictObject({
  questionId: z.string().min(1),
  body: instagramAnswerDeliverySchema,
})

const answersFileSchema = z.strictObject({ answers: z.array(answerEntrySchema) })

export type AnswerEntry = z.input<typeof answerEntrySchema>

export function readAnswers(folderPath: string) {
  return readCheckedFile(folderPath, ANSWERS_FILE, answersFileSchema)?.answers ?? null
}
