import { api } from './api'
import type { CreateLinkRequest, CreateLinkResponse } from '../types/link'

export async function createLink({
  originalUrl,
  shortCode,
}: CreateLinkRequest): Promise<CreateLinkResponse> {
  const response = await api.post<CreateLinkResponse>('/links', {
    originalUrl,
    shortCode,
  })

  return response.data
}

