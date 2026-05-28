import { useId, useState, type KeyboardEvent } from 'react';
import AddIcon from '@mui/icons-material/Add';
import {
  Box,
  Button,
  Card,
  CardActions,
  CardContent,
  CardHeader,
  Chip,
  CircularProgress,
  Stack,
  TextField,
  Typography,
} from '@mui/material';

interface SkillTagsSectionProps {
  skills: string[];
  isLoading: boolean;
  isSaving: boolean;
  onAdd: (skill: string) => void;
  onRemove: (skill: string) => void;
  onSave: () => void;
}

export function SkillTagsSection({
  skills,
  isLoading,
  isSaving,
  onAdd,
  onRemove,
  onSave,
}: SkillTagsSectionProps) {
  const [inputValue, setInputValue] = useState('');
  const listId = useId();
  const inputId = useId();

  const handleAdd = () => {
    onAdd(inputValue);
    setInputValue('');
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter') {
      event.preventDefault();
      handleAdd();
    }
  };

  return (
    <Card
      component="section"
      aria-labelledby="skill-tags-heading"
      data-binding="candidate.skills"
    >
      <CardHeader
        id="skill-tags-heading"
        title="Skills"
        subheader="Add tags that describe your expertise"
        titleTypographyProps={{ component: 'h2', variant: 'h6' }}
      />
      <CardContent>
        {isLoading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 3 }}>
            <CircularProgress aria-label="Loading skills" />
          </Box>
        ) : (
          <>
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1} sx={{ mb: 2 }}>
              <TextField
                id={inputId}
                label="Add a skill"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyDown={handleKeyDown}
                fullWidth
                size="small"
                data-binding="candidate.skills.input"
                slotProps={{
                  htmlInput: {
                    'aria-describedby': `${listId}-hint`,
                  },
                }}
              />
              <Button
                variant="outlined"
                startIcon={<AddIcon />}
                onClick={handleAdd}
                disabled={!inputValue.trim()}
                sx={{ flexShrink: 0, minWidth: { sm: 120 } }}
                data-binding="candidate.skills.add"
              >
                Add
              </Button>
            </Stack>

            <Typography id={`${listId}-hint`} variant="caption" color="text.secondary" sx={{ mb: 1, display: 'block' }}>
              Press Enter or click Add. Duplicate skills are ignored.
            </Typography>

            {skills.length === 0 ? (
              <Typography variant="body2" color="text.secondary" data-binding="candidate.skills.empty">
                No skills added yet.
              </Typography>
            ) : (
              <Box
                component="ul"
                id={listId}
                role="list"
                aria-label="Skill tags"
                sx={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  gap: 1,
                  listStyle: 'none',
                  m: 0,
                  p: 0,
                }}
                data-binding="candidate.skills.list"
              >
                {skills.map((skill) => (
                  <Box component="li" key={skill} role="listitem">
                    <Chip
                      label={skill}
                      onDelete={() => onRemove(skill)}
                      data-binding={`candidate.skills.item.${skill}`}
                    />
                  </Box>
                ))}
              </Box>
            )}
          </>
        )}
      </CardContent>
      <CardActions sx={{ px: 2, pb: 2, justifyContent: 'flex-end' }}>
        <Button
          variant="contained"
          onClick={onSave}
          disabled={isLoading || isSaving}
          data-binding="candidate.skills.save"
        >
          {isSaving ? 'Saving…' : 'Save skills'}
        </Button>
      </CardActions>
    </Card>
  );
}
