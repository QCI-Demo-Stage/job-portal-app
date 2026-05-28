import { useCallback, useEffect, useId, useRef, useState } from 'react';
import CreatableSelect from 'react-select/creatable';
import type { MultiValue } from 'react-select';
import { fetchProfileSkills, ProfileApiError, updateProfileSkills } from '../../services/profileApi';
import styles from './SkillTagSelect.module.css';

export interface SkillOption {
  readonly value: string;
  readonly label: string;
}

function toOptions(skills: string[]): SkillOption[] {
  return skills.map((skill) => ({ value: skill, label: skill }));
}

function optionsToSkills(options: MultiValue<SkillOption>): string[] {
  return options.map((opt) => opt.value.trim()).filter(Boolean);
}

export interface SkillTagSelectProps {
  /** Called after skills are successfully persisted. */
  onSaved?: (skills: string[]) => void;
  /** Optional label; defaults to "Skills". */
  label?: string;
}

export function SkillTagSelect({ onSaved, label = 'Skills' }: SkillTagSelectProps) {
  const fieldId = useId();
  const selectId = `${fieldId}-select`;
  const statusId = `${fieldId}-status`;
  const descriptionId = `${fieldId}-description`;

  const [options, setOptions] = useState<SkillOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const latestSkillsRef = useRef<string[]>([]);
  const persistRequestRef = useRef(0);

  const loadSkills = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const skills = await fetchProfileSkills();
      latestSkillsRef.current = skills;
      setOptions(toOptions(skills));
    } catch (e) {
      const message = e instanceof ProfileApiError ? e.message : 'Unable to load skills.';
      setError(message);
      setOptions([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadSkills();
  }, [loadSkills]);

  const persistSkills = useCallback(
    async (nextSkills: string[]) => {
      const requestId = ++persistRequestRef.current;
      const previous = latestSkillsRef.current;

      latestSkillsRef.current = nextSkills;
      setOptions(toOptions(nextSkills));
      setSaving(true);
      setError(null);
      setStatusMessage('Saving skills…');

      try {
        const saved = await updateProfileSkills(nextSkills);
        if (requestId !== persistRequestRef.current) {
          return;
        }
        latestSkillsRef.current = saved;
        setOptions(toOptions(saved));
        setStatusMessage('Skills saved.');
        onSaved?.(saved);
      } catch (e) {
        if (requestId !== persistRequestRef.current) {
          return;
        }
        const message = e instanceof ProfileApiError ? e.message : 'Unable to save skills.';
        setError(message);
        setStatusMessage(null);
        latestSkillsRef.current = previous;
        setOptions(toOptions(previous));
      } finally {
        if (requestId === persistRequestRef.current) {
          setSaving(false);
        }
      }
    },
    [onSaved]
  );

  const handleChange = useCallback(
    (selected: MultiValue<SkillOption>) => {
      const nextSkills = optionsToSkills(selected);
      void persistSkills(nextSkills);
    },
    [persistSkills]
  );

  const isDisabled = loading || saving;

  return (
    <div className={styles.root}>
      <label className={styles.label} htmlFor={selectId}>
        {label}
      </label>
      <p className={styles.hint} id={descriptionId}>
        Add or remove skill tags. Type a new skill and press Enter to create it.
      </p>

      <CreatableSelect<SkillOption, true>
        inputId={selectId}
        instanceId={fieldId}
        classNamePrefix="skill-select"
        className={styles.select}
        isMulti
        isClearable
        isDisabled={isDisabled}
        isLoading={loading || saving}
        options={options}
        value={options}
        onChange={handleChange}
        placeholder={loading ? 'Loading skills…' : 'Select or create skills…'}
        noOptionsMessage={() => 'Type to add a skill'}
        formatCreateLabel={(input) => `Add "${input.trim()}"`}
        aria-label={label}
        aria-describedby={`${descriptionId} ${statusId}`}
        aria-invalid={error ? true : undefined}
        aria-busy={saving}
        menuPortalTarget={typeof document !== 'undefined' ? document.body : undefined}
        styles={{ menuPortal: (base) => ({ ...base, zIndex: 9999 }) }}
      />

      <div className={styles.feedback} id={statusId} role="status" aria-live="polite">
        {error && (
          <p className={styles.error} role="alert">
            {error}
          </p>
        )}
        {!error && statusMessage && <p className={styles.status}>{statusMessage}</p>}
      </div>
    </div>
  );
}
