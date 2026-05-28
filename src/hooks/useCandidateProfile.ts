import { useCallback, useEffect, useState } from 'react';
import {
  deleteCandidateResume,
  fetchCandidateProfile,
  updateCandidateProfile,
  updateCandidateSkills,
  uploadCandidateResume,
} from '@/api/candidateApi';
import type {
  CandidateProfile,
  CandidateProfileDraft,
  CandidateProfileField,
} from '@/types/candidate';

const PLACEHOLDER_CANDIDATE_ID = 'me';

const EMPTY_DRAFT: CandidateProfileDraft = {
  firstName: '',
  lastName: '',
  email: '',
  phone: '',
  location: '',
  headline: '',
  bio: '',
};

function toDraft(profile: CandidateProfile): CandidateProfileDraft {
  return {
    firstName: profile.firstName,
    lastName: profile.lastName,
    email: profile.email,
    phone: profile.phone,
    location: profile.location,
    headline: profile.headline,
    bio: profile.bio,
  };
}

/**
 * Data-binding hook for the candidate profile page.
 * Replace PLACEHOLDER_CANDIDATE_ID with auth context when available.
 */
export function useCandidateProfile(candidateId = PLACEHOLDER_CANDIDATE_ID) {
  const [profile, setProfile] = useState<CandidateProfile | null>(null);
  const [draft, setDraft] = useState<CandidateProfileDraft>(EMPTY_DRAFT);
  const [skills, setSkills] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadProfile = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await fetchCandidateProfile(candidateId);
      setProfile(data);
      setDraft(toDraft(data));
      setSkills(data.skills);
    } catch {
      setProfile(null);
      setDraft(EMPTY_DRAFT);
      setSkills([]);
      setError('Unable to load profile. Showing editable placeholders.');
    } finally {
      setIsLoading(false);
    }
  }, [candidateId]);

  useEffect(() => {
    void loadProfile();
  }, [loadProfile]);

  const updateField = useCallback(
    (field: CandidateProfileField, value: string) => {
      setDraft((prev) => ({ ...prev, [field]: value }));
    },
    [],
  );

  const savePersonalInfo = useCallback(async () => {
    setIsSaving(true);
    setError(null);
    try {
      const updated = await updateCandidateProfile(candidateId, draft);
      setProfile(updated);
      setDraft(toDraft(updated));
    } catch {
      setError('Failed to save personal information.');
    } finally {
      setIsSaving(false);
    }
  }, [candidateId, draft]);

  const uploadResume = useCallback(
    async (file: File) => {
      setUploadProgress(0);
      setError(null);
      try {
        const resume = await uploadCandidateResume(
          candidateId,
          file,
          setUploadProgress,
        );
        setProfile((prev) => (prev ? { ...prev, resume } : prev));
      } catch {
        setError('Failed to upload resume. Ensure the file is a PDF under 5 MB.');
      } finally {
        setUploadProgress(null);
      }
    },
    [candidateId],
  );

  const removeResume = useCallback(async () => {
    setError(null);
    try {
      await deleteCandidateResume(candidateId);
      setProfile((prev) => (prev ? { ...prev, resume: null } : prev));
    } catch {
      setError('Failed to remove resume.');
    }
  }, [candidateId]);

  const addSkill = useCallback((skill: string) => {
    const trimmed = skill.trim();
    if (!trimmed) return;
    setSkills((prev) =>
      prev.some((s) => s.toLowerCase() === trimmed.toLowerCase())
        ? prev
        : [...prev, trimmed],
    );
  }, []);

  const removeSkill = useCallback((skill: string) => {
    setSkills((prev) => prev.filter((s) => s !== skill));
  }, []);

  const saveSkills = useCallback(async () => {
    setIsSaving(true);
    setError(null);
    try {
      const updated = await updateCandidateSkills(candidateId, skills);
      setSkills(updated);
      setProfile((prev) => (prev ? { ...prev, skills: updated } : prev));
    } catch {
      setError('Failed to save skills.');
    } finally {
      setIsSaving(false);
    }
  }, [candidateId, skills]);

  return {
    candidateId,
    profile,
    draft,
    skills,
    resume: profile?.resume ?? null,
    isLoading,
    isSaving,
    uploadProgress,
    error,
    updateField,
    savePersonalInfo,
    uploadResume,
    removeResume,
    addSkill,
    removeSkill,
    saveSkills,
    reload: loadProfile,
  };
}
