import { deleteLink } from '@/app/functions/delete-link'
import { unwrapEither } from '@/infra/shared/either'
import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod'
import { z } from 'zod'

export const deleteLinkRoute: FastifyPluginAsyncZod = async server => {
  server.delete(
    '/links/:id',
    {
      schema: {
        summary: 'Exclui um link',
        tags: ['links'],
        params: z.object({
          id: z.string(),
        }),
        response: {
          204: z.null(),
          404: z.object({ message: z.string() }),
        },
      },
    },
    async (request, reply) => {
      const { id } = request.params

      const result = await deleteLink({ id })

      if (result.isLeft()) {
        const error = unwrapEither(result)

        switch (error.constructor.name) {
          case 'LinkNotFound':
            return reply.status(404).send({ message: error.message })
        }
      }

      return reply.status(204).send()
    }
  )
}
