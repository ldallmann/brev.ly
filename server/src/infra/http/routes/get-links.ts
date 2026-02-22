import { getLinks } from '@/app/functions/get-links'
import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod'
import { z } from 'zod'

export const getLinksRoute: FastifyPluginAsyncZod = async server => {
  server.get(
    '/links',
    {
      schema: {
        summary: 'Lista todos os links',
        tags: ['links'],
        response: {
          200: z.array(
            z.object({
              id: z.string(),
              originalUrl: z.string(),
              shortCode: z.string(),
              clickCount: z.number(),
              createdAt: z.string(),
            })
          ),
        },
      },
    },
    async (request, reply) => {
      const links = await getLinks()

      return reply.status(200).send(
        links.map(link => ({
          id: link.id,
          originalUrl: link.originalUrl,
          shortCode: link.shortCode,
          clickCount: link.clickCount,
          createdAt: link.createdAt.toISOString(),
        }))
      )
    }
  )
}
