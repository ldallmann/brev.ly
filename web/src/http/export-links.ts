import { api } from './api'
import type { ExportLinksResponse } from '../types/link'

export async function exportLinks(): Promise<ExportLinksResponse> {
  const response = await api.get<ExportLinksResponse>('/links/export')

  return response.data
}

