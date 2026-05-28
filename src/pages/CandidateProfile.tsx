import { SkillTagSelect } from '../components/SkillTagSelect';
import styles from './CandidateProfile.module.css';

export function CandidateProfile() {
  return (
    <section className={styles.profile} aria-labelledby="profile-heading">
      <header className={styles.header}>
        <h1 id="profile-heading" className={styles.title}>
          Candidate profile
        </h1>
        <p className={styles.subtitle}>
          Manage your professional skills so employers can find the right match.
        </p>
      </header>

      <div className={styles.card}>
        <SkillTagSelect label="Skill tags" />
      </div>
    </section>
  );
}
