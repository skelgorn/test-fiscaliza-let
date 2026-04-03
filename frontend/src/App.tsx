import { CircularProgress, Stack } from '@mui/material'
import { lazy, Suspense } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import { AppShell } from './components/AppShell'
import { ProtectedRoute } from './modules/auth/ProtectedRoute'

const LoginPage = lazy(async () => ({
  default: (await import('./pages/LoginPage')).LoginPage,
}))

const DashboardPage = lazy(async () => ({
  default: (await import('./pages/DashboardPage')).DashboardPage,
}))

const OcorrenciasPage = lazy(async () => ({
  default: (await import('./pages/OcorrenciasPage')).OcorrenciasPage,
}))

function RouteFallback() {
  return (
    <Stack sx={{ minHeight: '60vh' }} alignItems="center" justifyContent="center">
      <CircularProgress />
    </Stack>
  )
}

function App() {
  return (
    <Suspense fallback={<RouteFallback />}>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route
          path="/"
          element={
            <ProtectedRoute>
              <AppShell />
            </ProtectedRoute>
          }
        >
          <Route index element={<Navigate to="/dashboard" replace />} />
          <Route path="dashboard" element={<DashboardPage />} />
          <Route path="ocorrencias" element={<OcorrenciasPage />} />
        </Route>
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </Suspense>
  )
}

export default App
