import axios from 'axios'
import { create } from 'zustand'
import { immer } from 'zustand/middleware/immer'
import { useShallow } from 'zustand/shallow'
import { createLink } from '../http/create-link'
import { getLinks } from '../http/get-links'
import { deleteLink } from '../http/delete-link'
import { exportLinks } from '../http/export-links'
import type { Link, CreateLinkRequest } from '../types/link'

type LinksState = {
  links: Link[]
  isLoading: boolean
  error: string | null
  fetchLinks: () => Promise<void>
  createLink: (data: CreateLinkRequest) => Promise<void>
  deleteLink: (id: string) => Promise<void>
  exportLinks: () => Promise<string>
  clearError: () => void
}

export const useLinks = create<LinksState, [['zustand/immer', never]]>(
  immer((set, get) => ({
    links: [],
    isLoading: false,
    error: null,

    fetchLinks: async () => {
      set({ isLoading: true, error: null })
      try {
        const links = await getLinks()
        set({ links, isLoading: false })
      } catch (error) {
        set({
          error: error instanceof Error ? error.message : 'Falha ao carregar links',
          isLoading: false
        })
      }
    },

    createLink: async (data) => {
      set({ isLoading: true, error: null })
      try {
        const newLink = await createLink(data)
        set((state) => {
          state.links.unshift(newLink)
          state.isLoading = false
        })
      } catch (error) {
        const message =
          axios.isAxiosError(error) && typeof error.response?.data?.message === 'string'
            ? error.response.data.message
            : error instanceof Error
              ? error.message
              : 'Falha ao criar link'
        set({ error: message, isLoading: false })
      }
    },

    deleteLink: async (id) => {
      set({ isLoading: true, error: null })
      try {
        await deleteLink(id)
        set((state) => {
          state.links = state.links.filter(link => link.id !== id)
          state.isLoading = false
        })
      } catch (error) {
        set({
          error: error instanceof Error ? error.message : 'Falha ao excluir link',
          isLoading: false
        })
      }
    },

    exportLinks: async () => {
      set({ isLoading: true, error: null })
      try {
        const { url } = await exportLinks()
        set({ isLoading: false })
        return url
      } catch (error) {
        set({
          error: error instanceof Error ? error.message : 'Falha ao exportar links',
          isLoading: false
        })
        throw error
      }
    },

    clearError: () => {
      set({ error: null })
    },
  }))
)

export const useLinksStore = () => {
  return useLinks(
    useShallow((store) => ({
      links: store.links,
      isLoading: store.isLoading,
      error: store.error,
      fetchLinks: store.fetchLinks,
      createLink: store.createLink,
      deleteLink: store.deleteLink,
      exportLinks: store.exportLinks,
      clearError: store.clearError,
    }))
  )
}

