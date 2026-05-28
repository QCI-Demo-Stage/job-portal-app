import cors from 'cors'
import express from 'express'
import multer from 'multer'
import { randomUUID } from 'node:crypto'
import { mkdirSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const uploadDir = path.join(__dirname, '..', 'uploads')
mkdirSync(uploadDir, { recursive: true })

const MAX_BYTES = 5 * 1024 * 1024

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadDir),
  filename: (_req, file, cb) => {
    const safe = file.originalname.replace(/[^a-zA-Z0-9._-]/g, '_')
    cb(null, `${Date.now()}-${safe}`)
  },
})

const upload = multer({
  storage,
  limits: { fileSize: MAX_BYTES, files: 1 },
  fileFilter: (_req, file, cb) => {
    if (file.mimetype === 'application/pdf') {
      cb(null, true)
      return
    }
    cb(new Error('Only PDF files are allowed.'))
  },
})

const app = express()
const port = Number(process.env.PORT) || 3001

app.use(cors())
app.use(express.json())

app.get('/api/v1/health', (_req, res) => {
  res.json({ status: 'ok' })
})

app.post(
  '/api/v1/candidates/:candidateId/resume',
  (req, res, next) => {
    upload.single('resume')(req, res, (err) => {
      if (err instanceof multer.MulterError) {
        if (err.code === 'LIMIT_FILE_SIZE') {
          res.status(413).json({ message: 'File exceeds the 5 MB limit.' })
          return
        }
        res.status(400).json({ message: err.message })
        return
      }
      if (err) {
        res.status(400).json({ message: err.message })
        return
      }
      next()
    })
  },
  (req, res) => {
    if (!req.file) {
      res.status(400).json({ message: 'Resume file is required (field: resume).' })
      return
    }

    const id = randomUUID()
    const uploadedAt = new Date().toISOString()

    res.status(201).json({
      id,
      fileName: req.file.originalname,
      mimeType: req.file.mimetype,
      sizeBytes: req.file.size,
      storageKey: req.file.filename,
      url: `/api/v1/files/${id}`,
      uploadedAt,
      candidateId: req.params.candidateId,
    })
  },
)

app.use((err, _req, res, _next) => {
  console.error(err)
  res.status(500).json({ message: 'Internal server error.' })
})

app.listen(port, () => {
  console.log(`Job Portal API listening on http://localhost:${port}`)
})
