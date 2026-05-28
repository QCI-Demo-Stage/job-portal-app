import { useState } from 'react';
import { JobList } from './components/JobList';
import { EmployerDashboard } from './components/employer';
import { isEmployer, setAuthSession } from './utils/auth';
import styles from './App.module.css';

type View = 'listings' | 'employer';

export default function App() {
  const [view, setView] = useState<View>('listings');

  const enableDemoEmployer = () => {
    setAuthSession('demo-access-token', 'employer');
    setView('employer');
  };

  return (
    <>
      <header className={styles.siteHeader}>
        <div className={styles.siteHeaderInner}>
          <h1 className={styles.siteTitle}>Job Portal</h1>
          <nav className={styles.nav} aria-label="Main">
            <button
              type="button"
              className={view === 'listings' ? styles.navActive : styles.navLink}
              aria-current={view === 'listings' ? 'page' : undefined}
              onClick={() => setView('listings')}
            >
              Open positions
            </button>
            <button
              type="button"
              className={view === 'employer' ? styles.navActive : styles.navLink}
              aria-current={view === 'employer' ? 'page' : undefined}
              onClick={() => setView('employer')}
            >
              Employer dashboard
            </button>
          </nav>
        </div>
      </header>

      <main className={styles.main}>
        {view === 'listings' && (
          <section aria-labelledby="listings-heading">
            <h2 id="listings-heading">Open positions</h2>
            <JobList />
          </section>
        )}
        {view === 'employer' && (
          <section aria-labelledby="employer-dashboard-heading">
            {!isEmployer() && (
              <p className={styles.demoHint}>
                Demo:{' '}
                <button type="button" className={styles.demoBtn} onClick={enableDemoEmployer}>
                  Use demo employer session
                </button>{' '}
                (stores a token in localStorage for API calls).
              </p>
            )}
            <EmployerDashboard />
          </section>
        )}
      </main>
    </>
  );
}
