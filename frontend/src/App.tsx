import { useState } from 'react'
import Container from '@mui/material/Container'
import Paper from '@mui/material/Paper'
import Typography from '@mui/material/Typography'
import { ResumeUpload } from './components/ResumeUpload'
import type { ResumeUploadResponse } from './api/resumeApi'

export default function App() {
  const [resumeMeta, setResumeMeta] = useState<ResumeUploadResponse | null>(
    null,
  )

  return (
    <Container maxWidth="md" sx={{ py: 4 }}>
      <Typography variant="h4" component="h1" gutterBottom>
        Candidate profile
      </Typography>
      <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
        Manage your resume and application materials.
      </Typography>

      <Paper variant="outlined" sx={{ p: 3 }}>
        <ResumeUpload
          currentFileName={resumeMeta?.fileName}
          onUploadSuccess={setResumeMeta}
        />
      </Paper>
    </Container>
  )
}
