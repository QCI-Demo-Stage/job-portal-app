const express = require('express');
const { body, param } = require('express-validator');
const db = require('../db');
const { handleValidationErrors } = require('../middleware/handleValidationErrors');
const { requireAuth } = require('../middleware/auth');
const { serializeApplication } = require('../utils/serializers');
const { isUniqueViolation } = require('../utils/dbErrors');

const router = express.Router();

const applicationStatuses = [
  'submitted',
  'under_review',
  'shortlisted',
  'rejected',
  'withdrawn',
  'hired',
];

router.post(
  '/',
  [
    body('jobId')
      .notEmpty()
      .withMessage('jobId is required')
      .bail()
      .isInt({ min: 1 })
      .withMessage('jobId must be a positive integer')
      .toInt()
      .bail()
      .custom(async (jobId) => {
        const job = await db('jobs').where({ id: jobId }).first();
        if (!job) {
          throw new Error('Job not found');
        }
        if (job.status !== 'published') {
          throw new Error('This job is not accepting applications');
        }
        return true;
      }),
    body('applicantId')
      .notEmpty()
      .withMessage('applicantId is required')
      .bail()
      .isUUID()
      .withMessage('applicantId must be a valid UUID')
      .bail()
      .custom(async (applicantId) => {
        const user = await db('users').where({ id: applicantId }).first();
        if (!user) {
          throw new Error('Applicant not found');
        }
        if (user.role !== 'candidate') {
          throw new Error('Only candidates may submit applications');
        }
        return true;
      }),
    body('coverLetter')
      .optional({ values: 'falsy' })
      .isString()
      .withMessage('coverLetter must be a string')
      .trim()
      .isLength({ max: 10000 })
      .withMessage('coverLetter must be at most 10000 characters'),
    body('resumeUrl')
      .optional({ values: 'falsy' })
      .isString()
      .withMessage('resumeUrl must be a string')
      .trim()
      .isLength({ max: 500 })
      .withMessage('resumeUrl must be at most 500 characters')
      .bail()
      .isURL({ require_protocol: true, require_tld: false, allow_underscores: true })
      .withMessage('resumeUrl must be a valid URL'),
  ],
  handleValidationErrors,
  async (req, res, next) => {
    const jobId = req.body.jobId;
    const applicantId = req.body.applicantId;
    const coverLetter =
      req.body.coverLetter === undefined || req.body.coverLetter === ''
        ? null
        : req.body.coverLetter;
    const resumeUrl =
      req.body.resumeUrl === undefined || req.body.resumeUrl === '' ? null : req.body.resumeUrl;

    try {
      let created;
      await db.transaction(async (trx) => {
        const inserted = await trx('applications')
          .insert({
            job_id: jobId,
            applicant_id: applicantId,
            status: 'submitted',
            cover_letter: coverLetter,
            resume_url: resumeUrl,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
          })
          .returning([
            'id',
            'job_id',
            'applicant_id',
            'status',
            'cover_letter',
            'resume_url',
            'created_at',
            'updated_at',
          ]);
        created = Array.isArray(inserted) ? inserted[0] : inserted;
        if (!created?.id) {
          const row = await trx('applications')
            .where({ job_id: jobId, applicant_id: applicantId })
            .first();
          created = row;
        }
      });

      return res.status(201).json({
        application: serializeApplication(created),
      });
    } catch (err) {
      if (isUniqueViolation(err)) {
        return res.status(409).json({
          errors: [
            {
              type: 'field',
              msg: 'You have already applied to this job',
              path: 'jobId',
            },
          ],
        });
      }
      return next(err);
    }
  },
);

router.get(
  '/:id',
  requireAuth(),
  [param('id').isInt({ min: 1 }).withMessage('Invalid application id').toInt()],
  handleValidationErrors,
  async (req, res, next) => {
    try {
      const application = await db('applications').where({ id: req.params.id }).first();
      if (!application) {
        return res.status(404).json({ error: 'Application not found' });
      }

      const isApplicant = String(application.applicant_id) === String(req.user.id);
      if (!isApplicant && req.user.role !== 'employer') {
        return res.status(403).json({ error: 'Forbidden' });
      }

      if (req.user.role === 'employer') {
        const job = await db('jobs').where({ id: application.job_id }).first();
        if (!job || String(job.employer_id) !== String(req.user.id)) {
          return res.status(403).json({ error: 'Forbidden' });
        }
      }

      return res.json({ application: serializeApplication(application) });
    } catch (err) {
      return next(err);
    }
  },
);

router.patch(
  '/:id/status',
  requireAuth(['employer']),
  [
    param('id').isInt({ min: 1 }).toInt(),
    body('status')
      .notEmpty()
      .isIn(applicationStatuses)
      .withMessage('Invalid application status'),
  ],
  handleValidationErrors,
  async (req, res, next) => {
    try {
      const application = await db('applications').where({ id: req.params.id }).first();
      if (!application) {
        return res.status(404).json({ error: 'Application not found' });
      }

      const job = await db('jobs').where({ id: application.job_id }).first();
      if (!job || String(job.employer_id) !== String(req.user.id)) {
        return res.status(403).json({ error: 'Forbidden' });
      }

      const updated = await db('applications')
        .where({ id: req.params.id })
        .update({
          status: req.body.status,
          updated_at: new Date().toISOString(),
        })
        .returning([
          'id',
          'job_id',
          'applicant_id',
          'status',
          'cover_letter',
          'resume_url',
          'created_at',
          'updated_at',
        ]);

      const row = Array.isArray(updated)
        ? updated[0]
        : await db('applications').where({ id: req.params.id }).first();

      return res.json({ application: serializeApplication(row) });
    } catch (err) {
      return next(err);
    }
  },
);

module.exports = router;
