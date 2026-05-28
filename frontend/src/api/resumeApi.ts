import type { AxiosProgressEvent } from 'axios'
import { apiClient, toApiError } from './axiosInstance'

/** Resume metadata returned by the file-storage endpoint. */
export interface ResumeUploadResponse {
  id: string
  fileName: string
  mimeType: string
  sizeBytes: number
  url?: string
  storageKey?: string
  uploadedAt: string
}

export interface UploadResumeOptions {
  /** Candidate id; defaults to `me` for the authenticated profile. */
  candidateId?: string
  onUploadProgress?: (percent: number) => void
  signal?: AbortSignal
}

const RESUME_FIELD = 'resume'

function progressPercent(event: AxiosProgressEvent): number | null {
  const total = event.total
  if (total == null || total <= 0) return null
  return Math.min(100, Math.round((event.loaded * 100) / total))
}

/**
 * Uploads a PDF resume as multipart/form-data to the file-storage endpoint.
 * `POST /candidates/{candidateId}/resume`
 */
export async function uploadResume(
  file: File,
  options: UploadResumeOptions = {},
): Promise<ResumeUploadResponse> {
  const candidateId = options.candidateId ?? 'me'
  const formData = new FormData()
  formData.append(RESUME_FIELD, file, file.name)

  try {
    const { data } = await apiClient.post<ResumeUploadResponse>(
      `/candidates/${encodeURIComponent(candidateId)}/resume`,
      formData,
      {
        headers: { 'Content-Type': 'multipart/form-data' },
        signal: options.signal,
        onUploadProgress: (event) => {
          const percent = progressPercent(event)
          if (percent != null) {
            options.onUploadProgress?.(percent)
          }
        },
      },
    )
    return data
  } catch (err) {
    throw toApiError(err)
  }
}
