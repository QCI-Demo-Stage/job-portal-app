import { Alert, Box, Grid2 as Grid, Typography } from '@mui/material';
import { PersonalInfoSection } from '@/components/candidate/PersonalInfoSection';
import { ResumeUploadSection } from '@/components/candidate/ResumeUploadSection';
import { SkillTagsSection } from '@/components/candidate/SkillTagsSection';
import { useCandidateProfile } from '@/hooks/useCandidateProfile';

export function CandidateProfilePage() {
  const {
    draft,
    skills,
    resume,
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
  } = useCandidateProfile();

  return (
    <Box component="article" data-binding="candidate.profilePage">
      <Typography
        component="h1"
        variant="h4"
        gutterBottom
        sx={{ fontWeight: 600, mb: { xs: 2, md: 3 } }}
      >
        Candidate profile
      </Typography>

      {error && (
        <Alert severity="warning" sx={{ mb: 3 }} role="status">
          {error}
        </Alert>
      )}

      <Grid container spacing={3}>
        <Grid size={{ xs: 12, lg: 8 }}>
          <Grid container spacing={3} direction="column">
            <Grid size={12}>
              <PersonalInfoSection
                draft={draft}
                isLoading={isLoading}
                isSaving={isSaving}
                onFieldChange={updateField}
                onSave={() => void savePersonalInfo()}
              />
            </Grid>
            <Grid size={12}>
              <SkillTagsSection
                skills={skills}
                isLoading={isLoading}
                isSaving={isSaving}
                onAdd={addSkill}
                onRemove={removeSkill}
                onSave={() => void saveSkills()}
              />
            </Grid>
          </Grid>
        </Grid>

        <Grid size={{ xs: 12, lg: 4 }}>
          <ResumeUploadSection
            resume={resume}
            uploadProgress={uploadProgress}
            isLoading={isLoading}
            onUpload={(file) => void uploadResume(file)}
            onRemove={() => void removeResume()}
          />
        </Grid>
      </Grid>
    </Box>
  );
}
