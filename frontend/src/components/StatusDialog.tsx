import { zodResolver } from '@hookform/resolvers/zod'
import {
  Alert,
  Button,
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
import type { Ocorrencia, StatusFormValues, StatusValue } from '../types/api'

const schema = z.object({
  status: z.enum([
    'Aberta',
    'Em Analise',
    'Em Andamento',
    'Resolvida',
    'Fechada',
    'Cancelada',
  ]),
  observacao: z.string().max(255).optional(),
})

const statusOptions: StatusValue[] = [
  'Aberta',
  'Em Analise',
  'Em Andamento',
  'Resolvida',
  'Fechada',
  'Cancelada',
]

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
  const { control, handleSubmit, reset } = useForm<StatusFormValues>({
    resolver: zodResolver(schema),
    values: {
      status: ocorrencia?.status ?? 'Aberta',
      observacao: '',
    },
  })

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="xs">
      <DialogTitle>Atualizar status</DialogTitle>
      <DialogContent>
        <Stack spacing={2} sx={{ pt: 1 }}>
          {errorMessage ? <Alert severity="error">{errorMessage}</Alert> : null}
          <Controller
            name="status"
            control={control}
            render={({ field }) => (
              <TextField {...field} select label="Novo status" fullWidth>
                {statusOptions.map((status) => (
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
          disabled={loading}
          onClick={handleSubmit(async (values) => {
            await onSubmit(values)
            reset()
            onClose()
          })}
        >
          Atualizar
        </Button>
      </DialogActions>
    </Dialog>
  )
}
