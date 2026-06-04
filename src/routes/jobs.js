const express = require('express');
const { query } = require('express-validator');
const db = require('../db');
const { handleValidationErrors } = require('../middleware/handleValidationErrors');

const router = express.Router();

function mapJobRow(row) {
  return {
    id: String(row.id),
    title: row.title,
    company: row.company_name || undefined,
    location: row.location || undefined,
    employmentType: row.employment_type,
    remote: Boolean(row.remote),
    postedAt: row.published_at || row.created_at,
    salaryMin: row.salary_min ?? undefined,
    salaryMax: row.salary_max ?? undefined,
    status: row.status,
  };
}

router.get(
  '/',
  [
    query('page').optional().isInt({ min: 1 }).withMessage('page must be a positive integer').toInt(),
    query('pageSize')
      .optional()
      .isInt({ min: 1, max: 100 })
      .withMessage('pageSize must be between 1 and 100')
      .toInt(),
    query('limit')
      .optional()
      .isInt({ min: 1, max: 100 })
      .withMessage('limit must be between 1 and 100')
      .toInt(),
    query('search').optional().trim().isLength({ max: 200 }).withMessage('search is too long'),
    query('location').optional().trim().isLength({ max: 200 }).withMessage('location is too long'),
    query('employmentType')
      .optional()
      .trim()
      .isIn(['full_time', 'part_time', 'contract', 'internship', 'temporary'])
      .withMessage('employmentType is invalid'),
    query('remote').optional().isBoolean().withMessage('remote must be a boolean').toBoolean(),
    query('sortBy')
      .optional()
      .trim()
      .isIn(['published_at', 'created_at', 'title'])
      .withMessage('sortBy is invalid'),
    query('sortOrder').optional().trim().isIn(['asc', 'desc']).withMessage('sortOrder must be asc or desc'),
  ],
  handleValidationErrors,
  async (req, res, next) => {
    try {
      const page = req.query.page || 1;
      const pageSize = req.query.pageSize || req.query.limit || 10;
      const offset = (page - 1) * pageSize;
      const sortBy = req.query.sortBy || 'published_at';
      const sortOrder = req.query.sortOrder || 'desc';

      let q = db('jobs as j')
        .leftJoin('users as u', 'j.employer_id', 'u.id')
        .where('j.status', 'published')
        .select(
          'j.id',
          'j.title',
          'j.description',
          'j.location',
          'j.employment_type',
          'j.salary_min',
          'j.salary_max',
          'j.status',
          'j.published_at',
          'j.created_at',
          db.raw("COALESCE(u.first_name || ' ' || u.last_name, u.email) as company_name"),
          db.raw("CASE WHEN j.location ILIKE '%remote%' THEN true ELSE false END as remote"),
        );

      if (req.query.search) {
        const term = `%${req.query.search}%`;
        q = q.andWhere((builder) => {
          builder.whereILike('j.title', term).orWhereILike('j.description', term);
        });
      }
      if (req.query.location) {
        q = q.andWhereILike('j.location', `%${req.query.location}%`);
      }
      if (req.query.employmentType) {
        q = q.andWhere('j.employment_type', req.query.employmentType);
      }
      if (req.query.remote === true) {
        q = q.andWhereILike('j.location', '%remote%');
      }

      const countRow = await q.clone().clearSelect().count({ total: 'j.id' }).first();
      const total = Number(countRow?.total || 0);

      const rows = await q.orderBy(`j.${sortBy}`, sortOrder).limit(pageSize).offset(offset);
      const jobs = rows.map(mapJobRow);
      const totalPages = Math.max(1, Math.ceil(total / pageSize));

      return res.status(200).json({
        jobs,
        pagination: {
          page,
          pageSize,
          total,
          totalPages,
        },
      });
    } catch (err) {
      return next(err);
    }
  },
);

module.exports = router;
