import { api } from './api'
import type { GetLinksResponse } from '../types/link'

export async function getLinks(): Promise<GetLinksResponse[]> {
  const response = await api.get<GetLinksResponse[]>('/links')

  return response.data
}

