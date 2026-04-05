import { zodResolver } from '@hookform/resolvers/zod'
import {
  Alert,
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  MenuItem,
  Stack,
  TextField,
  Typography,
} from '@mui/material'
import { Controller, useForm } from 'react-hook-form'
import { z } from 'zod'
import type { Categoria, Ocorrencia, OcorrenciaFormValues, Prioridade } from '../types/api'

function formatLocalDateTime(value: string | null | undefined) {
  if (!value) {
    return '-'
  }

  const date = new Date(value)
  if (Number.isNaN(date.getTime())) {
    return 'Registrada automaticamente ao salvar.'
  }

  return new Intl.DateTimeFormat('pt-BR', {
    dateStyle: 'short',
    timeStyle: 'short',
  }).format(date)
}

const schema = z.object({
  cpf_cidadao: z
    .string()
    .min(11, 'O CPF deve ter ao menos 11 caracteres.')
    .max(14, 'O CPF deve ter no maximo 14 caracteres.'),
  descricao: z
    .string()
    .trim()
    .min(5, 'A descricao deve ter pelo menos 5 caracteres.'),
  categoria_id: z.coerce.number().positive('Selecione uma categoria.'),
  prioridade_id: z.coerce.number().positive('Selecione uma prioridade.'),
})

type OcorrenciaDialogValues = z.input<typeof schema>

export function OcorrenciaDialog({
  open,
  onClose,
  onSubmit,
  categorias,
  prioridades,
  initialValue,
  errorMessage,
  loading,
}: {
  open: boolean
  onClose: () => void
  onSubmit: (values: OcorrenciaFormValues) => Promise<void>
  categorias: Categoria[]
  prioridades: Prioridade[]
  initialValue?: Ocorrencia | null
  errorMessage: string | null
  loading: boolean
}) {
  const {
    control,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<OcorrenciaDialogValues>({
    resolver: zodResolver(schema),
    values: {
      cpf_cidadao: initialValue?.cpf_cidadao ?? '',
      descricao: initialValue?.descricao ?? '',
      categoria_id: initialValue?.categoria.id ?? categorias[0]?.id ?? 0,
      prioridade_id: initialValue?.prioridade.id ?? prioridades[0]?.id ?? 0,
    },
  })

  function handleClose() {
    reset()
    onClose()
  }

  return (
    <Dialog open={open} onClose={handleClose} fullWidth maxWidth="sm">
      <DialogTitle>{initialValue ? 'Editar ocorrencia' : 'Nova ocorrencia'}</DialogTitle>
      <DialogContent>
        <Stack spacing={2} sx={{ pt: 1 }}>
          {errorMessage ? <Alert severity="error">{errorMessage}</Alert> : null}
          {initialValue ? (
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
              <Box
                sx={{
                  flex: 1,
                  px: 2,
                  py: 1.5,
                  borderRadius: 3,
                  border: '1px solid',
                  borderColor: 'divider',
                  backgroundColor: 'rgba(15, 23, 42, 0.02)',
                }}
              >
                <Typography variant="caption" color="text.secondary">
                  Data de abertura
                </Typography>
                <Typography sx={{ mt: 0.5, fontWeight: 600 }}>
                  {formatLocalDateTime(initialValue.data_abertura)}
                </Typography>
              </Box>
              <Box
                sx={{
                  flex: 1,
                  px: 2,
                  py: 1.5,
                  borderRadius: 3,
                  border: '1px solid',
                  borderColor: 'divider',
                  backgroundColor: 'rgba(15, 23, 42, 0.02)',
                }}
              >
                <Typography variant="caption" color="text.secondary">
                  Data de encerramento
                </Typography>
                <Typography sx={{ mt: 0.5, fontWeight: 600 }}>
                  {formatLocalDateTime(initialValue.data_encerramento)}
                </Typography>
              </Box>
            </Stack>
          ) : null}
          <Controller
            name="cpf_cidadao"
            control={control}
            render={({ field }) => (
              <TextField
                {...field}
                label="CPF"
                error={Boolean(errors.cpf_cidadao)}
                helperText={errors.cpf_cidadao?.message}
                fullWidth
              />
            )}
          />
          <Controller
            name="descricao"
            control={control}
            render={({ field }) => (
              <TextField
                {...field}
                label="Descricao"
                multiline
                minRows={4}
                error={Boolean(errors.descricao)}
                helperText={errors.descricao?.message}
                fullWidth
              />
            )}
          />
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
            <Controller
              name="categoria_id"
              control={control}
              render={({ field }) => (
                <TextField {...field} select label="Categoria" fullWidth>
                  {categorias.map((categoria) => (
                    <MenuItem key={categoria.id} value={categoria.id}>
                      {categoria.nome}
                    </MenuItem>
                  ))}
                </TextField>
              )}
            />
            <Controller
              name="prioridade_id"
              control={control}
              render={({ field }) => (
                <TextField {...field} select label="Prioridade" fullWidth>
                  {prioridades.map((prioridade) => (
                    <MenuItem key={prioridade.id} value={prioridade.id}>
                      {prioridade.nome}
                    </MenuItem>
                  ))}
                </TextField>
              )}
            />
          </Stack>
        </Stack>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 3 }}>
        <Button onClick={handleClose}>Cancelar</Button>
        <Button
          variant="contained"
          onClick={handleSubmit(async (values) => {
            await onSubmit({
              ...values,
              categoria_id: Number(values.categoria_id),
              prioridade_id: Number(values.prioridade_id),
            })
            handleClose()
          })}
          disabled={loading}
        >
          Salvar
        </Button>
      </DialogActions>
    </Dialog>
  )
}
