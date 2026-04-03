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
import type { Categoria, Ocorrencia, OcorrenciaFormValues, Prioridade } from '../types/api'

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
  data_abertura: z.string().optional().nullable(),
  data_encerramento: z.string().optional().nullable(),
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
      data_abertura: initialValue?.data_abertura ? initialValue.data_abertura.slice(0, 16) : '',
      data_encerramento: initialValue?.data_encerramento
        ? initialValue.data_encerramento.slice(0, 16)
        : '',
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
          <Controller
            name="data_abertura"
            control={control}
            render={({ field }) => (
              <TextField
                {...field}
                label="Data de abertura"
                type="datetime-local"
                InputLabelProps={{ shrink: true }}
                fullWidth
              />
            )}
          />
          <Controller
            name="data_encerramento"
            control={control}
            render={({ field }) => (
              <TextField
                {...field}
                label="Data de encerramento"
                type="datetime-local"
                InputLabelProps={{ shrink: true }}
                fullWidth
              />
            )}
          />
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
              data_abertura: values.data_abertura || null,
              data_encerramento: values.data_encerramento || null,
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
