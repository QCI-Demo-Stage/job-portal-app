import {
  Box,
  Button,
  Card,
  CardActions,
  CardContent,
  CardHeader,
  CircularProgress,
  Grid2 as Grid,
  TextField,
} from '@mui/material';
import type { CandidateProfileDraft, CandidateProfileField } from '@/types/candidate';

interface PersonalInfoSectionProps {
  draft: CandidateProfileDraft;
  isLoading: boolean;
  isSaving: boolean;
  onFieldChange: (field: CandidateProfileField, value: string) => void;
  onSave: () => void;
}

const FIELDS: Array<{
  field: CandidateProfileField;
  label: string;
  required?: boolean;
  multiline?: boolean;
  rows?: number;
  autoComplete?: string;
}> = [
  { field: 'firstName', label: 'First name', required: true, autoComplete: 'given-name' },
  { field: 'lastName', label: 'Last name', required: true, autoComplete: 'family-name' },
  { field: 'email', label: 'Email', required: true, autoComplete: 'email' },
  { field: 'phone', label: 'Phone', autoComplete: 'tel' },
  { field: 'location', label: 'Location', autoComplete: 'address-level2' },
  { field: 'headline', label: 'Professional headline' },
  { field: 'bio', label: 'Bio', multiline: true, rows: 4 },
];

export function PersonalInfoSection({
  draft,
  isLoading,
  isSaving,
  onFieldChange,
  onSave,
}: PersonalInfoSectionProps) {
  return (
    <Card
      component="section"
      aria-labelledby="personal-info-heading"
      data-binding="candidate.personalInfo"
    >
      <CardHeader
        id="personal-info-heading"
        title="Personal information"
        subheader="View and edit your profile details"
        titleTypographyProps={{ component: 'h2', variant: 'h6' }}
      />
      <CardContent>
        {isLoading ? (
          <BoxCentered>
            <CircularProgress aria-label="Loading personal information" />
          </BoxCentered>
        ) : (
          <Grid container spacing={2}>
            {FIELDS.map(({ field, label, required, multiline, rows, autoComplete }) => (
              <Grid key={field} size={{ xs: 12, sm: field === 'bio' ? 12 : 6 }}>
                <TextField
                  fullWidth
                  id={`candidate-${field}`}
                  name={field}
                  label={label}
                  value={draft[field]}
                  onChange={(e) => onFieldChange(field, e.target.value)}
                  required={required}
                  multiline={multiline}
                  rows={rows}
                  autoComplete={autoComplete}
                  data-binding={`candidate.${field}`}
                  slotProps={{
                    input: {
                      'aria-required': required ? true : undefined,
                    },
                  }}
                />
              </Grid>
            ))}
          </Grid>
        )}
      </CardContent>
      <CardActions sx={{ px: 2, pb: 2, justifyContent: 'flex-end' }}>
        <Button
          variant="contained"
          onClick={onSave}
          disabled={isLoading || isSaving}
          data-binding="candidate.savePersonalInfo"
        >
          {isSaving ? 'Saving…' : 'Save changes'}
        </Button>
      </CardActions>
    </Card>
  );
}

function BoxCentered({ children }: { children: React.ReactNode }) {
  return (
    <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
      {children}
    </Box>
  );
}
