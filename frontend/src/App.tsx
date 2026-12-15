import { Route, Routes } from 'react-router-dom'
import { AuthProvider } from './auth/AuthContext'
import { GuestOnly, RequireAuth } from './auth/guards'
import AuthPage from './pages/AuthPage'
import Landing from './pages/Landing'
import Lists from './pages/Lists'
import Placeholder from './pages/Placeholder'

export default function App() {
  return (
    <AuthProvider>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<GuestOnly><AuthPage key="login" mode="login" /></GuestOnly>} />
        <Route path="/signup" element={<GuestOnly><AuthPage key="signup" mode="signup" /></GuestOnly>} />
        <Route path="/lists/:listId?" element={<RequireAuth><Lists /></RequireAuth>} />
        <Route path="*" element={<Placeholder title="Page not found" />} />
      </Routes>
    </AuthProvider>
  )
}
