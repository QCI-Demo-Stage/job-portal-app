import { JobList } from './components/JobList';

export default function App() {
  return (
    <main style={{ maxWidth: 960, margin: '0 auto', padding: '1.5rem' }}>
      <h1 style={{ fontSize: '1.5rem', marginBottom: '1rem' }}>Open positions</h1>
      <JobList />
    </main>
  );
}
