import axios, { type AxiosError } from 'axios';

export class ProfileApiError extends Error {
  readonly status?: number;

  readonly details?: unknown;

  constructor(message: string, status?: number, details?: unknown) {
    super(message);
    this.name = 'ProfileApiError';
    this.status = status;
    this.details = details;
  }
}

const defaultBaseUrl =
  typeof import.meta.env.VITE_API_BASE_URL === 'string' && import.meta.env.VITE_API_BASE_URL.length > 0
    ? import.meta.env.VITE_API_BASE_URL
    : '';

export const profileApiClient = axios.create({
  baseURL: defaultBaseUrl,
  timeout: 15_000,
  headers: {
    Accept: 'application/json',
    'Content-Type': 'application/json',
  },
});

function toProfileApiError(error: unknown): ProfileApiError {
  if (axios.isAxiosError(error)) {
    const ax = error as AxiosError<{ message?: string; error?: string }>;
    const status = ax.response?.status;
    const body = ax.response?.data;
    const msg =
      (typeof body === 'object' && body && 'message' in body && typeof body.message === 'string'
        ? body.message
        : null) ??
      (typeof body === 'object' && body && 'error' in body && typeof body.error === 'string'
        ? body.error
        : null) ??
      ax.message ??
      'Request failed';
    return new ProfileApiError(msg, status, body);
  }
  if (error instanceof Error) {
    return new ProfileApiError(error.message);
  }
  return new ProfileApiError('Unexpected error while updating profile skills.');
}

function asRecord(value: unknown): Record<string, unknown> | null {
  return value !== null && typeof value === 'object' && !Array.isArray(value) ? (value as Record<string, unknown>) : null;
}

/** Normalizes API payloads to a deduplicated list of skill tag strings. */
export function normalizeSkillsResponse(payload: unknown): string[] {
  if (Array.isArray(payload)) {
    return dedupeSkillTags(payload.map(String));
  }

  const body = asRecord(payload);
  if (!body) {
    return [];
  }

  const keys = ['skills', 'tags', 'data'] as const;
  for (const key of keys) {
    const value = body[key];
    if (Array.isArray(value)) {
      return dedupeSkillTags(value.map(String));
    }
    const nested = asRecord(value);
    if (nested && Array.isArray(nested.skills)) {
      return dedupeSkillTags(nested.skills.map(String));
    }
  }

  return [];
}

export function dedupeSkillTags(tags: string[]): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const raw of tags) {
    const trimmed = raw.trim();
    if (!trimmed) {
      continue;
    }
    const key = trimmed.toLowerCase();
    if (seen.has(key)) {
      continue;
    }
    seen.add(key);
    out.push(trimmed);
  }
  return out;
}

/**
 * Loads the candidate's skill tags from `GET /profile/skills`.
 */
export async function fetchProfileSkills(): Promise<string[]> {
  try {
    const { data } = await profileApiClient.get<unknown>('/profile/skills');
    return normalizeSkillsResponse(data);
  } catch (err) {
    throw toProfileApiError(err);
  }
}

/**
 * Persists skill tags to `PUT /profile/skills` whenever the selection changes.
 */
export async function updateProfileSkills(skills: string[]): Promise<string[]> {
  const payload = { skills: dedupeSkillTags(skills) };
  try {
    const { data } = await profileApiClient.put<unknown>('/profile/skills', payload);
    return normalizeSkillsResponse(data ?? payload);
  } catch (err) {
    throw toProfileApiError(err);
  }
}
