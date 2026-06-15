const express = require('express');
const { body, param, query } = require('express-validator');
const db = require('../db');
const { handleValidationErrors } = require('../middleware/handleValidationErrors');
const { requireAuth } = require('../middleware/auth');
const { serializeJob, serializeJobSummary } = require('../utils/serializers');
const { isUniqueViolation } = require('../utils/dbErrors');

const router = express.Router();

const employmentTypes = ['full_time', 'part_time', 'contract', 'internship', 'temporary'];
const jobStatuses = ['draft', 'published', 'closed', 'archived'];

const LIST_CACHE_MAX_AGE_SECONDS = 60;

function resolveSearchTerm(req) {
  return (req.query.q || req.query.search || '').trim();
}

function applyJobListFilters(q, req) {
  const searchTerm = resolveSearchTerm(req);
  if (searchTerm) {
    const term = `%${searchTerm}%`;
    q = q.andWhere((builder) => {
      builder
        .whereRaw('LOWER(title) LIKE LOWER(?)', [term])
        .orWhereRaw('LOWER(description) LIKE LOWER(?)', [term]);
    });
  }

  if (req.query.location) {
    q = q.andWhereRaw('LOWER(location) LIKE LOWER(?)', [`%${req.query.location}%`]);
  }

  if (req.query.employmentType) {
    q = q.andWhere({ employment_type: req.query.employmentType });
  }

  return q;
}

function applyJobListSort(q, req) {
  const sortBy = req.query.sortBy || 'posted_at';
  if (sortBy === 'salary_desc') {
    return q.orderBy('salary_max', 'desc').orderBy('created_at', 'desc');
  }
  return q.orderBy('created_at', 'desc');
}

router.get(
  '/',
  [
    query('status').optional().isIn(jobStatuses).withMessage('Invalid status filter'),
    query('search').optional().trim().isLength({ max: 200 }),
    query('q').optional().trim().isLength({ max: 200 }),
    query('location').optional().trim().isLength({ max: 200 }),
    query('employmentType').optional().isIn(employmentTypes),
    query('page').optional().isInt({ min: 1 }).toInt(),
    query('limit').optional().isInt({ min: 1, max: 100 }).toInt(),
    query('sortBy').optional().isIn(['posted_at', 'relevance', 'salary_desc']),
  ],
  handleValidationErrors,
  async (req, res, next) => {
    try {
      const status = req.query.status || 'published';
      const page = req.query.page || 1;
      const limit = req.query.limit || 10;

      let q = db('jobs').where({ status });
      q = applyJobListFilters(q, req);
      q = applyJobListSort(q, req);

      const [{ count }] = await q.clone().count('* as count');
      const rows = await q.limit(limit).offset((page - 1) * limit);

      if (status === 'published') {
        res.set('Cache-Control', `public, max-age=${LIST_CACHE_MAX_AGE_SECONDS}`);
      }

      return res.json({
        data: rows.map(serializeJobSummary),
        total: Number(count),
        page,
        pageSize: limit,
        jobs: rows.map(serializeJobSummary),
      });
    } catch (err) {
      return next(err);
    }
  },
);

router.get(
  '/:id',
  [param('id').isInt({ min: 1 }).withMessage('Invalid job id').toInt()],
  handleValidationErrors,
  async (req, res, next) => {
    try {
      const job = await db('jobs').where({ id: req.params.id }).first();
      if (!job) {
        return res.status(404).json({ error: 'Job not found' });
      }
      if (job.status !== 'published') {
        const authHeader = req.headers.authorization;
        if (!authHeader) {
          return res.status(404).json({ error: 'Job not found' });
        }
      }
      return res.json({ job: serializeJob(job) });
    } catch (err) {
      return next(err);
    }
  },
);

router.post(
  '/',
  requireAuth(['employer']),
  [
    body('title').trim().notEmpty().isLength({ max: 200 }),
    body('description').trim().notEmpty(),
    body('location').optional({ values: 'falsy' }).trim().isLength({ max: 200 }),
    body('employmentType').optional().isIn(employmentTypes),
    body('salaryMin').optional({ values: 'falsy' }).isInt({ min: 0 }).toInt(),
    body('salaryMax').optional({ values: 'falsy' }).isInt({ min: 0 }).toInt(),
    body('status').optional().isIn(jobStatuses),
  ],
  handleValidationErrors,
  async (req, res, next) => {
    try {
      const status = req.body.status || 'draft';
      const publishedAt = status === 'published' ? new Date().toISOString() : null;

      const inserted = await db('jobs')
        .insert({
          employer_id: req.user.id,
          title: req.body.title,
          description: req.body.description,
          location: req.body.location || null,
          employment_type: req.body.employmentType || 'full_time',
          salary_min: req.body.salaryMin ?? null,
          salary_max: req.body.salaryMax ?? null,
          status,
          published_at: publishedAt,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        })
        .returning('*');

      const job = Array.isArray(inserted) ? inserted[0] : inserted;
      return res.status(201).json({ job: serializeJob(job) });
    } catch (err) {
      if (isUniqueViolation(err)) {
        return res.status(409).json({ error: 'A job with this title already exists' });
      }
      return next(err);
    }
  },
);

router.put(
  '/:id',
  requireAuth(['employer']),
  [
    param('id').isInt({ min: 1 }).toInt(),
    body('title').optional().trim().notEmpty().isLength({ max: 200 }),
    body('description').optional().trim().notEmpty(),
    body('location').optional({ values: 'null' }).trim().isLength({ max: 200 }),
    body('employmentType').optional().isIn(employmentTypes),
    body('salaryMin').optional({ values: 'null' }).isInt({ min: 0 }).toInt(),
    body('salaryMax').optional({ values: 'null' }).isInt({ min: 0 }).toInt(),
    body('status').optional().isIn(jobStatuses),
  ],
  handleValidationErrors,
  async (req, res, next) => {
    try {
      const job = await db('jobs').where({ id: req.params.id }).first();
      if (!job) {
        return res.status(404).json({ error: 'Job not found' });
      }
      if (String(job.employer_id) !== String(req.user.id)) {
        return res.status(403).json({ error: 'Forbidden' });
      }

      const updates = { updated_at: new Date().toISOString() };
      if (req.body.title !== undefined) updates.title = req.body.title;
      if (req.body.description !== undefined) updates.description = req.body.description;
      if (req.body.location !== undefined) updates.location = req.body.location;
      if (req.body.employmentType !== undefined) updates.employment_type = req.body.employmentType;
      if (req.body.salaryMin !== undefined) updates.salary_min = req.body.salaryMin;
      if (req.body.salaryMax !== undefined) updates.salary_max = req.body.salaryMax;
      if (req.body.status !== undefined) {
        updates.status = req.body.status;
        if (req.body.status === 'published' && !job.published_at) {
          updates.published_at = new Date().toISOString();
        }
      }

      const updated = await db('jobs').where({ id: req.params.id }).update(updates).returning('*');
      const row = Array.isArray(updated) ? updated[0] : await db('jobs').where({ id: req.params.id }).first();
      return res.json({ job: serializeJob(row) });
    } catch (err) {
      if (isUniqueViolation(err)) {
        return res.status(409).json({ error: 'A job with this title already exists' });
      }
      return next(err);
    }
  },
);

router.delete(
  '/:id',
  requireAuth(['employer']),
  [param('id').isInt({ min: 1 }).toInt()],
  handleValidationErrors,
  async (req, res, next) => {
    try {
      const job = await db('jobs').where({ id: req.params.id }).first();
      if (!job) {
        return res.status(404).json({ error: 'Job not found' });
      }
      if (String(job.employer_id) !== String(req.user.id)) {
        return res.status(403).json({ error: 'Forbidden' });
      }

      await db('jobs').where({ id: req.params.id }).del();
      return res.status(204).send();
    } catch (err) {
      return next(err);
    }
  },
);

module.exports = router;
