import { create } from 'zustand'

export type ToastVariant = 'error' | 'success'

export type ToastItem = {
  id: string
  title: string
  message: string
  variant: ToastVariant
}

type ToastOptions = {
  title: string
  message: string
  variant?: ToastVariant
}

type ToastState = {
  toasts: ToastItem[]
  showToast: (options: ToastOptions) => void
  removeToast: (id: string) => void
}

let idCounter = 0
function generateId() {
  return `toast-${Date.now()}-${++idCounter}`
}

export const useToastStore = create<ToastState>((set) => ({
  toasts: [],

  showToast: ({ title, message, variant = 'error' }) => {
    set((state) => ({
      toasts: [
        ...state.toasts,
        { id: generateId(), title, message, variant },
      ],
    }))
  },

  removeToast: (id) => {
    set((state) => ({
      toasts: state.toasts.filter((t) => t.id !== id),
    }))
  },
}))
