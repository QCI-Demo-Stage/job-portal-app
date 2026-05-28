import type { ResumeUploadResponse } from '../../api/resumeApi'

export type ResumeUploadProps = {
  /** Candidate id; defaults to `me` for the authenticated profile. */
  candidateId?: string
  /** Max file size in bytes (default 5 MiB). */
  maxSizeBytes?: number
  disabled?: boolean
  /** Called after a successful upload. */
  onUploadSuccess?: (response: ResumeUploadResponse) => void
  /** Called when upload fails. */
  onUploadError?: (message: string) => void
  /** Existing resume label shown when not uploading. */
  currentFileName?: string
}

export const DEFAULT_MAX_RESUME_BYTES = 5 * 1024 * 1024

export const PDF_ACCEPT = {
  'application/pdf': ['.pdf'],
} as const
