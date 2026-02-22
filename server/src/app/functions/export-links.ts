import { randomUUID } from 'node:crypto'
import { Readable } from 'node:stream'
import { stringify } from 'csv-stringify'
import { getLinks } from './get-links'
import { uploadFileToStorage } from '@/infra/storage/upload-file-to-storage'

type ExportLinksOutput = {
  url: string
}

export async function exportLinks(): Promise<ExportLinksOutput> {
  const links = await getLinks()

  const csvData = links.map(link => ({
    'ID': link.id,
    'Original URL': link.originalUrl,
    'Short URL': link.shortCode,
    'Access Count': link.clickCount,
    'Created at': link.createdAt.toISOString(),
  }))

  const csvStream = stringify(csvData, {
    header: true,
    columns: ['ID', 'Original URL', 'Short URL', 'Access Count', 'Created at'],
  })

  const readableStream = Readable.from(csvStream)

  const now = new Date()
  const timestamp = now
    .toISOString()
    .replace(/-/g, '')
    .replace(/:/g, '')
    .replace('.', '')
  const fileName = `${randomUUID()}-${timestamp}linkscsv.csv`

  const { url } = await uploadFileToStorage({
    folder: 'downloads',
    fileName,
    contentType: 'text/csv',
    contentStream: readableStream,
  })

  return { url }
}
