import { Chip } from '@mui/material'
import type { StatusValue } from '../types/api'

const statusStyles: Record<StatusValue, { label: string; bgcolor: string; color: string }> = {
  Aberta: { label: 'Aberta', bgcolor: '#cffafe', color: '#155e75' },
  'Em Analise': { label: 'Em Analise', bgcolor: '#fef3c7', color: '#92400e' },
  'Em Andamento': { label: 'Em Andamento', bgcolor: '#dbeafe', color: '#1d4ed8' },
  Resolvida: { label: 'Resolvida', bgcolor: '#dcfce7', color: '#166534' },
  Fechada: { label: 'Fechada', bgcolor: '#e5e7eb', color: '#374151' },
  Cancelada: { label: 'Cancelada', bgcolor: '#fee2e2', color: '#b91c1c' },
}

export function TxStatusBadge({ status }: { status: StatusValue }) {
  const style = statusStyles[status]

  return (
    <Chip
      label={style.label}
      size="small"
      sx={{
        bgcolor: style.bgcolor,
        color: style.color,
        fontWeight: 700,
        borderRadius: 999,
      }}
    />
  )
}
