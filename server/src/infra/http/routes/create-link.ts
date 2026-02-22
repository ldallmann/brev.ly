import { createLink } from '@/app/functions/create-link'
import { unwrapEither } from '@/infra/shared/either'
import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod'
import { z } from 'zod'

export const createLinkRoute: FastifyPluginAsyncZod = async server => {
  server.post(
    '/links',
    {
      schema: {
        summary: 'Cria link encurtado',
        tags: ['links'],
        body: z.object({
          originalUrl: z.string().url(),
          shortCode: z.string().min(1).max(50).regex(/^[a-zA-Z0-9-]+$/, {
            message: 'O código curto deve conter apenas caracteres alfanuméricos e hífens'
          }),
        }),
        response: {
          201: z.object({
            id: z.string(),
            originalUrl: z.string(),
            shortCode: z.string(),
            clickCount: z.number(),
            createdAt: z.string(),
          }),
          400: z.object({ message: z.string() }),
        },
      },
    },
    async (request, reply) => {
      const { originalUrl, shortCode } = request.body

      const result = await createLink({
        originalUrl,
        shortCode,
      })

      if (result.isLeft()) {
        const error = unwrapEither(result)

        switch (error.constructor.name) {
          case 'InvalidShortCodeFormat':
          case 'LinkAlreadyExists':
            return reply.status(400).send({ message: error.message })
        }
      }

      const link = unwrapEither(result)

      return reply.status(201).send({
        id: link.id,
        originalUrl: link.originalUrl,
        shortCode: link.shortCode,
        clickCount: link.clickCount,
        createdAt: link.createdAt.toISOString(),
      })
    }
  )
}
