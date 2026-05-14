
import { Routes, Route, Navigate } from 'react-router-dom'
import Login from './pages/Login'
import Register from './pages/Register'
import Dashboard from './pages/Dashboard'
import History from './pages/History'
import Analysis from './pages/Analysis'
import Goals    from './pages/Goals'
import Diary    from './pages/Diary'
import Health   from './pages/Health'
function App() {
  const token = localStorage.getItem('token')

  return (
    <Routes>
      <Route path="/" element={token ? <Navigate to="/dashboard" /> : <Navigate to="/login" />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/dashboard" element={token ? <Dashboard /> : <Navigate to="/login" />} />
      <Route path="/history" element={token ? <History /> : <Navigate to="/login" />} />
      <Route path="/analysis" element={token ? <Analysis /> : <Navigate to="/login" />} />
      <Route path="/goals"    element={token ? <Goals />    : <Navigate to="/login" />} />
      <Route path="/diary"    element={token ? <Diary />    : <Navigate to="/login" />} />
      <Route path="/health"   element={token ? <Health />   : <Navigate to="/login" />} />
    </Routes>
  )
}

export default App