import { zodResolver } from '@hookform/resolvers/zod'
import {
  Alert,
  Box,
  Button,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  MenuItem,
  Stack,
  TextField,
} from '@mui/material'
import { Controller, useForm } from 'react-hook-form'
import { z } from 'zod'
import { TxStatusBadge } from './TxStatusBadge'
import type { Ocorrencia, StatusFormValues, StatusValue } from '../types/api'

const schema = z.object({
  status: z.union([
    z.literal(''),
    z.enum([
      'Aberta',
      'Em Analise',
      'Em Andamento',
      'Resolvida',
      'Fechada',
      'Cancelada',
    ]),
  ]),
  observacao: z.string().max(255, 'A observacao pode ter no maximo 255 caracteres.').optional(),
})

const nextStatusMap: Record<StatusValue, StatusValue[]> = {
  Aberta: ['Em Analise', 'Cancelada'],
  'Em Analise': ['Em Andamento'],
  'Em Andamento': ['Resolvida'],
  Resolvida: ['Fechada'],
  Fechada: [],
  Cancelada: [],
}

type StatusDialogValues = {
  status: StatusValue | ''
  observacao?: string
}

export function StatusDialog({
  open,
  onClose,
  ocorrencia,
  onSubmit,
  loading,
  errorMessage,
}: {
  open: boolean
  onClose: () => void
  ocorrencia: Ocorrencia | null
  onSubmit: (values: StatusFormValues) => Promise<void>
  loading: boolean
  errorMessage: string | null
}) {
  const nextStatusOptions = ocorrencia ? nextStatusMap[ocorrencia.status] : []

  const { control, handleSubmit, reset } = useForm<StatusDialogValues>({
    resolver: zodResolver(schema),
    values: {
      status: nextStatusOptions[0] ?? '',
      observacao: '',
    },
  })

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="xs">
      <DialogTitle>Status da ocorrencia</DialogTitle>
      <DialogContent>
        <Stack spacing={2} sx={{ pt: 1 }}>
          {errorMessage ? <Alert severity="error">{errorMessage}</Alert> : null}
          {ocorrencia ? (
            <Box
              sx={{
                p: 1.75,
                borderRadius: 3,
                border: '1px solid',
                borderColor: 'divider',
                backgroundColor: 'rgba(15, 23, 42, 0.02)',
              }}
            >
                <Stack direction="row" justifyContent="space-between" alignItems="center" spacing={2}>
                  <Stack spacing={0.5}>
                    <Chip
                      label={`Ocorrencia #${ocorrencia.id}`}
                    size="small"
                    variant="outlined"
                    sx={{ width: 'fit-content' }}
                    />
                    <Box>
                      <Box
                        component="span"
                        sx={{
                          display: 'block',
                          color: 'text.secondary',
                          fontSize: '0.9rem',
                          lineHeight: 1.35,
                        }}
                      >
                        {ocorrencia.descricao}
                      </Box>
                    </Box>
                  </Stack>
                  <TxStatusBadge status={ocorrencia.status} />
                </Stack>
              </Box>
          ) : null}
          {!nextStatusOptions.length && ocorrencia ? (
            <Alert severity="info">Essa ocorrencia ja chegou a um status final.</Alert>
          ) : null}
          {nextStatusOptions.length && ocorrencia ? (
            <Alert severity="info">
              Status atual: <strong>{ocorrencia.status}</strong>. Escolha a proxima etapa valida para continuar o atendimento.
            </Alert>
          ) : null}
          <Controller
            name="status"
            control={control}
            render={({ field }) => (
              <TextField {...field} select label="Novo status" fullWidth disabled={!nextStatusOptions.length}>
                {nextStatusOptions.map((status) => (
                  <MenuItem key={status} value={status}>
                    {status}
                  </MenuItem>
                ))}
              </TextField>
            )}
          />
          <Controller
            name="observacao"
            control={control}
            render={({ field }) => (
              <TextField {...field} label="Observacao" multiline minRows={3} fullWidth />
            )}
          />
        </Stack>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 3 }}>
        <Button
          onClick={() => {
            reset()
            onClose()
          }}
        >
          Cancelar
        </Button>
        <Button
          variant="contained"
          disabled={loading || !nextStatusOptions.length}
          onClick={handleSubmit(async (values) => {
            if (!values.status) {
              return
            }
            await onSubmit(values as StatusFormValues)
            reset()
            onClose()
          })}
        >
          Salvar
        </Button>
      </DialogActions>
    </Dialog>
  )
}
