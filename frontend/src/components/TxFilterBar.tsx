import SearchRoundedIcon from '@mui/icons-material/SearchRounded'
import TuneRoundedIcon from '@mui/icons-material/TuneRounded'
import { Button, MenuItem, Paper, Stack, TextField } from '@mui/material'
import { useState } from 'react'

const fieldOptions = [
  { value: 'status', label: 'Status' },
  { value: 'descricao', label: 'Descricao' },
  { value: 'cpf_cidadao', label: 'CPF' },
]

const operatorOptions = [
  { value: 'eq', label: 'Igual' },
  { value: 'contains', label: 'Contem' },
]

export function TxFilterBar({
  onApply,
}: {
  onApply: (filter: string | undefined) => void
}) {
  const [field, setField] = useState('status')
  const [operator, setOperator] = useState('eq')
  const [value, setValue] = useState('')

  function handleApply() {
    const trimmed = value.trim()
    onApply(trimmed ? `${field}:${operator}:${trimmed}` : undefined)
  }

  return (
    <Paper
      sx={{
        p: 2,
        borderRadius: 4,
        border: '1px solid rgba(15, 118, 110, 0.12)',
      }}
    >
      <Stack direction={{ xs: 'column', md: 'row' }} spacing={1.5} alignItems={{ md: 'center' }}>
        <Stack direction="row" spacing={1} alignItems="center" sx={{ minWidth: 170 }}>
          <TuneRoundedIcon color="primary" />
          <TextField
            select
            label="Campo"
            size="small"
            value={field}
            onChange={(event) => setField(event.target.value)}
            fullWidth
          >
            {fieldOptions.map((option) => (
              <MenuItem key={option.value} value={option.value}>
                {option.label}
              </MenuItem>
            ))}
          </TextField>
        </Stack>
        <TextField
          select
          label="Operador"
          size="small"
          value={operator}
          onChange={(event) => setOperator(event.target.value)}
          sx={{ minWidth: 150 }}
        >
          {operatorOptions.map((option) => (
            <MenuItem key={option.value} value={option.value}>
              {option.label}
            </MenuItem>
          ))}
        </TextField>
        <TextField
          label="Valor"
          size="small"
          value={value}
          onChange={(event) => setValue(event.target.value)}
          placeholder="Ex: Em Analise"
          fullWidth
        />
        <Button startIcon={<SearchRoundedIcon />} variant="contained" onClick={handleApply}>
          Aplicar
        </Button>
      </Stack>
    </Paper>
  )
}
