import { useEffect, useMemo, useRef, useState } from 'react'
import { useParams } from 'react-router-dom'
import { Link2 } from 'lucide-react'
import { Logo } from '../components/Logo'

const REDIRECT_ICON_COLOR = '#2F4D9F'

export function Redirect() {
  const { code } = useParams<{ code: string }>()
  const [error, setError] = useState<string | null>(null)
  const didRedirect = useRef(false)

  const redirectUrl = useMemo(() => {
    const apiBase = import.meta.env.VITE_BACKEND_URL || 'http://localhost:3333/api'
    const serverRoot = apiBase.replace(/\/api\/?$/, '') || 'http://localhost:3333'
    return code ? `${serverRoot}/${code}` : null
  }, [code])

  useEffect(() => {
    if (!code) {
      setError('Código inválido')
      return
    }
    if (redirectUrl && !didRedirect.current) {
      didRedirect.current = true
      window.location.href = redirectUrl
    }
  }, [code, redirectUrl])

  if (error) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4">
        <div className="bg-white rounded-xl shadow-sm text-center p-8 max-w-md w-full">
          <Link2
            className="h-16 w-16 mx-auto mb-4"
            style={{ color: REDIRECT_ICON_COLOR }}
          />
          <h1 className="text-xl font-bold text-brev-text-primary mb-2">
            Link não encontrado
          </h1>
          <p className="text-sm text-brev-text-muted mb-6">{error}</p>
          <a
            href="/"
            className="text-sm font-medium underline"
            style={{ color: REDIRECT_ICON_COLOR }}
          >
            Voltar ao início
          </a>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4">
      <div className="bg-white rounded-xl shadow-sm text-center p-8 max-w-md w-full">
        <div className="flex justify-center mb-5">
          <Logo size={56} />
        </div>
        <h1 className="text-xl font-bold text-brev-text-primary mb-2">
          Redirecionando...
        </h1>
        <p className="text-sm text-brev-text-muted mb-1">
          O link será aberto automaticamente em alguns instantes.
        </p>
        <p className="text-sm text-brev-text-muted">
          Não foi redirecionado?{' '}
          <a
            href={redirectUrl ?? '#'}
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium underline hover:opacity-90"
            style={{ color: REDIRECT_ICON_COLOR }}
          >
            Acesse aqui
          </a>
        </p>
      </div>
    </div>
  )
}
