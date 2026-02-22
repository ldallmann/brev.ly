import { db } from '@/infra/db'
import { links } from '@/infra/db/schemas'
import { type Either, left, right } from '@/infra/shared/either'
import { eq } from 'drizzle-orm'
import { z } from 'zod'
import { InvalidShortCodeFormat } from './errors/invalid-short-code-format'
import { LinkAlreadyExists } from './errors/link-already-exists'

const createLinkInput = z.object({
  originalUrl: z.string().url(),
  shortCode: z.string().min(1).max(50).regex(/^[a-zA-Z0-9-]+$/, {
    message: 'O código curto deve conter apenas caracteres alfanuméricos e hífens'
  }),
})

type CreateLinkInput = z.input<typeof createLinkInput>

type CreateLinkOutput = {
  id: string
  originalUrl: string
  shortCode: string
  clickCount: number
  createdAt: Date
}

export async function createLink(
  input: CreateLinkInput
): Promise<Either<InvalidShortCodeFormat | LinkAlreadyExists, CreateLinkOutput>> {
  const { originalUrl, shortCode } = createLinkInput.parse(input)

  if (!/^[a-zA-Z0-9-]+$/.test(shortCode) || shortCode.length < 1 || shortCode.length > 50) {
    return left(new InvalidShortCodeFormat(shortCode))
  }

  const existingLink = await db
    .select()
    .from(links)
    .where(eq(links.shortCode, shortCode))
    .limit(1)

  if (existingLink.length > 0) {
    return left(new LinkAlreadyExists(shortCode))
  }

  const [createdLink] = await db
    .insert(links)
    .values({
      originalUrl,
      shortCode,
    })
    .returning()

  return right({
    id: createdLink.id,
    originalUrl: createdLink.originalUrl,
    shortCode: createdLink.shortCode,
    clickCount: createdLink.clickCount,
    createdAt: createdLink.createdAt,
  })
}
