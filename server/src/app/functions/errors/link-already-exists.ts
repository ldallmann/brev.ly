export class LinkAlreadyExists extends Error {
  constructor(shortCode: string) {
    super(`Já existe um link com o código curto "${shortCode}"`)
    this.name = 'LinkAlreadyExists'
  }
}
