import { useEffect, useState } from 'react'
import { Download, Trash2, Copy, AlertTriangle } from 'lucide-react'
import { useLinksStore } from '../store/links'
import { useToastStore } from '../store/toast'
import { Button } from '../components/ui/button'
import { Input } from '../components/ui/input'
import { Loading } from '../components/ui/loading'
import { Logo } from '../components/Logo'
import { EmptyLinkIcon } from '../components/EmptyLinkIcon'
import { cn } from '../utils/cn'

export function Home() {
  const {
    links,
    isLoading,
    error,
    fetchLinks,
    createLink,
    deleteLink,
    exportLinks,
    clearError,
  } = useLinksStore()
  const showToast = useToastStore((s) => s.showToast)

  const [originalUrl, setOriginalUrl] = useState('')
  const [shortCode, setShortCode] = useState('')
  const [originalUrlError, setOriginalUrlError] = useState<string | null>(null)
  const [shortCodeError, setShortCodeError] = useState<string | null>(null)
  const [isCreating, setIsCreating] = useState(false)
  const [copiedId, setCopiedId] = useState<string | null>(null)

  const isValidUrl = (value: string) => {
    if (!value.trim()) return false
    const withProtocol = /^https?:\/\//i.test(value) ? value : `https://${value}`
    try {
      new URL(withProtocol)
      return true
    } catch {
      return false
    }
  }

  const isValidShortCode = (value: string) => {
    return /^[a-z0-9-]+$/.test(value) && value.length >= 1 && value.length <= 50
  }

  useEffect(() => {
    fetchLinks()
  }, [fetchLinks])

  useEffect(() => {
    const onVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        fetchLinks()
      }
    }
    document.addEventListener('visibilitychange', onVisibilityChange)
    return () => document.removeEventListener('visibilitychange', onVisibilityChange)
  }, [fetchLinks])

  const handleCreateLink = async (e: React.FormEvent) => {
    e.preventDefault()
    clearError()
    setOriginalUrlError(null)
    setShortCodeError(null)

    const hasUrlError = !originalUrl.trim() || !isValidUrl(originalUrl)
    const hasShortCodeError = !shortCode.trim() || !isValidShortCode(shortCode)
    if (hasUrlError) setOriginalUrlError('Informe uma url válida.')
    if (hasShortCodeError) setShortCodeError('Informe uma url minúscula e sem espaço/caracter especial.')
    if (hasUrlError || hasShortCodeError) return

    const normalizedUrl = /^https?:\/\//i.test(originalUrl) ? originalUrl : `https://${originalUrl}`
    setIsCreating(true)
    try {
      await createLink({ originalUrl: normalizedUrl, shortCode: shortCode.toLowerCase() })
      setOriginalUrl('')
      setShortCode('')
    } catch {
    } finally {
      setIsCreating(false)
    }
  }

  useEffect(() => {
    if (!error) return
    const isToastError = /já existe um link|já existe/i.test(error)
    if (isToastError) {
      showToast({ title: 'Erro no cadastro', message: 'Essa URL encurtada já existe.' })
      clearError()
      return
    }
    const isShortCodeRelated =
      /código curto|alfanuméricos|hífens/i.test(error)
    if (isShortCodeRelated) setShortCodeError(error)
    else setOriginalUrlError(error)
  }, [error, showToast, clearError])

  const handleDeleteLink = async (id: string) => {
    if (confirm('Tem certeza que deseja excluir este link?')) {
      await deleteLink(id)
    }
  }

  const handleExportLinks = async () => {
    try {
      const url = await exportLinks()
      window.open(url, '_blank')
    } catch {
    }
  }

  const handleCopyLink = async (link: { id: string; shortCode: string }) => {
    const url = getShortUrl(link.shortCode)
    await navigator.clipboard.writeText(url)
    setCopiedId(link.id)
    setTimeout(() => setCopiedId(null), 2000)
    showToast({
      variant: 'success',
      title: 'Link copiado com sucesso',
      message: `O link ${link.shortCode} foi copiado para a área de transferência.`,
    })
  }

  const getShortUrl = (shortCode: string) => {
    return `${import.meta.env.VITE_FRONTEND_URL || window.location.origin}/${shortCode}`
  }

  return (
    <div className="min-h-screen bg-brev-bg">
      <div className="max-w-[980px] mx-auto px-4 py-12">
        <div className="flex items-center justify-center gap-2 mb-10 lg:justify-start">
          <Logo size={27} />
          <h1 className="font-logo font-bold text-[18.667px] text-brev-primary leading-none">
            brev.ly
          </h1>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8 items-start">
          <div className="bg-brev-card rounded-lg p-8 flex flex-col gap-6 shrink-0">
            <h2 className="font-bold text-lg text-brev-text-primary leading-6">
              Novo link
            </h2>

            <form onSubmit={handleCreateLink} noValidate className="flex flex-col gap-6">
              <div className="flex flex-col gap-4">
                <div className="flex flex-col gap-2">
                  <label
                    htmlFor="originalUrl"
                    className="text-[10px] uppercase text-brev-text-labels leading-[14px]"
                  >
                    link original
                  </label>
                  <div className="relative h-12 rounded-lg overflow-hidden">
                    <div className="absolute inset-0 border border-brev-border rounded-lg pointer-events-none" />
                    <Input
                      id="originalUrl"
                      type="text"
                      placeholder="www.exemplo.com.br"
                      value={originalUrl}
                      onChange={(e) => {
                        setOriginalUrl(e.target.value)
                        setOriginalUrlError(null)
                      }}
                      className="h-full border-0 rounded-lg px-4 text-sm text-brev-text-primary placeholder:text-brev-text-muted focus-visible:ring-0 focus-visible:ring-offset-0 bg-transparent"
                    />
                  </div>
                  {originalUrlError && (
                    <div className="flex items-center gap-1.5">
                      <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-red-600" />
                      <span className="text-gray-500 text-xs">{originalUrlError}</span>
                    </div>
                  )}
                </div>

                <div className="flex flex-col gap-2">
                  <label
                    htmlFor="shortCode"
                    className="text-[10px] uppercase text-brev-text-labels leading-[14px]"
                  >
                    link encurtado
                  </label>
                  <div className="relative h-12 rounded-lg overflow-hidden flex">
                    <div className="absolute inset-0 border border-brev-border rounded-lg pointer-events-none" />
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-sm text-brev-text-muted whitespace-nowrap pointer-events-none">
                      brev.ly/
                    </span>
                    <input
                      id="shortCode"
                      type="text"
                      placeholder=""
                      value={shortCode}
                      onChange={(e) => {
                        setShortCode(e.target.value.toLowerCase())
                        setShortCodeError(null)
                      }}
                      className="flex-1 h-full pl-[72px] pr-4 border-0 bg-transparent text-sm text-brev-text-primary placeholder:text-brev-text-muted focus:outline-none focus:ring-0"
                    />
                  </div>
                  {shortCodeError && (
                    <div className="flex items-center gap-1.5">
                      <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-red-600" />
                      <span className="text-gray-500 text-xs">{shortCodeError}</span>
                    </div>
                  )}
                </div>
              </div>

              <Button
                type="submit"
                disabled={isCreating}
                className="w-full h-12 bg-brev-primary hover:bg-brev-primary-hover text-white font-semibold text-sm rounded-lg"
              >
                {isCreating ? (
                  <>
                    <Loading size="sm" className="mr-2" />
                    Salvando...
                  </>
                ) : (
                  'Salvar link'
                )}
              </Button>
            </form>
          </div>

          <div className="bg-brev-card rounded-lg p-8 flex flex-col gap-5">
            <div className="flex items-center justify-between w-full">
              <h2 className="font-bold text-lg text-brev-text-primary leading-6">
                Meus links
              </h2>
              <Button
                onClick={handleExportLinks}
                variant="outline"
                disabled={links.length === 0}
                className="h-8 px-2 gap-1.5 bg-brev-btn-secondary-bg border-0 text-brev-text-labels hover:bg-brev-divider hover:text-brev-text-primary rounded font-semibold text-xs disabled:opacity-50 disabled:pointer-events-none"
              >
                <Download className="h-4 w-4" />
                Baixar CSV
              </Button>
            </div>

            <div className="border-t border-brev-divider" />

            <div className="flex-1 flex flex-col min-h-0 max-h-[300px] md:max-h-[600px] overflow-y-auto">
              {isLoading && links.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 gap-3">
                  <Loading size="lg" className="text-brev-primary" />
                  <p className="text-brev-text-labels text-sm">
                    Carregando links...
                  </p>
                </div>
              ) : links.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-6 gap-3">
                  <EmptyLinkIcon size={32} />
                  <p className="text-[10px] uppercase text-brev-text-labels leading-[14px] text-center max-w-[284px]">
                    ainda não existem links cadastrados
                  </p>
                </div>
              ) : (
                <div className="flex flex-col gap-4">
                  {links.map((link) => (
                    <div
                      key={link.id}
                      className="py-4 flex items-center gap-3 border-b border-brev-divider last:border-0"
                    >
                      <div className="flex-1 min-w-0">
                        <a
                          href={getShortUrl(link.shortCode)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="block truncate text-brev-primary font-medium hover:underline"
                          onClick={() => {
                            setTimeout(() => fetchLinks(), 800)
                          }}
                        >
                          brev.ly/{link.shortCode}
                        </a>
                        <p className="text-brev-text-muted text-sm truncate mt-0.5">
                          {link.originalUrl.replace(/^https?:\/\//, '')}
                        </p>
                      </div>
                      <span className="text-brev-text-primary text-sm whitespace-nowrap shrink-0">
                        {link.clickCount} acessos
                      </span>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => handleCopyLink(link)}
                          className="p-2 rounded border border-brev-border bg-white hover:bg-gray-50 text-brev-text-labels hover:text-brev-text-primary transition-colors"
                          title="Copiar link"
                        >
                          <Copy
                            className={cn(
                              'h-4 w-4',
                              copiedId === link.id && 'text-green-600'
                            )}
                          />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteLink(link.id)}
                          className="p-2 rounded border border-brev-border bg-white hover:bg-red-50 text-brev-text-labels hover:text-red-600 transition-colors"
                          title="Excluir link"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
