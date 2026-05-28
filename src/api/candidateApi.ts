import type { CandidateProfile, CandidateResume } from '@/types/candidate';

const API_BASE = '/api';

/**
 * Placeholder: bind to GET /api/candidates/:id/profile when backend is ready.
 */
export async function fetchCandidateProfile(
  candidateId: string,
): Promise<CandidateProfile> {
  const response = await fetch(`${API_BASE}/candidates/${candidateId}/profile`);

  if (!response.ok) {
    throw new Error(`Failed to load profile (${response.status})`);
  }

  return response.json() as Promise<CandidateProfile>;
}

/**
 * Placeholder: bind to PATCH /api/candidates/:id/profile when backend is ready.
 */
export async function updateCandidateProfile(
  candidateId: string,
  payload: Partial<CandidateProfile>,
): Promise<CandidateProfile> {
  const response = await fetch(`${API_BASE}/candidates/${candidateId}/profile`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    throw new Error(`Failed to update profile (${response.status})`);
  }

  return response.json() as Promise<CandidateProfile>;
}

/**
 * Integrates with backend file-storage endpoint.
 * Placeholder: bind to POST /api/candidates/:id/resume (multipart/form-data).
 */
export async function uploadCandidateResume(
  candidateId: string,
  file: File,
  onProgress?: (percent: number) => void,
): Promise<CandidateResume> {
  const formData = new FormData();
  formData.append('resume', file);

  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open('POST', `${API_BASE}/candidates/${candidateId}/resume`);
    xhr.withCredentials = true;

    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable && onProgress) {
        onProgress(Math.round((event.loaded / event.total) * 100));
      }
    };

    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        resolve(JSON.parse(xhr.responseText) as CandidateResume);
        return;
      }
      reject(new Error(`Resume upload failed (${xhr.status})`));
    };

    xhr.onerror = () => reject(new Error('Resume upload failed'));
    xhr.send(formData);
  });
}

/**
 * Placeholder: bind to DELETE /api/candidates/:id/resume when backend is ready.
 */
export async function deleteCandidateResume(candidateId: string): Promise<void> {
  const response = await fetch(`${API_BASE}/candidates/${candidateId}/resume`, {
    method: 'DELETE',
  });

  if (!response.ok) {
    throw new Error(`Failed to remove resume (${response.status})`);
  }
}

/**
 * Placeholder: bind to PUT /api/candidates/:id/skills when backend is ready.
 */
export async function updateCandidateSkills(
  candidateId: string,
  skills: string[],
): Promise<string[]> {
  const response = await fetch(`${API_BASE}/candidates/${candidateId}/skills`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ skills }),
  });

  if (!response.ok) {
    throw new Error(`Failed to update skills (${response.status})`);
  }

  const data = (await response.json()) as { skills: string[] };
  return data.skills;
}
