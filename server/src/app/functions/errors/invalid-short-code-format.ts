export class InvalidShortCodeFormat extends Error {
  constructor(shortCode: string) {
    super(`Formato de código curto inválido: "${shortCode}". O código curto deve conter apenas caracteres alfanuméricos e hífens, com entre 1 e 50 caracteres.`)
    this.name = 'InvalidShortCodeFormat'
  }
}
