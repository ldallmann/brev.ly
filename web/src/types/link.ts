export interface Link {
  id: string;
  originalUrl: string;
  shortCode: string;
  clickCount: number;
  createdAt: string;
}

export interface CreateLinkRequest {
  originalUrl: string;
  shortCode: string;
}

export interface CreateLinkResponse {
  id: string;
  originalUrl: string;
  shortCode: string;
  clickCount: number;
  createdAt: string;
}

export interface GetLinksResponse extends Link {}

export interface ExportLinksResponse {
  url: string;
}

