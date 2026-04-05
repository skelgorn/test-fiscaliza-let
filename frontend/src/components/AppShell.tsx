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
    <Box sx={{ minHeight: '100vh', pb: { xs: 4, md: 6 }, display: 'flex', flexDirection: 'column' }}>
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
        <Toolbar sx={{ minHeight: { xs: 88, md: 80 }, px: { xs: 0, sm: 2 } }}>
          <Container
            maxWidth="xl"
            sx={{
              display: 'flex',
              alignItems: { xs: 'stretch', md: 'center' },
              justifyContent: 'space-between',
              flexDirection: { xs: 'column', md: 'row' },
              gap: { xs: 1, md: 0 },
              py: { xs: 1, md: 0 },
            }}
          >
            <Stack direction="row" spacing={1.5} alignItems="center" sx={{ width: { xs: '100%', md: 'auto' } }}>
              <Box
                sx={{
                  width: { xs: 44, md: 48 },
                  height: { xs: 44, md: 48 },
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
              <Box sx={{ minWidth: 0 }}>
                <Typography variant="h6" sx={{ lineHeight: 1, fontSize: { xs: '1.05rem', md: '1.25rem' } }}>
                  Fiscaliza
                </Typography>
              </Box>
            </Stack>

            <Stack
              direction="row"
              spacing={1}
              alignItems="center"
              sx={{
                justifyContent: { xs: 'stretch', md: 'flex-end' },
                width: { xs: '100%', md: 'auto' },
              }}
            >
              <Stack
                direction="row"
                spacing={0.5}
                alignItems="center"
                sx={{
                  flexWrap: 'nowrap',
                  p: 0.5,
                  borderRadius: 999,
                  backgroundColor: 'rgba(255, 253, 248, 0.92)',
                  border: '1px solid rgba(15, 118, 110, 0.12)',
                  width: { xs: '100%', sm: 'auto' },
                }}
              >
                {navItems.map((item) => (
                  <Button
                    key={item.href}
                    component={NavLink}
                    to={item.href}
                    startIcon={item.icon}
                    color="inherit"
                    sx={{
                      px: { xs: 1.25, md: 2 },
                      fontSize: { xs: '0.95rem', md: '1rem' },
                      minWidth: 0,
                      flex: { xs: 1, sm: 'initial' },
                      '&.active': {
                        backgroundColor: 'rgba(15, 118, 110, 0.12)',
                        color: 'primary.dark',
                      },
                    }}
                  >
                    {item.label}
                  </Button>
                ))}
              </Stack>
            </Stack>
          </Container>
        </Toolbar>
      </AppBar>

      <Container
        maxWidth="xl"
        sx={{
          pt: { xs: 2.5, md: 5 },
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        <Box sx={{ flex: 1 }}>
          <Outlet />
        </Box>

        <Stack direction="row" justifyContent="flex-end" sx={{ pt: { xs: 3, md: 4 }, mt: 'auto' }}>
          <Button
            color="inherit"
            variant="outlined"
            startIcon={<LogoutRoundedIcon />}
            onClick={handleLogout}
            sx={{
              px: { xs: 1.6, md: 2.25 },
              borderRadius: 999,
              fontSize: { xs: '0.95rem', md: '1rem' },
              backgroundColor: 'rgba(255, 253, 248, 0.94)',
            }}
          >
            Sair
          </Button>
        </Stack>
      </Container>
    </Box>
  )
}
