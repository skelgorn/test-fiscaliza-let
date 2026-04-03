import AssignmentTurnedInRoundedIcon from '@mui/icons-material/AssignmentTurnedInRounded'
import FactCheckRoundedIcon from '@mui/icons-material/FactCheckRounded'
import InsightsRoundedIcon from '@mui/icons-material/InsightsRounded'
import PendingActionsRoundedIcon from '@mui/icons-material/PendingActionsRounded'
import {
  Alert,
  Box,
  Card,
  CardContent,
  Grid,
  Stack,
  Typography,
} from '@mui/material'
import { useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import { fetchDashboardCounts } from '../lib/api'
import { TxStatusBadge } from '../components/TxStatusBadge'
import type { DashboardCounts, StatusValue } from '../types/api'

const cards: Array<{ status: StatusValue; icon: ReactNode; helper: string }> = [
  {
    status: 'Aberta',
    icon: <PendingActionsRoundedIcon color="primary" />,
    helper: 'Entradas aguardando triagem inicial.',
  },
  {
    status: 'Em Analise',
    icon: <InsightsRoundedIcon color="primary" />,
    helper: 'Ocorrencias em avaliacao tecnica.',
  },
  {
    status: 'Em Andamento',
    icon: <FactCheckRoundedIcon color="primary" />,
    helper: 'Demandas em execucao operacional.',
  },
  {
    status: 'Resolvida',
    icon: <AssignmentTurnedInRoundedIcon color="primary" />,
    helper: 'Casos resolvidos aguardando fechamento final.',
  },
]

export function DashboardPage() {
  const [counts, setCounts] = useState<DashboardCounts | null>(null)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  useEffect(() => {
    fetchDashboardCounts()
      .then(setCounts)
      .catch(() => setErrorMessage('Nao foi possivel carregar o dashboard.'))
  }, [])

  return (
    <Stack spacing={3}>
      <Box>
        <Typography variant="h2">Dashboard</Typography>
        <Typography color="text.secondary" sx={{ mt: 1 }}>
          Visao consolidada do funil de atendimento e das pendencias por status.
        </Typography>
      </Box>

      {errorMessage ? <Alert severity="error">{errorMessage}</Alert> : null}

      <Grid container spacing={2}>
        {cards.map((card) => (
          <Grid key={card.status} size={{ xs: 12, sm: 6, xl: 3 }}>
            <Card>
              <CardContent>
                <Stack spacing={2}>
                  <Stack direction="row" justifyContent="space-between" alignItems="center">
                    {card.icon}
                    <TxStatusBadge status={card.status} />
                  </Stack>
                  <Box>
                    <Typography variant="h3">{counts?.[card.status] ?? 0}</Typography>
                    <Typography color="text.secondary">{card.helper}</Typography>
                  </Box>
                </Stack>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>
    </Stack>
  )
}
