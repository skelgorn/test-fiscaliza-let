import AddRoundedIcon from '@mui/icons-material/AddRounded'
import ChevronLeftRoundedIcon from '@mui/icons-material/ChevronLeftRounded'
import ChevronRightRoundedIcon from '@mui/icons-material/ChevronRightRounded'
import DeleteRoundedIcon from '@mui/icons-material/DeleteRounded'
import FilterAltRoundedIcon from '@mui/icons-material/FilterAltRounded'
import MoreHorizRoundedIcon from '@mui/icons-material/MoreHorizRounded'
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Checkbox,
  Chip,
  Divider,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  Menu,
  MenuItem,
  Paper,
  Snackbar,
  Stack,
  Typography,
  useMediaQuery,
  useTheme,
} from '@mui/material'
import { DataGrid, type GridColDef, type GridPaginationModel, type GridRowSelectionModel } from '@mui/x-data-grid'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import {
  createOcorrencia,
  deleteOcorrencia,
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
import { TxPriorityBadge } from '../components/TxPriorityBadge'
import { StatusDialog } from '../components/StatusDialog'
import { TxFilterBar } from '../components/TxFilterBar'
import { TxStatusBadge } from '../components/TxStatusBadge'
import { ptBR } from '@mui/x-data-grid/locales'
import type {
  Categoria,
  Ocorrencia,
  OcorrenciaDetalhe,
  OcorrenciaFormValues,
  Prioridade,
  StatusFormValues,
} from '../types/api'

function formatDescricao(value: string) {
  const sanitized = value.replace(/<[^>]+>/g, '').trim()
  return sanitized || 'Sem descricao informada.'
}

function formatDateTime(value: string | null | undefined) {
  if (!value) {
    return '-'
  }

  const date = new Date(value)
  if (Number.isNaN(date.getTime())) {
    return '-'
  }

  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date)
}

function isRowSelected(selection: GridRowSelectionModel, rowId: number) {
  return selection.type === 'include' ? selection.ids.has(rowId) : !selection.ids.has(rowId)
}

function formatFilterLabel(filter: string | undefined) {
  if (!filter) {
    return null
  }

  const [field, operator, value] = filter.split(':')
  if (!field || !operator || !value) {
    return filter
  }

  const fieldLabel =
    {
      status: 'Status',
      descricao: 'Descricao',
      cpf_cidadao: 'CPF',
    }[field] ?? field

  const operatorLabel =
    {
      eq: 'igual a',
      contains: 'contem',
    }[operator] ?? operator

  return `${fieldLabel} ${operatorLabel} ${value}`
}

function RowActionsMenu({
  onEdit,
  onHistory,
  onStatus,
  onDelete,
  buttonLabel,
}: {
  onEdit: () => void
  onHistory: () => void
  onStatus: () => void
  onDelete: () => void
  buttonLabel?: string
}) {
  const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null)

  function handleClose() {
    setAnchorEl(null)
  }

  return (
    <>
      {buttonLabel ? (
        <Button
          size="small"
          variant="outlined"
          endIcon={<MoreHorizRoundedIcon />}
          onClick={(event) => setAnchorEl(event.currentTarget)}
        >
          {buttonLabel}
        </Button>
      ) : (
        <IconButton aria-label="Mais acoes" onClick={(event) => setAnchorEl(event.currentTarget)}>
          <MoreHorizRoundedIcon />
        </IconButton>
      )}
      <Menu anchorEl={anchorEl} open={Boolean(anchorEl)} onClose={handleClose}>
        <MenuItem
          onClick={() => {
            handleClose()
            onEdit()
          }}
        >
          Editar
        </MenuItem>
        <MenuItem
          onClick={() => {
            handleClose()
            onHistory()
          }}
        >
          Historico
        </MenuItem>
        <MenuItem
          onClick={() => {
            handleClose()
            onStatus()
          }}
        >
          Status
        </MenuItem>
        <MenuItem
          onClick={() => {
            handleClose()
            onDelete()
          }}
          sx={{ color: 'error.main' }}
        >
          Excluir
        </MenuItem>
      </Menu>
    </>
  )
}

export function OcorrenciasPage() {
  const theme = useTheme()
  const isMobile = useMediaQuery(theme.breakpoints.down('md'))
  const [searchParams] = useSearchParams()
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
  const [deleteTargets, setDeleteTargets] = useState<Ocorrencia[]>([])
  const [rowSelectionModel, setRowSelectionModel] = useState<GridRowSelectionModel>({
    type: 'include',
    ids: new Set(),
  })
  const [mobileSelectionMode, setMobileSelectionMode] = useState(false)
  const [mobileFiltersDialogOpen, setMobileFiltersDialogOpen] = useState(false)
  const statusFromQuery = searchParams.get('status')
  const activeFilterLabel = formatFilterLabel(filtro)
  const hasItems = items.length > 0

  useEffect(() => {
    if (statusFromQuery) {
      setFiltro(`status:eq:${statusFromQuery}`)
      setPageModel((current) => ({ ...current, page: 0 }))
    }
  }, [statusFromQuery])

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
        await updateOcorrencia(selected.id, values)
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

  async function handleDelete() {
    setDialogError(null)

    try {
      await Promise.all(deleteTargets.map((target) => deleteOcorrencia(target.id)))
      setSuccessMessage(
        deleteTargets.length > 1
          ? 'Ocorrencias excluidas com sucesso.'
          : 'Ocorrencia excluida com sucesso.',
      )
      setDeleteTargets([])
      setRowSelectionModel({ type: 'include', ids: new Set() })
      setMobileSelectionMode(false)
      await loadPage()
    } catch (error) {
      setErrorMessage(
        getApiErrorMessage(
          error,
          deleteTargets.length > 1
            ? 'Nao foi possivel excluir as ocorrencias.'
            : 'Nao foi possivel excluir a ocorrencia.',
        ),
      )
    }
  }

  const selectedRows = useMemo(
    () => items.filter((item) => isRowSelected(rowSelectionModel, item.id)),
    [items, rowSelectionModel],
  )

  const columns: GridColDef<Ocorrencia>[] = [
    { field: 'id', headerName: 'ID', width: 80 },
    { field: 'cpf_cidadao', headerName: 'CPF', width: 160 },
    {
      field: 'descricao',
      headerName: 'Descricao',
      flex: 1.2,
      minWidth: isMobile ? 220 : 240,
      valueGetter: (_, row) => formatDescricao(row.descricao),
    },
    {
      field: 'status',
      headerName: 'Status',
      width: 170,
      renderCell: (params) => <TxStatusBadge status={params.value} />,
    },
    {
      field: 'data_abertura',
      headerName: 'Abertura',
      width: 170,
      valueGetter: (_, row) => formatDateTime(row.data_abertura),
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
      valueGetter: (_, row) => row.prioridade.nivel,
      sortComparator: (v1, v2) => Number(v1) - Number(v2),
      renderCell: ({ row }) => <TxPriorityBadge prioridade={row.prioridade.nome} />,
    },
    {
      field: 'actions',
      headerName: 'Acoes',
      width: 90,
      sortable: false,
      filterable: false,
      disableColumnMenu: true,
      align: 'center',
      headerAlign: 'center',
      renderCell: ({ row }) => (
        <RowActionsMenu
          onEdit={() => {
            setSelected(row)
            setDialogError(null)
            setDialogOpen(true)
          }}
          onHistory={() => void handleOpenHistory(row)}
          onStatus={() => {
            setSelected(row)
            setStatusDialogOpen(true)
          }}
          onDelete={() => setDeleteTargets([row])}
        />
      ),
    },
  ]

  return (
    <Stack spacing={{ xs: 2.5, md: 3.5 }}>
      <Stack
        direction={{ xs: 'column', md: 'row' }}
        justifyContent="space-between"
        spacing={{ xs: 1, md: 2 }}
        alignItems={{ md: 'center' }}
      >
        <Box
          sx={{
            p: 0,
            borderRadius: 0,
            border: 'none',
            backgroundColor: 'transparent',
          }}
        >
          <Typography variant="h2" sx={{ fontSize: { xs: '2rem', md: '2.5rem' } }}>
            Ocorrencias
          </Typography>
          <Typography color="text.secondary" sx={{ mt: 0.5, maxWidth: { md: 620 }, fontSize: { xs: '1rem', md: '1.05rem' } }}>
            Consulte, filtre e atualize os registros em um unico fluxo.
          </Typography>
        </Box>
        {isMobile ? (
          <Button
            variant="contained"
            startIcon={<AddRoundedIcon />}
            onClick={() => {
              setSelected(null)
              setDialogError(null)
              setDialogOpen(true)
            }}
            fullWidth
          >
            Nova ocorrencia
          </Button>
        ) : (
          <Button
            variant="contained"
            startIcon={<AddRoundedIcon />}
            onClick={() => {
              setSelected(null)
              setDialogError(null)
              setDialogOpen(true)
            }}
            size="large"
            sx={{ alignSelf: { xs: 'stretch', md: 'auto' }, mt: { xs: 0.5, md: 0 } }}
          >
            Nova ocorrencia
          </Button>
        )}
      </Stack>

      {errorMessage ? <Alert severity="error">{errorMessage}</Alert> : null}

      {activeFilterLabel ? (
        <Paper
          elevation={0}
          sx={{
            px: 1.5,
            py: 1.25,
            borderRadius: 3,
            border: '1px solid rgba(15, 118, 110, 0.12)',
            backgroundColor: 'rgba(15, 118, 110, 0.04)',
          }}
        >
          <Stack
            direction={{ xs: 'column', sm: 'row' }}
            spacing={1}
            justifyContent="space-between"
            alignItems={{ sm: 'center' }}
          >
            <Typography variant="body2" color="text.secondary">
              Filtro ativo: <strong>{activeFilterLabel}</strong>
            </Typography>
            <Button
              size="small"
              onClick={() => {
                setFiltro(undefined)
                setPageModel((current) => ({ ...current, page: 0 }))
              }}
            >
              Limpar filtro
            </Button>
          </Stack>
        </Paper>
      ) : null}

      {!isMobile && selectedRows.length > 0 ? (
        <Stack direction="row" justifyContent="space-between" alignItems="center">
          <Typography color="text.secondary">
            {selectedRows.length} selecionada(s)
          </Typography>
          <Button
            color="error"
            variant="outlined"
            startIcon={<DeleteRoundedIcon />}
            onClick={() => setDeleteTargets(selectedRows)}
          >
            Excluir
          </Button>
        </Stack>
      ) : null}

      {isMobile ? (
          <Stack spacing={1.25}>
            <Stack direction="row" spacing={1} sx={{ px: 0.25 }}>
              <Button
                size="small"
                variant={filtro ? 'contained' : 'outlined'}
                startIcon={<FilterAltRoundedIcon />}
                onClick={() => setMobileFiltersDialogOpen(true)}
                sx={{ flex: 2.1 }}
              >
                {filtro ? 'Editar filtro' : 'Filtrar'}
              </Button>
              {hasItems ? (
                <Button
                  size="small"
                  variant={mobileSelectionMode ? 'contained' : 'outlined'}
                  onClick={() => {
                    setMobileSelectionMode((current) => {
                      if (current) {
                        setRowSelectionModel({ type: 'include', ids: new Set() })
                    }
                    return !current
                  })
                  }}
                  sx={{ minWidth: 0, px: 1, flex: 0.7 }}
                >
                  {mobileSelectionMode ? 'Cancelar' : 'Selecionar'}
                </Button>
              ) : null}
            </Stack>
          {filtro ? (
            <Paper
              elevation={0}
              sx={{
                px: 1.25,
                py: 0.9,
                borderRadius: 3,
                border: '1px solid rgba(15, 118, 110, 0.12)',
                backgroundColor: 'rgba(15, 118, 110, 0.04)',
              }}
            >
              <Stack direction="row" justifyContent="space-between" alignItems="center" spacing={1}>
                <Typography variant="body2" color="text.secondary" sx={{ minWidth: 0 }}>
                  Filtro ativo: <strong>{activeFilterLabel}</strong>
                </Typography>
                <Button
                  size="small"
                  onClick={() => {
                    setFiltro(undefined)
                    setPageModel((current) => ({ ...current, page: 0 }))
                  }}
                >
                  Limpar
                </Button>
              </Stack>
            </Paper>
          ) : null}
          {selectedRows.length > 0 ? (
            <Paper
              elevation={0}
              sx={{
                p: 1.25,
                borderRadius: 3,
                border: '1px solid rgba(15, 118, 110, 0.12)',
                backgroundColor: 'rgba(15, 118, 110, 0.04)',
              }}
            >
              <Stack direction="row" justifyContent="space-between" alignItems="center" spacing={1}>
                <Typography variant="body2" color="text.secondary">
                  {selectedRows.length} selecionada(s)
                </Typography>
                <Button
                  size="small"
                  color="error"
                  variant="outlined"
                  startIcon={<DeleteRoundedIcon />}
                  onClick={() => setDeleteTargets(selectedRows)}
                >
                  Excluir
                </Button>
              </Stack>
            </Paper>
          ) : null}
        </Stack>
      ) : (
        <TxFilterBar
          onApply={(nextFilter) => {
            setPageModel((current) => ({ ...current, page: 0 }))
            setFiltro(nextFilter)
          }}
        />
      )}

      <Card>
        <CardContent sx={{ p: 0 }}>
          {isMobile ? (
            items.length ? (
              <Stack divider={<Divider flexItem />}>
                {items.map((row) => (
                  <Box key={row.id} sx={{ p: 2 }}>
                    <Stack spacing={1.5}>
                      <Stack direction="row" justifyContent="space-between" alignItems="flex-start" spacing={1.5}>
                        <Stack direction="row" spacing={1} alignItems="flex-start">
                          {mobileSelectionMode ? (
                            <Checkbox
                              checked={isRowSelected(rowSelectionModel, row.id)}
                              onChange={(_, checked) => {
                                setRowSelectionModel((current) => {
                                  const nextIds = new Set(
                                    current.type === 'include'
                                      ? current.ids
                                      : items.filter((item) => !current.ids.has(item.id)).map((item) => item.id),
                                  )
                                  if (checked) {
                                    nextIds.add(row.id)
                                  } else {
                                    nextIds.delete(row.id)
                                  }
                                  return { type: 'include', ids: nextIds }
                                })
                              }}
                              sx={{ mt: -0.75, ml: -1 }}
                            />
                          ) : null}
                          <Box>
                            <Typography variant="overline" color="text.secondary">
                              Ocorrencia #{row.id}
                            </Typography>
                            <Typography fontWeight={700} sx={{ mt: 0.25 }}>
                              {formatDescricao(row.descricao)}
                            </Typography>
                          </Box>
                        </Stack>
                        <Stack direction="row" spacing={0.5} alignItems="center" sx={{ flexShrink: 0 }}>
                          <TxStatusBadge status={row.status} />
                          <RowActionsMenu
                            onEdit={() => {
                              setSelected(row)
                              setDialogError(null)
                              setDialogOpen(true)
                            }}
                            onHistory={() => void handleOpenHistory(row)}
                            onStatus={() => {
                              setSelected(row)
                              setStatusDialogOpen(true)
                            }}
                            onDelete={() => setDeleteTargets([row])}
                          />
                        </Stack>
                      </Stack>

                      <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                        <Chip label={`CPF ${row.cpf_cidadao}`} size="small" variant="outlined" />
                        <Chip label={row.categoria.nome} size="small" variant="outlined" />
                        <TxPriorityBadge prioridade={row.prioridade.nome} />
                      </Stack>

                      <Stack spacing={0.5} alignItems="flex-end">
                        <Typography variant="body2" color="text.secondary" textAlign="right">
                          {formatDateTime(row.data_abertura)}
                        </Typography>
                      </Stack>
                    </Stack>
                  </Box>
                ))}
                <Paper
                  square
                  elevation={0}
                  sx={{
                    px: 2,
                    py: 1.5,
                    backgroundColor: 'rgba(15, 118, 110, 0.04)',
                  }}
                >
                  <Stack direction="row" justifyContent="space-between" alignItems="center">
                    <Typography color="text.secondary" fontSize="0.92rem">
                      {pageModel.page * pageModel.pageSize + 1}-{Math.min((pageModel.page + 1) * pageModel.pageSize, total)} de {total}
                    </Typography>
                    <Stack direction="row" spacing={1}>
                      <Button
                        size="small"
                        disabled={pageModel.page === 0}
                        onClick={() => setPageModel((current) => ({ ...current, page: current.page - 1 }))}
                        aria-label="Pagina anterior"
                        sx={{
                          minWidth: 0,
                          px: 1,
                          borderRadius: 999,
                          border: '1px solid rgba(15, 118, 110, 0.16)',
                          backgroundColor: 'rgba(255, 253, 248, 0.92)',
                        }}
                      >
                        <ChevronLeftRoundedIcon fontSize="small" />
                      </Button>
                      <Button
                        size="small"
                        disabled={(pageModel.page + 1) * pageModel.pageSize >= total}
                        onClick={() => setPageModel((current) => ({ ...current, page: current.page + 1 }))}
                        aria-label="Proxima pagina"
                        sx={{
                          minWidth: 0,
                          px: 1,
                          borderRadius: 999,
                          border: '1px solid rgba(15, 118, 110, 0.16)',
                          backgroundColor: 'rgba(255, 253, 248, 0.92)',
                        }}
                      >
                        <ChevronRightRoundedIcon fontSize="small" />
                      </Button>
                    </Stack>
                  </Stack>
                </Paper>
              </Stack>
            ) : (
              <Box sx={{ p: 3 }}>
                <Alert severity="info">
                  {filtro ? 'Nenhuma ocorrencia encontrada para o filtro atual.' : 'Nenhuma ocorrencia cadastrada no momento.'}
                </Alert>
              </Box>
            )
          ) : (
            <Box sx={{ overflowX: 'auto' }}>
              <DataGrid
                autoHeight
                rows={items}
                columns={columns}
                rowCount={total}
                loading={loading}
                paginationMode="server"
                paginationModel={pageModel}
                onPaginationModelChange={setPageModel}
                checkboxSelection
                disableColumnMenu
                localeText={{
                  ...ptBR.components.MuiDataGrid.defaultProps.localeText,
                  noRowsLabel: filtro
                    ? 'Nenhuma ocorrencia encontrada para o filtro atual.'
                    : 'Nenhuma ocorrencia cadastrada no momento.',
                }}
                rowSelectionModel={rowSelectionModel}
                onRowSelectionModelChange={setRowSelectionModel}
                pageSizeOptions={[5, 10, 20]}
                disableRowSelectionOnClick
                columnHeaderHeight={56}
                rowHeight={52}
                sx={{
                  border: 0,
                  minHeight: 540,
                  '& .MuiDataGrid-columnHeaders': {
                    backgroundColor: 'rgba(15, 118, 110, 0.08)',
                  },
                  '& .MuiDataGrid-cell': {
                    alignItems: 'center',
                  },
                  '& .MuiDataGrid-cell:focus, & .MuiDataGrid-cell:focus-within': {
                    outline: 'none',
                  },
                  '& .MuiDataGrid-columnHeader:focus, & .MuiDataGrid-columnHeader:focus-within': {
                    outline: 'none',
                  },
                  '& .MuiDataGrid-actionsCell .MuiIconButton-root': {
                    color: 'text.secondary',
                  },
                }}
              />
            </Box>
          )}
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

      <Dialog open={deleteTargets.length > 0} onClose={() => setDeleteTargets([])} maxWidth="xs" fullWidth>
        <DialogTitle>
          {deleteTargets.length > 1 ? 'Excluir ocorrencias' : 'Excluir ocorrencia'}
        </DialogTitle>
        <DialogContent>
          <Stack spacing={1}>
            <Typography>
              {deleteTargets.length > 1
                ? `Deseja excluir ${deleteTargets.length} ocorrencias selecionadas?`
                : `Deseja excluir a ocorrencia #${deleteTargets[0]?.id}?`}
            </Typography>
            <Typography color="text.secondary">
              Essa acao nao pode ser desfeita.
            </Typography>
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 3 }}>
          <Button onClick={() => setDeleteTargets([])}>Cancelar</Button>
          <Button
            color="error"
            variant="contained"
            onClick={() => {
              if (deleteTargets.length > 0) {
                void handleDelete()
              }
            }}
          >
            Excluir
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog
        open={mobileFiltersDialogOpen}
        onClose={() => setMobileFiltersDialogOpen(false)}
        fullWidth
        maxWidth="sm"
      >
        <DialogTitle>Filtrar ocorrencias</DialogTitle>
        <DialogContent>
          <Box sx={{ pt: 1 }}>
            <TxFilterBar
              mobileTitle={false}
              onApply={(nextFilter) => {
                setPageModel((current) => ({ ...current, page: 0 }))
                setFiltro(nextFilter)
                setMobileFiltersDialogOpen(false)
              }}
            />
          </Box>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 3 }}>
          <Button onClick={() => setMobileFiltersDialogOpen(false)}>Fechar</Button>
        </DialogActions>
      </Dialog>

      <Snackbar
        open={Boolean(successMessage)}
        autoHideDuration={3200}
        onClose={() => setSuccessMessage(null)}
        message={successMessage}
      />
    </Stack>
  )
}
