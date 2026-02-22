import { db } from '@/infra/db'
import { links } from '@/infra/db/schemas'
import { type Either, left, right } from '@/infra/shared/either'
import { eq } from 'drizzle-orm'
import { z } from 'zod'
import { LinkNotFound } from './errors/link-not-found'

const getLinkByCodeInput = z.object({
  shortCode: z.string(),
})

type GetLinkByCodeInput = z.input<typeof getLinkByCodeInput>

type GetLinkByCodeOutput = {
  id: string
  originalUrl: string
  shortCode: string
  clickCount: number
  createdAt: Date
}

export async function getLinkByCode(
  input: GetLinkByCodeInput
): Promise<Either<LinkNotFound, GetLinkByCodeOutput>> {
  const { shortCode } = getLinkByCodeInput.parse(input)

  const link = await db
    .select({
      id: links.id,
      originalUrl: links.originalUrl,
      shortCode: links.shortCode,
      clickCount: links.clickCount,
      createdAt: links.createdAt,
    })
    .from(links)
    .where(eq(links.shortCode, shortCode))
    .limit(1)

  if (link.length === 0) {
    return left(new LinkNotFound(shortCode))
  }

  return right(link[0])
}
