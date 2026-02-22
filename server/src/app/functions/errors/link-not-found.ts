export class LinkNotFound extends Error {
  constructor(identifier: string) {
    super(`Link com o identificador "${identifier}" não encontrado`)
    this.name = 'LinkNotFound'
  }
}
