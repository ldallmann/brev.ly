import { db } from '@/infra/db'
import { links } from '@/infra/db/schemas'
import { type Either, left, right } from '@/infra/shared/either'
import { eq } from 'drizzle-orm'
import { z } from 'zod'
import { LinkNotFound } from './errors/link-not-found'

const deleteLinkInput = z.object({
  id: z.string(),
})

type DeleteLinkInput = z.input<typeof deleteLinkInput>

export async function deleteLink(
  input: DeleteLinkInput
): Promise<Either<LinkNotFound, void>> {
  const { id } = deleteLinkInput.parse(input)

  const existingLink = await db
    .select()
    .from(links)
    .where(eq(links.id, id))
    .limit(1)

  if (existingLink.length === 0) {
    return left(new LinkNotFound(id))
  }

  await db.delete(links).where(eq(links.id, id))

  return right(undefined)
}
