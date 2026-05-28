export interface CandidateResume {
  id: string;
  fileName: string;
  url: string;
  uploadedAt: string;
  mimeType: string;
}

export interface CandidateProfile {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  location: string;
  headline: string;
  bio: string;
  resume: CandidateResume | null;
  skills: string[];
}

export type CandidateProfileField = keyof Pick<
  CandidateProfile,
  'firstName' | 'lastName' | 'email' | 'phone' | 'location' | 'headline' | 'bio'
>;

export interface CandidateProfileDraft {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  location: string;
  headline: string;
  bio: string;
}
