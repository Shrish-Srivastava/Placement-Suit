import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { StateProvider } from './store/StateContext'
import { Layout } from './components/Layout'
import { Home } from './pages/Home'
import { Dashboard } from './pages/Dashboard'
import { Jobs } from './pages/Jobs'
import { Analyze } from './pages/Analyze'
import { Resume } from './pages/Resume'
import { Applications } from './pages/Applications'
import { Settings } from './pages/Settings'
import { Proof } from './pages/Proof'
import './App.css'

function App() {
  return (
    <StateProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Layout />}>
            <Route index element={<Home />} />
            <Route path="dashboard" element={<Dashboard />} />
            <Route path="jobs" element={<Jobs />} />
            <Route path="analyze" element={<Analyze />} />
            <Route path="resume" element={<Resume />} />
            <Route path="applications" element={<Applications />} />
            <Route path="settings" element={<Settings />} />
            <Route path="proof" element={<Proof />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </StateProvider>
  )
}

export default App
