import ClearRoundedIcon from '@mui/icons-material/ClearRounded'
import SearchRoundedIcon from '@mui/icons-material/SearchRounded'
import TuneRoundedIcon from '@mui/icons-material/TuneRounded'
import { Box, Button, MenuItem, Paper, Stack, TextField, Typography } from '@mui/material'
import { useState } from 'react'

const fieldOptions = [
  { value: 'status', label: 'Status' },
  { value: 'descricao', label: 'Descricao' },
  { value: 'cpf_cidadao', label: 'CPF' },
]

const operatorOptions = [
  { value: 'eq', label: 'Igual a' },
  { value: 'contains', label: 'Contem' },
]

const statusOptions = ['Aberta', 'Em Analise', 'Em Andamento', 'Resolvida', 'Fechada', 'Cancelada']

const filterFieldSx = {
  '& .MuiOutlinedInput-root': {
    borderRadius: 999,
    backgroundColor: 'rgba(255, 253, 248, 0.94)',
  },
  '& .MuiInputBase-input': {
    py: 1.1,
  },
  '& .MuiInputBase-input.MuiSelect-nativeInput': {
    cursor: 'pointer',
  },
}

export function TxFilterBar({
  onApply,
  mobileTitle = 'Filtrar ocorrencias',
}: {
  onApply: (filter: string | undefined) => void
  mobileTitle?: string | false
}) {
  const [field, setField] = useState('status')
  const [operator, setOperator] = useState('eq')
  const [value, setValue] = useState('')

  function handleApply() {
    const trimmed = value.trim()
    onApply(trimmed ? `${field}:${operator}:${trimmed}` : undefined)
  }

  function handleFieldChange(nextField: string) {
    setField(nextField)
    setValue('')
    if (nextField === 'status') {
      setOperator('eq')
    }
  }

  return (
    <Paper
      sx={{
        p: { xs: 1, md: 2 },
        borderRadius: { xs: 3, md: 4 },
        border: '1px solid rgba(15, 118, 110, 0.12)',
        boxShadow: 'none',
      }}
    >
      <Box sx={{ display: { xs: 'none', md: 'block' } }}>
        <Stack direction={{ xs: 'column', md: 'row' }} spacing={{ xs: 1.25, md: 1.5 }} alignItems={{ md: 'center' }}>
          <Stack
            direction="row"
            spacing={1.25}
            alignItems="center"
            sx={{ minWidth: { md: 210 }, alignSelf: 'stretch' }}
          >
            <Box
              sx={{
                display: { xs: 'none', md: 'grid' },
                placeItems: 'center',
                width: 38,
                height: 38,
                borderRadius: 2.5,
                backgroundColor: 'rgba(15, 118, 110, 0.08)',
                flexShrink: 0,
              }}
            >
              <TuneRoundedIcon color="primary" />
            </Box>
            <Box sx={{ flex: 1, minWidth: 0 }}>
              <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 0.75 }}>
                Filtrar por
              </Typography>
              <TextField
                select
                size="small"
                value={field}
                onChange={(event) => handleFieldChange(event.target.value)}
                fullWidth
                sx={filterFieldSx}
              >
                {fieldOptions.map((option) => (
                  <MenuItem key={option.value} value={option.value}>
                    {option.label}
                  </MenuItem>
                ))}
              </TextField>
            </Box>
          </Stack>
          {field !== 'status' ? (
            <Box sx={{ minWidth: { md: 150 } }}>
              <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 0.75 }}>
                Como buscar
              </Typography>
              <TextField
                select
                size="small"
                value={operator}
                onChange={(event) => setOperator(event.target.value)}
                fullWidth
                sx={filterFieldSx}
              >
                {operatorOptions.map((option) => (
                  <MenuItem key={option.value} value={option.value}>
                    {option.label}
                  </MenuItem>
                ))}
              </TextField>
            </Box>
          ) : null}
          {field === 'status' ? (
            <Box sx={{ flex: 1 }}>
              <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 0.75 }}>
                Escolha o status
              </Typography>
              <TextField
                select
                size="small"
                value={value}
                onChange={(event) => setValue(event.target.value)}
                fullWidth
                sx={filterFieldSx}
              >
                <MenuItem value="">
                  Selecione um status
                </MenuItem>
                {statusOptions.map((option) => (
                  <MenuItem key={option} value={option}>
                    {option}
                  </MenuItem>
                ))}
              </TextField>
            </Box>
          ) : (
            <Box sx={{ flex: 1 }}>
              <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 0.5 }}>
                O que procurar
              </Typography>
              <TextField
                size="small"
                value={value}
                onChange={(event) => setValue(event.target.value)}
                placeholder={field === 'cpf_cidadao' ? 'Ex: 5299' : 'Ex: manutencao'}
                fullWidth
                sx={filterFieldSx}
              />
            </Box>
          )}
          <Stack direction="row" spacing={1}>
            <Button
              startIcon={<ClearRoundedIcon />}
              variant="text"
              disabled={!value}
              onClick={() => {
                setValue('')
                onApply(undefined)
              }}
            >
              Limpar
            </Button>
            <Button startIcon={<SearchRoundedIcon />} variant="contained" onClick={handleApply}>
              Aplicar
            </Button>
          </Stack>
        </Stack>
      </Box>

      <Stack spacing={1} sx={{ display: { xs: 'flex', md: 'none' } }}>
        {mobileTitle ? (
          <Stack direction="row" spacing={1} alignItems="center">
            <Box
              sx={{
                width: 34,
                height: 34,
                borderRadius: 2,
                display: 'grid',
                placeItems: 'center',
                backgroundColor: 'rgba(15, 118, 110, 0.08)',
                color: 'primary.main',
                flexShrink: 0,
              }}
            >
              <TuneRoundedIcon fontSize="small" />
            </Box>
            <TypographyLike label={mobileTitle} />
          </Stack>
        ) : null}

        <Typography variant="body2" color="text.secondary">
          Escolha como quer buscar a ocorrencia.
        </Typography>

        <Stack direction="column" spacing={1.25}>
          <Box>
            <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 0.75 }}>
              Filtrar por
            </Typography>
            <TextField
              select
              size="medium"
              value={field}
              onChange={(event) => handleFieldChange(event.target.value)}
              fullWidth
              SelectProps={{ native: true }}
              sx={filterFieldSx}
            >
              {fieldOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </TextField>
          </Box>
          {field !== 'status' ? (
            <Box>
              <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 0.75 }}>
                Como buscar
              </Typography>
              <TextField
                select
                size="medium"
                value={operator}
                onChange={(event) => setOperator(event.target.value)}
                fullWidth
                SelectProps={{ native: true }}
                sx={filterFieldSx}
              >
                {operatorOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </TextField>
            </Box>
          ) : null}
        </Stack>

        {field === 'status' ? (
          <Box>
            <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 0.75 }}>
              Escolha o status
            </Typography>
            <TextField
              select
              size="medium"
              value={value}
              onChange={(event) => setValue(event.target.value)}
              fullWidth
              SelectProps={{ native: true }}
              sx={filterFieldSx}
            >
              <option value="">Selecione um status</option>
              {statusOptions.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </TextField>
          </Box>
        ) : (
          <Box>
            <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 0.5 }}>
              O que procurar
            </Typography>
            <TextField
              size="medium"
              value={value}
              onChange={(event) => setValue(event.target.value)}
              placeholder={field === 'cpf_cidadao' ? 'Ex: 5299' : 'Ex: manutencao'}
              fullWidth
              sx={filterFieldSx}
            />
          </Box>
        )}

        <Stack direction="row" justifyContent="space-between" alignItems="center">
          <Button
            startIcon={<ClearRoundedIcon />}
            variant="text"
            size="small"
            onClick={() => {
              setValue('')
              onApply(undefined)
            }}
          >
            Limpar
          </Button>
          <Button startIcon={<SearchRoundedIcon />} variant="contained" onClick={handleApply}>
            Aplicar
          </Button>
        </Stack>
      </Stack>
    </Paper>
  )
}

function TypographyLike({ label }: { label: string }) {
  return (
    <Box
      sx={{
        color: 'text.secondary',
        fontSize: '0.95rem',
        fontWeight: 600,
      }}
    >
      {label}
    </Box>
  )
}
