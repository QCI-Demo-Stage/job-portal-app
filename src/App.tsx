import { useState } from 'react';
import { JobList } from './components/JobList';
import { CandidateProfile } from './pages/CandidateProfile';
import styles from './App.module.css';

type View = 'jobs' | 'profile';

export default function App() {
  const [view, setView] = useState<View>('profile');

  return (
    <div className={styles.shell}>
      <nav className={styles.nav} aria-label="Main">
        <button
          type="button"
          className={`${styles.navLink} ${view === 'jobs' ? styles.navLinkActive : ''}`}
          aria-current={view === 'jobs' ? 'page' : undefined}
          onClick={() => setView('jobs')}
        >
          Job listings
        </button>
        <button
          type="button"
          className={`${styles.navLink} ${view === 'profile' ? styles.navLinkActive : ''}`}
          aria-current={view === 'profile' ? 'page' : undefined}
          onClick={() => setView('profile')}
        >
          Candidate profile
        </button>
      </nav>

      {view === 'profile' ? (
        <CandidateProfile />
      ) : (
        <div className={styles.panel}>
          <h1 className={styles.panelTitle}>Open positions</h1>
          <JobList />
        </div>
      )}
    </div>
  );
}
