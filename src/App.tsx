import { Navigate, Route, Routes } from 'react-router-dom';
import { AppLayout } from './components/layout/AppLayout';
import { CandidateProfilePage } from './pages/candidate/CandidateProfilePage';

export default function App() {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route path="/" element={<Navigate to="/candidate/profile" replace />} />
        <Route path="/candidate/profile" element={<CandidateProfilePage />} />
      </Route>
    </Routes>
  );
}
