import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { Home } from './pages/home'
import { Redirect } from './pages/redirect'
import { NotFound } from './pages/not-found'
import { Toast } from './components/ui/toast'

export function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/url/not-found" element={<NotFound />} />
        <Route path="/:code" element={<Redirect />} />
        <Route path="*" element={<Navigate to="/url/not-found" replace />} />
      </Routes>
      <Toast />
    </BrowserRouter>
  )
}

