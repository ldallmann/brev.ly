import { useEffect } from 'react'
import { CircleAlert, Info } from 'lucide-react'
import { useToastStore, type ToastItem } from '../../store/toast'

const TOAST_DURATION_MS = 5000

function ToastItemCard({ toast }: { toast: ToastItem }) {
  const removeToast = useToastStore((s) => s.removeToast)

  useEffect(() => {
    const timer = setTimeout(() => removeToast(toast.id), TOAST_DURATION_MS)
    return () => clearTimeout(timer)
  }, [toast.id, removeToast])

  const isSuccess = toast.variant === 'success'

  return (
    <div
      role="alert"
      className={
        isSuccess
          ? 'flex items-center gap-4 rounded-xl bg-white px-5 py-4 shadow-[0_4px_12px_rgba(0,0,0,0.08),0_2px_4px_rgba(0,0,0,0.04)]'
          : 'flex items-center gap-4 rounded-xl bg-[#FEE8E8] px-5 py-4 shadow-[0_4px_12px_rgba(0,0,0,0.08),0_2px_4px_rgba(0,0,0,0.04)]'
      }
    >
      <span
        className={
          isSuccess
            ? 'flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#007bff] text-white'
            : 'flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#D32F2F] text-white'
        }
        aria-hidden
      >
        {isSuccess ? (
          <Info className="h-5 w-5" strokeWidth={2.5} />
        ) : (
          <CircleAlert className="h-5 w-5" strokeWidth={2.5} />
        )}
      </span>
      <div className="flex flex-col gap-0.5 min-w-0">
        {toast.title && (
          <p
            className={
              isSuccess
                ? 'text-sm font-semibold text-[#336699] leading-tight'
                : 'text-sm font-semibold text-[#D32F2F] leading-tight'
            }
          >
            {toast.title}
          </p>
        )}
        <p
          className={
            isSuccess
              ? 'text-xs font-normal text-[#007bff] leading-snug'
              : 'text-xs font-normal text-[#D32F2F] leading-snug'
          }
        >
          {toast.message}
        </p>
      </div>
    </div>
  )
}

export function Toast() {
  const toasts = useToastStore((s) => s.toasts)

  if (toasts.length === 0) return null

  return (
    <div
      className="fixed bottom-6 right-6 z-50 flex flex-col-reverse gap-3"
      aria-live="polite"
    >
      {toasts.map((toast) => (
        <ToastItemCard key={toast.id} toast={toast} />
      ))}
    </div>
  )
}
