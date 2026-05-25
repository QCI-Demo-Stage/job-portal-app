const express = require('express');
const { body } = require('express-validator');
const db = require('../db');
const { handleValidationErrors } = require('../middleware/handleValidationErrors');

const router = express.Router();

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
        const [row] = await trx('applications')
          .insert({
            job_id: jobId,
            applicant_id: applicantId,
            status: 'submitted',
            cover_letter: coverLetter,
            resume_url: resumeUrl,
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
        created = row;
      });

      return res.status(201).json({
        application: {
          id: String(created.id),
          jobId: String(created.job_id),
          applicantId: created.applicant_id,
          status: created.status,
          coverLetter: created.cover_letter,
          resumeUrl: created.resume_url,
          createdAt: created.created_at,
          updatedAt: created.updated_at,
        },
      });
    } catch (err) {
      if (err && err.code === '23505') {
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

module.exports = router;
