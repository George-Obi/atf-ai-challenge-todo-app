import { Route, Routes } from 'react-router-dom'
import Landing from './pages/Landing'
import Placeholder from './pages/Placeholder'

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/login" element={<Placeholder title="Log in" />} />
      <Route path="/signup" element={<Placeholder title="Create your account" />} />
      <Route path="*" element={<Placeholder title="Page not found" />} />
    </Routes>
  )
}
