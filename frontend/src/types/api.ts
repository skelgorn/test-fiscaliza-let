export type StatusValue =
  | 'Aberta'
  | 'Em Analise'
  | 'Em Andamento'
  | 'Resolvida'
  | 'Fechada'
  | 'Cancelada'

export interface TokenResponse {
  access_token: string
  refresh_token: string
  token_type: string
}

export interface DashboardCounts {
  [key: string]: number
}

export interface Categoria {
  id: number
  nome: string
  descricao?: string | null
}

export interface Prioridade {
  id: number
  nome: string
  nivel: number
}

export interface HistoricoItem {
  id: number
  status_anterior: string | null
  status_novo: string
  data_mudanca: string | null
  observacao: string | null
}

export interface Ocorrencia {
  id: number
  cpf_cidadao: string
  descricao: string
  status: StatusValue
  data_abertura: string | null
  data_encerramento: string | null
  categoria: Categoria
  prioridade: Prioridade
}

export interface OcorrenciaDetalhe extends Ocorrencia {
  historico: HistoricoItem[]
}

export interface PaginatedOcorrencias {
  items: Ocorrencia[]
  total: number
  page: number
  page_size: number
}

export interface PaginatedCategorias {
  items: Categoria[]
  total: number
  page: number
  page_size: number
}

export interface PaginatedPrioridades {
  items: Prioridade[]
  total: number
  page: number
  page_size: number
}

export interface LoginFormValues {
  email: string
  senha: string
}

export interface OcorrenciaFormValues {
  cpf_cidadao: string
  descricao: string
  categoria_id: number
  prioridade_id: number
  data_abertura?: string | null
  data_encerramento?: string | null
}

export interface StatusFormValues {
  status: StatusValue
  observacao?: string
}
