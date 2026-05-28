import { useId, useRef, useState } from 'react';
import CloudUploadOutlinedIcon from '@mui/icons-material/CloudUploadOutlined';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import DescriptionOutlinedIcon from '@mui/icons-material/DescriptionOutlined';
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  CardHeader,
  LinearProgress,
  Stack,
  Typography,
} from '@mui/material';
import type { CandidateResume } from '@/types/candidate';

const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024;
const ACCEPTED_MIME = 'application/pdf';

interface ResumeUploadSectionProps {
  resume: CandidateResume | null;
  uploadProgress: number | null;
  isLoading: boolean;
  onUpload: (file: File) => void;
  onRemove: () => void;
}

export function ResumeUploadSection({
  resume,
  uploadProgress,
  isLoading,
  onUpload,
  onRemove,
}: ResumeUploadSectionProps) {
  const inputId = useId();
  const hintId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [validationError, setValidationError] = useState<string | null>(null);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    setValidationError(null);

    if (file.type !== ACCEPTED_MIME) {
      setValidationError('Only PDF files are accepted.');
      return;
    }

    if (file.size > MAX_FILE_SIZE_BYTES) {
      setValidationError('File must be 5 MB or smaller.');
      return;
    }

    onUpload(file);
  };

  const isUploading = uploadProgress !== null;

  return (
    <Card
      component="section"
      aria-labelledby="resume-upload-heading"
      data-binding="candidate.resume"
    >
      <CardHeader
        id="resume-upload-heading"
        title="Resume"
        subheader="Upload a PDF resume for employers to review"
        titleTypographyProps={{ component: 'h2', variant: 'h6' }}
      />
      <CardContent>
        {validationError && (
          <Alert severity="error" sx={{ mb: 2 }} role="alert">
            {validationError}
          </Alert>
        )}

        {resume ? (
          <Stack
            direction={{ xs: 'column', sm: 'row' }}
            spacing={2}
            alignItems={{ xs: 'stretch', sm: 'center' }}
            justifyContent="space-between"
            data-binding="candidate.resume.current"
          >
            <Stack direction="row" spacing={1.5} alignItems="center">
              <DescriptionOutlinedIcon color="primary" aria-hidden />
              <Box>
                <Typography variant="body1" data-binding="candidate.resume.fileName">
                  {resume.fileName}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  Uploaded{' '}
                  <time dateTime={resume.uploadedAt} data-binding="candidate.resume.uploadedAt">
                    {new Date(resume.uploadedAt).toLocaleDateString()}
                  </time>
                </Typography>
              </Box>
            </Stack>
            <Stack direction="row" spacing={1}>
              <Button
                component="a"
                href={resume.url}
                target="_blank"
                rel="noopener noreferrer"
                variant="outlined"
                data-binding="candidate.resume.download"
              >
                View PDF
              </Button>
              <Button
                variant="outlined"
                color="error"
                startIcon={<DeleteOutlineIcon />}
                onClick={onRemove}
                disabled={isLoading || isUploading}
                data-binding="candidate.resume.remove"
              >
                Remove
              </Button>
            </Stack>
          </Stack>
        ) : (
          <Box
            sx={{
              border: 2,
              borderColor: 'divider',
              borderStyle: 'dashed',
              borderRadius: 2,
              p: 3,
              textAlign: 'center',
              bgcolor: 'action.hover',
            }}
          >
            <CloudUploadOutlinedIcon sx={{ fontSize: 40, color: 'text.secondary', mb: 1 }} aria-hidden />
            <Typography variant="body1" gutterBottom>
              Drag and drop is not required — use the button below
            </Typography>
            <Typography id={hintId} variant="body2" color="text.secondary" sx={{ mb: 2 }}>
              PDF only, maximum 5 MB. Connects to file-storage API on upload.
            </Typography>
            <input
              ref={inputRef}
              id={inputId}
              type="file"
              accept={ACCEPTED_MIME}
              onChange={handleFileChange}
              disabled={isLoading || isUploading}
              hidden
              data-binding="candidate.resume.fileInput"
              aria-describedby={hintId}
            />
            <Button
              variant="contained"
              startIcon={<CloudUploadOutlinedIcon />}
              onClick={() => inputRef.current?.click()}
              disabled={isLoading || isUploading}
              aria-controls={inputId}
              data-binding="candidate.resume.upload"
            >
              {isUploading ? 'Uploading…' : 'Choose PDF'}
            </Button>
          </Box>
        )}

        {isUploading && (
          <Box sx={{ mt: 2 }} role="progressbar" aria-valuenow={uploadProgress} aria-valuemin={0} aria-valuemax={100}>
            <LinearProgress variant="determinate" value={uploadProgress} />
            <Typography variant="caption" sx={{ mt: 0.5, display: 'block' }}>
              {uploadProgress}% uploaded
            </Typography>
          </Box>
        )}

        {resume && !isUploading && (
          <>
            <input
              ref={inputRef}
              id={`${inputId}-replace`}
              type="file"
              accept={ACCEPTED_MIME}
              onChange={handleFileChange}
              disabled={isLoading}
              hidden
              data-binding="candidate.resume.replaceInput"
              aria-describedby={hintId}
            />
            <Button
              sx={{ mt: 2 }}
              size="small"
              onClick={() => inputRef.current?.click()}
              disabled={isLoading}
              data-binding="candidate.resume.replace"
            >
              Replace resume
            </Button>
          </>
        )}
      </CardContent>
    </Card>
  );
}
