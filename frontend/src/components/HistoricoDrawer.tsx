import CloseRoundedIcon from '@mui/icons-material/CloseRounded'
import {
  Box,
  Drawer,
  IconButton,
  Stack,
  Typography,
} from '@mui/material'
import { TxStatusBadge } from './TxStatusBadge'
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
      <Box sx={{ width: { xs: '100vw', sm: 440 }, p: { xs: 2, sm: 3 } }}>
        <Stack direction="row" justifyContent="space-between" alignItems="center">
          <Box>
            <Typography variant="h5">Historico</Typography>
            <Typography color="text.secondary">
              Linha do tempo da ocorrencia #{ocorrencia?.id ?? '-'}
            </Typography>
          </Box>
          <IconButton onClick={onClose}>
            <CloseRoundedIcon />
          </IconButton>
        </Stack>

        <Stack spacing={1.25} sx={{ mt: 2.5 }}>
          {ocorrencia?.historico.length ? (
            ocorrencia.historico.map((item, index) => (
              <Box
                key={item.id}
                sx={{
                  position: 'relative',
                  pl: { xs: 2.25, sm: 2.75 },
                  pr: { xs: 0.25, sm: 0.5 },
                }}
              >
                <Box
                  sx={{
                    position: 'absolute',
                    top: 8,
                    left: { xs: 6, sm: 8 },
                    bottom: index === (ocorrencia?.historico.length ?? 0) - 1 ? 'auto' : -18,
                    width: 2,
                    height: index === (ocorrencia?.historico.length ?? 0) - 1 ? 12 : 'calc(100% + 18px)',
                    backgroundColor: 'rgba(15, 118, 110, 0.14)',
                    borderRadius: 999,
                  }}
                />
                <Box
                  sx={{
                    position: 'absolute',
                    top: 8,
                    left: { xs: 1, sm: 3 },
                    width: 10,
                    height: 10,
                    borderRadius: '50%',
                    backgroundColor: 'primary.main',
                    border: '3px solid rgba(255, 253, 248, 1)',
                    boxShadow: '0 0 0 1px rgba(15, 118, 110, 0.14)',
                  }}
                />
                <Box
                  sx={{
                    p: { xs: 1.5, sm: 1.8 },
                    borderRadius: 2.5,
                    border: '1px solid rgba(15, 118, 110, 0.10)',
                    backgroundColor: 'rgba(255, 253, 248, 0.92)',
                  }}
                >
                  <Stack spacing={1}>
                    <Stack direction="row" justifyContent="space-between" alignItems="center" spacing={1.25}>
                      <Box sx={{ minWidth: 0 }}>
                        <TxStatusBadge status={item.status_novo as never} />
                      </Box>
                      <Typography
                        variant="caption"
                        color="text.secondary"
                        sx={{ flexShrink: 0, whiteSpace: 'nowrap', pr: 0.25 }}
                      >
                        #{item.id}
                      </Typography>
                    </Stack>

                    <Box sx={{ display: 'grid', gap: 0.45, pr: 0.25 }}>
                      <Typography
                        variant="body2"
                        color="text.primary"
                        fontWeight={700}
                        sx={{ lineHeight: 1.32, overflowWrap: 'anywhere' }}
                      >
                        {item.status_anterior ? `Mudou de ${item.status_anterior}` : 'Registro inicial'}
                      </Typography>
                      {item.data_mudanca ? (
                        <Typography
                          variant="caption"
                          color="text.secondary"
                          sx={{ lineHeight: 1.3, letterSpacing: 0.1 }}
                        >
                          {new Date(item.data_mudanca).toLocaleString('pt-BR')}
                        </Typography>
                      ) : null}
                    </Box>

                    {item.observacao ? (
                      <Typography
                        variant="body2"
                        color="text.secondary"
                        sx={{ lineHeight: 1.45, overflowWrap: 'anywhere', pr: 0.25 }}
                      >
                        {item.observacao}
                      </Typography>
                    ) : null}
                  </Stack>
                </Box>
              </Box>
            ))
          ) : (
            <Box
              sx={{
                p: 2.5,
                borderRadius: 4,
                border: '1px dashed rgba(15, 118, 110, 0.2)',
                backgroundColor: 'rgba(15, 118, 110, 0.03)',
              }}
            >
              <Typography color="text.secondary">
                Nenhum registro de historico disponivel para esta ocorrencia.
              </Typography>
            </Box>
          )}
        </Stack>
      </Box>
    </Drawer>
  )
}
