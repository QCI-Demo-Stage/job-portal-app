import { ErrorBanner } from './components/ErrorBanner'
import { JobListings } from './components/JobListings'
import { ErrorProvider } from './context/ErrorProvider'
import './App.css'

function App() {
  return (
    <ErrorProvider>
      <ErrorBanner />
      <main id="main-content">
        <JobListings />
      </main>
    </ErrorProvider>
  )
}

export default App
