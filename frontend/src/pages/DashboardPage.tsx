import AssignmentTurnedInRoundedIcon from '@mui/icons-material/AssignmentTurnedInRounded'
import FactCheckRoundedIcon from '@mui/icons-material/FactCheckRounded'
import InsightsRoundedIcon from '@mui/icons-material/InsightsRounded'
import PendingActionsRoundedIcon from '@mui/icons-material/PendingActionsRounded'
import {
  Alert,
  Box,
  Card,
  CardActionArea,
  CardContent,
  Grid,
  Paper,
  Stack,
  Typography,
} from '@mui/material'
import { useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import { fetchDashboardCounts } from '../lib/api'
import { TxStatusBadge } from '../components/TxStatusBadge'
import type { DashboardCounts, StatusValue } from '../types/api'

const cards: Array<{ status: StatusValue; icon: ReactNode; helper: string }> = [
  {
    status: 'Aberta',
    icon: <PendingActionsRoundedIcon color="primary" />,
    helper: 'Ocorrencias que acabaram de entrar e aguardam triagem.',
  },
  {
    status: 'Em Analise',
    icon: <InsightsRoundedIcon color="primary" />,
    helper: 'Casos em avaliacao antes de seguir para atendimento.',
  },
  {
    status: 'Em Andamento',
    icon: <FactCheckRoundedIcon color="primary" />,
    helper: 'Ocorrencias que ja estao em atendimento pela equipe.',
  },
  {
    status: 'Resolvida',
    icon: <AssignmentTurnedInRoundedIcon color="primary" />,
    helper: 'Casos resolvidos que ainda precisam ser fechados no fluxo.',
  },
]

export function DashboardPage() {
  const navigate = useNavigate()
  const [counts, setCounts] = useState<DashboardCounts | null>(null)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  useEffect(() => {
    fetchDashboardCounts()
      .then(setCounts)
      .catch(() => setErrorMessage('Nao foi possivel carregar o dashboard.'))
  }, [])

  return (
    <Stack spacing={{ xs: 2.5, md: 4 }}>
      <Paper
        elevation={0}
        sx={{
          p: { xs: 2.5, md: 3.5 },
          borderRadius: { xs: 4, md: 5 },
          border: '1px solid rgba(15, 118, 110, 0.12)',
          backgroundColor: 'rgba(255,253,248,0.92)',
        }}
      >
        <Typography variant="h2">Dashboard</Typography>
        <Typography color="text.secondary" sx={{ mt: 1 }}>
          Veja quantas ocorrencias estao em cada etapa. Toque em um card para abrir a lista ja filtrada.
        </Typography>
      </Paper>

      {errorMessage ? <Alert severity="error">{errorMessage}</Alert> : null}

      <Grid container spacing={{ xs: 1.5, md: 2.5 }}>
        {cards.map((card) => (
          <Grid key={card.status} size={{ xs: 12, sm: 6, xl: 3 }}>
            <Card sx={{ height: '100%' }}>
              <CardActionArea
                onClick={() => navigate(`/ocorrencias?status=${encodeURIComponent(card.status)}`)}
                sx={{ height: '100%' }}
              >
                <CardContent sx={{ p: { xs: 2.25, md: 3 } }}>
                  <Stack spacing={2.25} sx={{ minHeight: { md: 180 } }}>
                    <Stack direction="row" justifyContent="space-between" alignItems="center">
                      <Box
                        sx={{
                          width: 44,
                          height: 44,
                          borderRadius: 3,
                          display: 'grid',
                          placeItems: 'center',
                          backgroundColor: 'rgba(15, 118, 110, 0.08)',
                        }}
                      >
                        {card.icon}
                      </Box>
                      <TxStatusBadge status={card.status} />
                    </Stack>
                    <Box sx={{ display: 'grid', gap: 0.75 }}>
                      <Typography variant="h3" sx={{ fontSize: { xs: '2.15rem', md: '2.4rem' } }}>
                        {counts?.[card.status] ?? 0}
                      </Typography>
                      <Typography color="text.secondary" sx={{ maxWidth: 280, pr: { md: 2 } }}>
                        {card.helper}
                      </Typography>
                    </Box>
                  </Stack>
                </CardContent>
              </CardActionArea>
            </Card>
          </Grid>
        ))}
      </Grid>
    </Stack>
  )
}
