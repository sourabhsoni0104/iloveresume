import { Navigate, Route, Routes } from 'react-router-dom'
import Dashboard from './pages/dashboard.jsx'
import Home from './pages/home.jsx'
import Preview from './pages/preview.jsx'
import ResumeBuilder, { NewResume } from './pages/resumebuilder.jsx'

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/app" element={<Dashboard />} />
      <Route path="/app/new" element={<NewResume />} />
      <Route path="/app/builder/:resumeId" element={<ResumeBuilder />} />
      <Route path="/view/:resumeId" element={<Preview />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
