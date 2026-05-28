import { useCallback, useId, useRef, useState } from 'react'
import { useDropzone, type FileRejection } from 'react-dropzone'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import LinearProgress from '@mui/material/LinearProgress'
import Paper from '@mui/material/Paper'
import Typography from '@mui/material/Typography'
import CloudUploadOutlinedIcon from '@mui/icons-material/CloudUploadOutlined'
import DescriptionOutlinedIcon from '@mui/icons-material/DescriptionOutlined'
import { uploadResume, type ResumeUploadResponse } from '../../api/resumeApi'
import {
  DEFAULT_MAX_RESUME_BYTES,
  PDF_ACCEPT,
  type ResumeUploadProps,
} from './types'

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

function rejectionMessage(
  rejections: FileRejection[],
  maxSizeBytes: number,
): string {
  const error = rejections[0]?.errors[0]
  if (!error) return 'File could not be accepted.'
  if (error.code === 'file-too-large') {
    return `File is too large. Maximum size is ${formatBytes(maxSizeBytes)}.`
  }
  if (error.code === 'file-invalid-type') {
    return 'Only PDF files are accepted.'
  }
  return error.message
}

export function ResumeUpload({
  candidateId,
  maxSizeBytes = DEFAULT_MAX_RESUME_BYTES,
  disabled = false,
  onUploadSuccess,
  onUploadError,
  currentFileName,
}: ResumeUploadProps) {
  const regionId = useId()
  const statusId = `${regionId}-status`
  const inputId = `${regionId}-input`

  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [uploadProgress, setUploadProgress] = useState(0)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<ResumeUploadResponse | null>(null)

  const abortRef = useRef<AbortController | null>(null)

  const startUpload = useCallback(
    async (file: File) => {
      abortRef.current?.abort()
      const controller = new AbortController()
      abortRef.current = controller

      setSelectedFile(file)
      setUploading(true)
      setUploadProgress(0)
      setError(null)
      setSuccess(null)

      try {
        const response = await uploadResume(file, {
          candidateId,
          signal: controller.signal,
          onUploadProgress: setUploadProgress,
        })
        if (controller.signal.aborted) return
        setSuccess(response)
        setUploadProgress(100)
        onUploadSuccess?.(response)
      } catch (err) {
        if (controller.signal.aborted) return
        const message =
          err instanceof Error ? err.message : 'Resume upload failed.'
        setError(message)
        onUploadError?.(message)
      } finally {
        if (!controller.signal.aborted) {
          setUploading(false)
        }
      }
    },
    [candidateId, onUploadError, onUploadSuccess],
  )

  const onDrop = useCallback(
    (accepted: File[], rejections: FileRejection[]) => {
      if (rejections.length > 0) {
        setError(rejectionMessage(rejections, maxSizeBytes))
        return
      }
      const file = accepted[0]
      if (file) {
        void startUpload(file)
      }
    },
    [maxSizeBytes, startUpload],
  )

  const { getRootProps, getInputProps, isDragActive, isDragReject, open } =
    useDropzone({
      onDrop,
      accept: PDF_ACCEPT,
      maxFiles: 1,
      maxSize: maxSizeBytes,
      multiple: false,
      disabled: disabled || uploading,
      noClick: true,
      noKeyboard: false,
    })

  const handleChooseClick = () => {
    open()
  }

  const handleCancel = () => {
    abortRef.current?.abort()
    abortRef.current = null
    setUploading(false)
    setUploadProgress(0)
    setSelectedFile(null)
    setError(null)
  }

  const displayName =
    success?.fileName ?? selectedFile?.name ?? currentFileName ?? null
  const busy = uploading
  const dropLabel = isDragReject
    ? 'PDF only — release to cancel'
    : isDragActive
      ? 'Drop your resume here'
      : 'Drag and drop your resume, or choose a file'

  return (
    <Box component="section" aria-labelledby={`${regionId}-heading`}>
      <Typography
        id={`${regionId}-heading`}
        variant="h6"
        component="h2"
        gutterBottom
      >
        Resume
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
        Upload a PDF resume (max {formatBytes(maxSizeBytes)}). Your file is sent
        securely to our storage service.
      </Typography>

      <Paper
        {...getRootProps()}
        variant="outlined"
        sx={{
          p: 3,
          textAlign: 'center',
          cursor: busy || disabled ? 'not-allowed' : 'pointer',
          borderStyle: 'dashed',
          borderWidth: 2,
          borderColor: isDragReject
            ? 'error.main'
            : isDragActive
              ? 'primary.main'
              : 'divider',
          bgcolor: isDragActive ? 'action.hover' : 'background.paper',
          opacity: disabled ? 0.6 : 1,
          transition: 'border-color 0.2s, background-color 0.2s',
        }}
        role="group"
        aria-describedby={statusId}
      >
        <input
          {...getInputProps({
            id: inputId,
            'aria-label': 'Resume PDF file',
          })}
        />
        <CloudUploadOutlinedIcon
          sx={{ fontSize: 48, color: 'primary.main', mb: 1 }}
          aria-hidden
        />
        <Typography variant="body1" sx={{ mb: 1 }}>
          {dropLabel}
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
          PDF only
        </Typography>
        <Button
          type="button"
          variant="contained"
          onClick={(e) => {
            e.stopPropagation()
            handleChooseClick()
          }}
          disabled={disabled || busy}
        >
          Choose PDF
        </Button>
      </Paper>

      {displayName ? (
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 1,
            mt: 2,
          }}
        >
          <DescriptionOutlinedIcon fontSize="small" aria-hidden />
          <Typography variant="body2" component="span">
            {displayName}
            {selectedFile && !success
              ? ` (${formatBytes(selectedFile.size)})`
              : null}
          </Typography>
        </Box>
      ) : null}

      {busy ? (
        <Box sx={{ mt: 2 }} aria-live="polite" aria-atomic="true">
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'space-between',
              mb: 0.5,
            }}
          >
            <Typography variant="body2" id={statusId}>
              Uploading…
            </Typography>
            <Typography variant="body2">{uploadProgress}%</Typography>
          </Box>
          <LinearProgress
            variant="determinate"
            value={uploadProgress}
            aria-labelledby={statusId}
            aria-valuenow={uploadProgress}
            aria-valuemin={0}
            aria-valuemax={100}
          />
          <Button
            type="button"
            size="small"
            sx={{ mt: 1 }}
            onClick={handleCancel}
          >
            Cancel upload
          </Button>
        </Box>
      ) : (
        <Box
          id={statusId}
          component="span"
          sx={{
            position: 'absolute',
            width: 1,
            height: 1,
            p: 0,
            m: -1,
            overflow: 'hidden',
            clip: 'rect(0, 0, 0, 0)',
            whiteSpace: 'nowrap',
            border: 0,
          }}
        >
          {error ?? (success ? 'Upload complete.' : 'No upload in progress.')}
        </Box>
      )}

      {error ? (
        <Alert severity="error" sx={{ mt: 2 }} role="alert">
          {error}
        </Alert>
      ) : null}

      {success ? (
        <Alert severity="success" sx={{ mt: 2 }} role="status">
          Resume uploaded successfully
          {success.uploadedAt
            ? ` on ${new Date(success.uploadedAt).toLocaleString()}`
            : ''}
          .
        </Alert>
      ) : null}
    </Box>
  )
}
