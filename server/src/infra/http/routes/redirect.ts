import { getLinkByCode } from '@/app/functions/get-link-by-code'
import { LinkNotFound } from '@/app/functions/errors/link-not-found'
import { incrementClicks } from '@/app/functions/increment-clicks'
import { unwrapEither } from '@/infra/shared/either'
import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod'
import { z } from 'zod'
import { env } from '@/env'

export const redirectRoute: FastifyPluginAsyncZod = async server => {
  server.get(
    '/:code',
    {
      schema: {
        summary: 'Redireciona para a URL original',
        tags: ['redirect'],
        params: z.object({
          code: z.string(),
        }),
        response: {
          302: z.null(),
          500: z.object({ message: z.string() }),
        },
      },
    },
    async (request, reply) => {
      const { code } = request.params

      const linkResult = await getLinkByCode({ shortCode: code })

      if (linkResult.isLeft()) {
        const error = unwrapEither(linkResult)

        if (error instanceof LinkNotFound) {
          const frontendUrl = env.FRONTEND_URL.replace(/\/$/, '')
          return reply.redirect(`${frontendUrl}/url/not-found`, 302)
        }
      }

      if (linkResult.isRight()) {
        const link = linkResult.value

        await incrementClicks({ shortCode: code }).catch(error => {
          console.error('Erro ao incrementar cliques:', error)
        })

        return reply.redirect(link.originalUrl, 302)
      }

      return reply.status(500).send({ message: 'Erro interno do servidor.' })
    }
  )
}
