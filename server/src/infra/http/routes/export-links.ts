import { exportLinks } from '@/app/functions/export-links'
import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod'
import { z } from 'zod'

export const exportLinksRoute: FastifyPluginAsyncZod = async server => {
  server.get(
    '/links/export',
    {
      schema: {
        summary: 'Exporta links em CSV',
        tags: ['links'],
        response: {
          200: z.object({
            url: z.string().url(),
          }),
        },
      },
    },
    async (request, reply) => {
      const { url } = await exportLinks()

      return reply.status(200).send({ url })
    }
  )
}
