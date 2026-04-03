import AddRoundedIcon from '@mui/icons-material/AddRounded'
import EditRoundedIcon from '@mui/icons-material/EditRounded'
import HistoryRoundedIcon from '@mui/icons-material/HistoryRounded'
import SyncAltRoundedIcon from '@mui/icons-material/SyncAltRounded'
import {
  Alert,
  Button,
  Card,
  CardContent,
  Chip,
  Snackbar,
  Stack,
  Typography,
} from '@mui/material'
import { DataGrid, GridActionsCellItem, type GridColDef, type GridPaginationModel } from '@mui/x-data-grid'
import { useCallback, useEffect, useState } from 'react'
import {
  createOcorrencia,
  fetchCategorias,
  fetchOcorrenciaById,
  fetchOcorrencias,
  fetchPrioridades,
  getApiErrorMessage,
  updateOcorrencia,
  updateOcorrenciaStatus,
} from '../lib/api'
import { HistoricoDrawer } from '../components/HistoricoDrawer'
import { OcorrenciaDialog } from '../components/OcorrenciaDialog'
import { StatusDialog } from '../components/StatusDialog'
import { TxFilterBar } from '../components/TxFilterBar'
import { TxStatusBadge } from '../components/TxStatusBadge'
import type {
  Categoria,
  Ocorrencia,
  OcorrenciaDetalhe,
  OcorrenciaFormValues,
  Prioridade,
  StatusFormValues,
} from '../types/api'

export function OcorrenciasPage() {
  const [items, setItems] = useState<Ocorrencia[]>([])
  const [total, setTotal] = useState(0)
  const [pageModel, setPageModel] = useState<GridPaginationModel>({ page: 0, pageSize: 10 })
  const [filtro, setFiltro] = useState<string | undefined>()
  const [categorias, setCategorias] = useState<Categoria[]>([])
  const [prioridades, setPrioridades] = useState<Prioridade[]>([])
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [dialogError, setDialogError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [statusDialogOpen, setStatusDialogOpen] = useState(false)
  const [historicoOpen, setHistoricoOpen] = useState(false)
  const [successMessage, setSuccessMessage] = useState<string | null>(null)
  const [selected, setSelected] = useState<Ocorrencia | null>(null)
  const [selectedDetail, setSelectedDetail] = useState<OcorrenciaDetalhe | null>(null)

  const loadPage = useCallback(async () => {
    setLoading(true)
    setErrorMessage(null)

    try {
      const [response, categoriasResponse, prioridadesResponse] = await Promise.all([
        fetchOcorrencias({
          page: pageModel.page + 1,
          pageSize: pageModel.pageSize,
          filtro,
        }),
        fetchCategorias(),
        fetchPrioridades(),
      ])

      setItems(response.items)
      setTotal(response.total)
      setCategorias(categoriasResponse)
      setPrioridades(prioridadesResponse)
    } catch {
      setErrorMessage('Nao foi possivel carregar as ocorrencias.')
    } finally {
      setLoading(false)
    }
  }, [filtro, pageModel.page, pageModel.pageSize])

  useEffect(() => {
    void loadPage()
  }, [loadPage])

  async function handleOpenHistory(row: Ocorrencia) {
    setSelected(row)
    setSelectedDetail(await fetchOcorrenciaById(row.id))
    setHistoricoOpen(true)
  }

  async function handleCreateOrEdit(values: OcorrenciaFormValues) {
    setDialogError(null)

    try {
      if (selected) {
        const updateValues = { ...values }
        delete updateValues.data_abertura
        await updateOcorrencia(selected.id, updateValues)
        setSuccessMessage('Ocorrencia atualizada com sucesso.')
      } else {
        await createOcorrencia(values)
        setSuccessMessage('Ocorrencia criada com sucesso.')
      }
      await loadPage()
    } catch (error) {
      setDialogError(getApiErrorMessage(error, 'Nao foi possivel salvar a ocorrencia.'))
      throw new Error('save failed')
    }
  }

  async function handleStatusChange(values: StatusFormValues) {
    if (!selected) {
      return
    }

    setDialogError(null)

    try {
      await updateOcorrenciaStatus(selected.id, values)
      setSuccessMessage('Status atualizado com sucesso.')
      await loadPage()
    } catch (error) {
      setDialogError(getApiErrorMessage(error, 'Nao foi possivel atualizar o status.'))
      throw new Error('status failed')
    }
  }

  const columns: GridColDef<Ocorrencia>[] = [
    { field: 'id', headerName: 'ID', width: 80 },
    { field: 'cpf_cidadao', headerName: 'CPF', width: 160 },
    {
      field: 'descricao',
      headerName: 'Descricao',
      flex: 1.2,
      minWidth: 240,
    },
    {
      field: 'status',
      headerName: 'Status',
      width: 170,
      renderCell: (params) => <TxStatusBadge status={params.value} />,
    },
    {
      field: 'categoria',
      headerName: 'Categoria',
      width: 150,
      valueGetter: (_, row) => row.categoria.nome,
    },
    {
      field: 'prioridade',
      headerName: 'Prioridade',
      width: 150,
      renderCell: ({ row }) => <Chip label={row.prioridade.nome} color="secondary" variant="outlined" />,
    },
    {
      field: 'actions',
      type: 'actions',
      headerName: 'Acoes',
      width: 120,
      getActions: ({ row }) => [
        <GridActionsCellItem
          key="edit"
          icon={<EditRoundedIcon />}
          label="Editar"
          onClick={() => {
            setSelected(row)
            setDialogError(null)
            setDialogOpen(true)
          }}
        />,
        <GridActionsCellItem
          key="history"
          icon={<HistoryRoundedIcon />}
          label="Historico"
          onClick={() => void handleOpenHistory(row)}
        />,
        <GridActionsCellItem
          key="status"
          icon={<SyncAltRoundedIcon />}
          label="Status"
          onClick={() => {
            setSelected(row)
            setStatusDialogOpen(true)
          }}
        />,
      ],
    },
  ]

  return (
    <Stack spacing={3}>
      <Stack
        direction={{ xs: 'column', md: 'row' }}
        justifyContent="space-between"
        spacing={2}
        alignItems={{ md: 'center' }}
      >
        <div>
          <Typography variant="h2">Ocorrencias</Typography>
          <Typography color="text.secondary" sx={{ mt: 1 }}>
            Fila paginada com filtro no formato do backend e acoes operacionais principais.
          </Typography>
        </div>
        <Button
          variant="contained"
          startIcon={<AddRoundedIcon />}
          onClick={() => {
            setSelected(null)
            setDialogError(null)
            setDialogOpen(true)
          }}
        >
          Nova ocorrencia
        </Button>
      </Stack>

      {errorMessage ? <Alert severity="error">{errorMessage}</Alert> : null}

      <TxFilterBar
        onApply={(nextFilter) => {
          setPageModel((current) => ({ ...current, page: 0 }))
          setFiltro(nextFilter)
        }}
      />

      <Card>
        <CardContent sx={{ p: 0 }}>
          <DataGrid
            autoHeight
            rows={items}
            columns={columns}
            rowCount={total}
            loading={loading}
            paginationMode="server"
            paginationModel={pageModel}
            onPaginationModelChange={setPageModel}
            pageSizeOptions={[5, 10, 20]}
            disableRowSelectionOnClick
            sx={{
              border: 0,
              minHeight: 540,
              '& .MuiDataGrid-columnHeaders': {
                backgroundColor: 'rgba(15, 118, 110, 0.08)',
              },
            }}
          />
        </CardContent>
      </Card>

      <OcorrenciaDialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        onSubmit={handleCreateOrEdit}
        categorias={categorias}
        prioridades={prioridades}
        initialValue={selected}
        errorMessage={dialogError}
        loading={loading}
      />

      <StatusDialog
        open={statusDialogOpen}
        onClose={() => setStatusDialogOpen(false)}
        ocorrencia={selected}
        onSubmit={handleStatusChange}
        loading={loading}
        errorMessage={dialogError}
      />

      <HistoricoDrawer
        open={historicoOpen}
        onClose={() => setHistoricoOpen(false)}
        ocorrencia={selectedDetail}
      />

      <Snackbar
        open={Boolean(successMessage)}
        autoHideDuration={3200}
        onClose={() => setSuccessMessage(null)}
        message={successMessage}
      />
    </Stack>
  )
}
