const express = require('express');
const bcrypt = require('bcrypt');
const { body } = require('express-validator');
const crypto = require('crypto');
const db = require('../db');
const { handleValidationErrors } = require('../middleware/handleValidationErrors');
const { sendVerificationEmailPlaceholder } = require('../services/email');
const { signAccessToken, signRefreshToken } = require('../services/authTokens');

const router = express.Router();

const BCRYPT_ROUNDS = Number(process.env.BCRYPT_ROUNDS || 12);

const passwordPolicy = body('password')
  .isLength({ min: 10, max: 128 })
  .withMessage('Password must be between 10 and 128 characters')
  .matches(/[a-z]/)
  .withMessage('Password must include a lowercase letter')
  .matches(/[A-Z]/)
  .withMessage('Password must include an uppercase letter')
  .matches(/[0-9]/)
  .withMessage('Password must include a number')
  .matches(/[^A-Za-z0-9]/)
  .withMessage('Password must include a special character');

router.post(
  '/register',
  [
    body('email')
      .trim()
      .notEmpty()
      .withMessage('Email is required')
      .isEmail()
      .withMessage('Must be a valid email')
      .bail()
      .normalizeEmail()
      .bail()
      .custom(async (value) => {
        const existing = await db('users').whereRaw('LOWER(email) = LOWER(?)', [value]).first();
        if (existing) {
          throw new Error('Email is already registered');
        }
      }),
    passwordPolicy,
    body('firstName')
      .optional({ values: 'falsy' })
      .trim()
      .isLength({ max: 100 })
      .withMessage('First name is too long')
      .escape(),
    body('lastName')
      .optional({ values: 'falsy' })
      .trim()
      .isLength({ max: 100 })
      .withMessage('Last name is too long')
      .escape(),
    body('role')
      .optional({ values: 'falsy' })
      .trim()
      .isIn(['candidate', 'employer'])
      .withMessage('Role must be candidate or employer'),
  ],
  handleValidationErrors,
  async (req, res, next) => {
    try {
      const email = req.body.email;
      const { firstName, lastName } = req.body;
      const role = req.body.role || 'candidate';
      const password = req.body.password;

      const passwordHash = await bcrypt.hash(password, BCRYPT_ROUNDS);
      const verificationToken = crypto.randomBytes(32).toString('hex');

      const [user] = await db('users')
        .insert({
          email,
          password_hash: passwordHash,
          first_name: firstName || null,
          last_name: lastName || null,
          role,
          email_verification_token: verificationToken,
          email_verified_at: null,
        })
        .returning([
          'id',
          'email',
          'first_name',
          'last_name',
          'role',
          'email_verified_at',
          'created_at',
        ]);

      await sendVerificationEmailPlaceholder({
        toEmail: user.email,
        userId: user.id,
        verificationToken,
      });

      return res.status(201).json({
        message: 'Registration successful. Please verify your email.',
        user: {
          id: user.id,
          email: user.email,
          firstName: user.first_name,
          lastName: user.last_name,
          role: user.role,
          emailVerified: Boolean(user.email_verified_at),
          createdAt: user.created_at,
        },
      });
    } catch (err) {
      if (err && err.code === '23505') {
        return res.status(409).json({
          errors: [{ type: 'field', msg: 'Email is already registered', path: 'email' }],
        });
      }
      return next(err);
    }
  },
);

router.post(
  '/login',
  [
    body('email')
      .trim()
      .notEmpty()
      .withMessage('Email is required')
      .isEmail()
      .withMessage('Must be a valid email')
      .bail()
      .normalizeEmail(),
    body('password').notEmpty().withMessage('Password is required'),
  ],
  handleValidationErrors,
  async (req, res, next) => {
    try {
      const email = req.body.email;
      const password = req.body.password;

      const user = await db('users').whereRaw('LOWER(email) = LOWER(?)', [email]).first();
      if (!user?.password_hash) {
        return res.status(401).json({ error: 'invalid email or password' });
      }

      const match = await bcrypt.compare(password, user.password_hash);
      if (!match) {
        return res.status(401).json({ error: 'invalid email or password' });
      }

      const accessToken = signAccessToken({
        sub: String(user.id),
        email: user.email,
        role: user.role,
      });
      const refreshToken = signRefreshToken({ sub: String(user.id) });

      return res.status(200).json({
        accessToken,
        refreshToken,
        tokenType: 'Bearer',
        expiresIn: process.env.JWT_ACCESS_EXPIRES || '15m',
        user: {
          id: user.id,
          email: user.email,
          firstName: user.first_name,
          lastName: user.last_name,
          role: user.role,
        },
      });
    } catch (err) {
      if (err?.message?.includes('JWT_SECRET')) {
        return res.status(503).json({ error: 'service misconfigured' });
      }
      return next(err);
    }
  },
);

module.exports = router;
