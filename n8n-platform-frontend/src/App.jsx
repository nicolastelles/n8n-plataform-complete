import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import Dashboard from '@/pages/Dashboard'
import Workflows from '@/pages/Workflows'
import Credentials from '@/pages/Credentials'
import Metrics from '@/pages/Metrics'
import './App.css'

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/workflows" element={<Workflows />} />
        <Route path="/credentials" element={<Credentials />} />
        <Route path="/metrics" element={<Metrics />} />
      </Routes>
    </Router>
  )
}

export default App
