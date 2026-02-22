import { db } from '@/infra/db'
import { links } from '@/infra/db/schemas'
import { type Either, left, right } from '@/infra/shared/either'
import { eq, sql } from 'drizzle-orm'
import { z } from 'zod'
import { LinkNotFound } from './errors/link-not-found'

const incrementClicksInput = z.object({
  shortCode: z.string(),
})

type IncrementClicksInput = z.input<typeof incrementClicksInput>

export async function incrementClicks(
  input: IncrementClicksInput
): Promise<Either<LinkNotFound, void>> {
  const { shortCode } = incrementClicksInput.parse(input)

  const result = await db.transaction(async (tx) => {
    const existingLink = await tx
      .select()
      .from(links)
      .where(eq(links.shortCode, shortCode))
      .limit(1)

    if (existingLink.length === 0) {
      return left(new LinkNotFound(shortCode))
    }

    await tx
      .update(links)
      .set({
        clickCount: sql`${links.clickCount} + 1`,
      })
      .where(eq(links.shortCode, shortCode))

    return right(undefined)
  })

  return result
}
