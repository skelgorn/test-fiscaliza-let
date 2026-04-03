import CloseRoundedIcon from '@mui/icons-material/CloseRounded'
import {
  Box,
  Drawer,
  IconButton,
  Paper,
  Stack,
  Typography,
} from '@mui/material'
import type { OcorrenciaDetalhe } from '../types/api'

export function HistoricoDrawer({
  open,
  onClose,
  ocorrencia,
}: {
  open: boolean
  onClose: () => void
  ocorrencia: OcorrenciaDetalhe | null
}) {
  return (
    <Drawer anchor="right" open={open} onClose={onClose}>
      <Box sx={{ width: { xs: '100vw', sm: 440 }, p: 3 }}>
        <Stack direction="row" justifyContent="space-between" alignItems="center">
          <Box>
            <Typography variant="h5">Historico</Typography>
            <Typography color="text.secondary">
              Ocorrencia #{ocorrencia?.id ?? '-'}
            </Typography>
          </Box>
          <IconButton onClick={onClose}>
            <CloseRoundedIcon />
          </IconButton>
        </Stack>

        <Stack spacing={2.5} sx={{ mt: 3 }}>
          {ocorrencia?.historico.map((item) => (
            <Paper
              key={item.id}
              sx={{
                p: 2,
                borderRadius: 4,
                border: '1px solid rgba(15, 118, 110, 0.12)',
              }}
            >
              <Stack spacing={0.5}>
                <Typography fontWeight={800}>{item.status_novo}</Typography>
                <Typography variant="body2" color="text.secondary">
                  {item.status_anterior ? `De ${item.status_anterior}` : 'Criacao inicial'}
                </Typography>
                {item.data_mudanca ? (
                  <Typography variant="caption" display="block" sx={{ mt: 0.5 }}>
                    {new Date(item.data_mudanca).toLocaleString('pt-BR')}
                  </Typography>
                ) : null}
                {item.observacao ? (
                  <Typography variant="body2" sx={{ mt: 1 }}>
                    {item.observacao}
                  </Typography>
                ) : null}
              </Stack>
            </Paper>
          ))}
        </Stack>
      </Box>
    </Drawer>
  )
}
