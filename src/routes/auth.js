import { Router } from "express";
import bcrypt from "bcrypt";
import { getPool } from "../db/pool.js";
import { signAccessToken, signRefreshToken } from "../services/authTokens.js";

const router = Router();

const EMAIL_RE =
  /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*$/;

function parseMaxAgeMs(expiresIn) {
  const m = String(expiresIn).trim().match(/^(\d+)([smhd])$/i);
  if (!m) return 7 * 24 * 60 * 60 * 1000;
  const n = Number(m[1]);
  const u = m[2].toLowerCase();
  const mult =
    u === "s" ? 1000 : u === "m" ? 60_000 : u === "h" ? 3_600_000 : 86_400_000;
  return n * mult;
}

router.post("/login", async (req, res) => {
  const emailRaw = req.body?.email;
  const password = req.body?.password;

  if (typeof emailRaw !== "string" || typeof password !== "string") {
    return res.status(400).json({ error: "email and password are required" });
  }

  const email = emailRaw.trim().toLowerCase();
  if (!email || password.length === 0) {
    return res.status(400).json({ error: "email and password are required" });
  }
  if (email.length > 254 || !EMAIL_RE.test(email)) {
    return res.status(400).json({ error: "invalid email format" });
  }

  let client;
  try {
    client = await getPool().connect();
    const r = await client.query(
      `SELECT id, email, password_hash, role
       FROM users
       WHERE lower(email) = $1
       LIMIT 1`,
      [email]
    );
    const row = r.rows[0];
    const genericUnauthorized = () =>
      res.status(401).json({ error: "invalid email or password" });

    if (!row?.password_hash) {
      return genericUnauthorized();
    }

    const match = await bcrypt.compare(password, row.password_hash);
    if (!match) {
      return genericUnauthorized();
    }

    const sub = String(row.id);
    const accessToken = signAccessToken({
      sub,
      email: row.email,
      role: row.role,
    });
    const refreshToken = signRefreshToken({ sub });

    const refreshExpires = process.env.JWT_REFRESH_EXPIRES ?? "7d";
    res.cookie("refreshToken", refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      path: "/",
      maxAge: parseMaxAgeMs(refreshExpires),
    });

    return res.status(200).json({
      accessToken,
      refreshToken,
      tokenType: "Bearer",
      expiresIn: process.env.JWT_ACCESS_EXPIRES ?? "15m",
      user: {
        id: row.id,
        email: row.email,
        role: row.role,
      },
    });
  } catch (err) {
    if (err?.message === "DATABASE_URL is not set") {
      return res.status(503).json({ error: "service misconfigured" });
    }
    if (err?.message?.includes("JWT_SECRET")) {
      return res.status(503).json({ error: "service misconfigured" });
    }
    if (err?.code === "ECONNREFUSED" || err?.code === "ENOTFOUND") {
      return res.status(503).json({ error: "database unavailable" });
    }
    console.error("login error", err);
    return res.status(500).json({ error: "internal server error" });
  } finally {
    client?.release();
  }
});

export default router;
