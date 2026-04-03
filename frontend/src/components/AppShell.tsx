import DashboardRoundedIcon from '@mui/icons-material/DashboardRounded'
import LogoutRoundedIcon from '@mui/icons-material/LogoutRounded'
import ReportProblemRoundedIcon from '@mui/icons-material/ReportProblemRounded'
import {
  AppBar,
  Box,
  Button,
  Container,
  Stack,
  Toolbar,
  Typography,
} from '@mui/material'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useAuth } from '../modules/auth/auth-context'

const navItems = [
  { label: 'Dashboard', href: '/dashboard', icon: <DashboardRoundedIcon fontSize="small" /> },
  { label: 'Ocorrencias', href: '/ocorrencias', icon: <ReportProblemRoundedIcon fontSize="small" /> },
]

export function AppShell() {
  const navigate = useNavigate()
  const { logout } = useAuth()

  async function handleLogout() {
    await logout()
    navigate('/login', { replace: true })
  }

  return (
    <Box sx={{ minHeight: '100vh', pb: 6 }}>
      <AppBar
        position="sticky"
        color="transparent"
        elevation={0}
        sx={{
          backdropFilter: 'blur(16px)',
          backgroundColor: 'rgba(248, 244, 235, 0.72)',
          borderBottom: '1px solid rgba(15, 118, 110, 0.12)',
        }}
      >
        <Toolbar sx={{ minHeight: 80 }}>
          <Container
            maxWidth="xl"
            sx={{
              display: 'flex',
              alignItems: { xs: 'flex-start', md: 'center' },
              justifyContent: 'space-between',
              flexDirection: { xs: 'column', md: 'row' },
              gap: { xs: 2, md: 0 },
              py: { xs: 1.5, md: 0 },
            }}
          >
            <Stack direction="row" spacing={2} alignItems="center">
              <Box
                sx={{
                  width: 48,
                  height: 48,
                  borderRadius: 3,
                  background: 'linear-gradient(135deg, #0f766e 0%, #f97316 100%)',
                  display: 'grid',
                  placeItems: 'center',
                  color: '#fffdf8',
                  fontWeight: 800,
                }}
              >
                Fx
              </Box>
              <Box>
                <Typography variant="h6" sx={{ lineHeight: 1 }}>
                  Fiscaliza
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Painel operacional de ocorrencias
                </Typography>
              </Box>
            </Stack>

            <Stack
              direction="row"
              spacing={1}
              alignItems="center"
              sx={{ flexWrap: 'wrap', rowGap: 1, justifyContent: { xs: 'flex-start', md: 'flex-end' } }}
            >
              {navItems.map((item) => (
                <Button
                  key={item.href}
                  component={NavLink}
                  to={item.href}
                  startIcon={item.icon}
                  color="inherit"
                  sx={{
                    px: 2,
                    '&.active': {
                      backgroundColor: 'rgba(15, 118, 110, 0.12)',
                      color: 'primary.dark',
                    },
                  }}
                >
                  {item.label}
                </Button>
              ))}
              <Button
                color="inherit"
                variant="outlined"
                startIcon={<LogoutRoundedIcon />}
                onClick={handleLogout}
              >
                Sair
              </Button>
            </Stack>
          </Container>
        </Toolbar>
      </AppBar>

      <Container maxWidth="xl" sx={{ pt: { xs: 3, md: 5 } }}>
        <Outlet />
      </Container>
    </Box>
  )
}
