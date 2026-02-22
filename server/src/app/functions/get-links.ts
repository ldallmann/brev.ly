import { db } from '@/infra/db'
import { links } from '@/infra/db/schemas'
import { desc } from 'drizzle-orm'

type GetLinksOutput = {
  id: string
  originalUrl: string
  shortCode: string
  clickCount: number
  createdAt: Date
}[]

export async function getLinks(): Promise<GetLinksOutput> {
  const allLinks = await db
    .select({
      id: links.id,
      originalUrl: links.originalUrl,
      shortCode: links.shortCode,
      clickCount: links.clickCount,
      createdAt: links.createdAt,
    })
    .from(links)
    .orderBy(desc(links.createdAt))

  return allLinks
}
