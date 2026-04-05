import { Chip } from '@mui/material'

const priorityStyles: Record<string, { label: string; bgcolor: string; color: string; borderColor: string }> = {
  Baixa: { label: 'Baixa', bgcolor: '#f0fdf4', color: '#166534', borderColor: '#86efac' },
  Media: { label: 'Media', bgcolor: '#eff6ff', color: '#1d4ed8', borderColor: '#93c5fd' },
  Alta: { label: 'Alta', bgcolor: '#fff7ed', color: '#c2410c', borderColor: '#fdba74' },
  Critica: { label: 'Critica', bgcolor: '#fef2f2', color: '#b91c1c', borderColor: '#fca5a5' },
}

function normalizePriority(value: string) {
  return value.normalize('NFD').replace(/[\u0300-\u036f]/g, '')
}

export function TxPriorityBadge({ prioridade }: { prioridade: string }) {
  const normalized = normalizePriority(prioridade)
  const style = priorityStyles[normalized] ?? {
    label: prioridade,
    bgcolor: '#f8fafc',
    color: '#334155',
    borderColor: '#cbd5e1',
  }

  return (
    <Chip
      label={style.label}
      size="small"
      sx={{
        bgcolor: style.bgcolor,
        color: style.color,
        border: `1px solid ${style.borderColor}`,
        fontWeight: 700,
        borderRadius: 999,
      }}
    />
  )
}
