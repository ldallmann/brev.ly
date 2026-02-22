import { env } from '@/env'
import { fastifyCors } from '@fastify/cors'
import { fastify } from 'fastify'
import {
  hasZodFastifySchemaValidationErrors,
  serializerCompiler,
  validatorCompiler,
} from 'fastify-type-provider-zod'
import { createLinkRoute } from './routes/create-link'
import { getLinksRoute } from './routes/get-links'
import { deleteLinkRoute } from './routes/delete-link'
import { redirectRoute } from './routes/redirect'
import { exportLinksRoute } from './routes/export-links'

const server = fastify()

server.setValidatorCompiler(validatorCompiler)
server.setSerializerCompiler(serializerCompiler)

server.setErrorHandler((error, request, reply) => {
  if (hasZodFastifySchemaValidationErrors(error)) {
    return reply.status(400).send({
      message: 'Erro de validação',
      issues: error.validation,
    })
  }

  console.error(error)

  return reply.status(500).send({ message: 'Erro interno do servidor.' })
})

server.register(fastifyCors, {
  origin: '*',
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
})

server.register(createLinkRoute, { prefix: '/api' })
server.register(getLinksRoute, { prefix: '/api' })
server.register(deleteLinkRoute, { prefix: '/api' })
server.register(redirectRoute, { prefix: '/' })
server.register(exportLinksRoute, { prefix: '/api' })

server.listen({ port: env.PORT, host: '0.0.0.0' }).then(() => {
  console.log('HTTP Server running!')
})
