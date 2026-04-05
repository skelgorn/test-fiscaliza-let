import axios from 'axios'
import {
  clearTokens,
  getStoredAccessToken,
  getStoredRefreshToken,
  storeTokens,
} from './tokenStorage'
import type {
  DashboardCounts,
  LoginFormValues,
  OcorrenciaDetalhe,
  OcorrenciaFormValues,
  PaginatedCategorias,
  PaginatedOcorrencias,
  PaginatedPrioridades,
  StatusFormValues,
  TokenResponse,
} from '../types/api'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? 'http://localhost:8000',
})

function notifyAuthExpired() {
  clearTokens()
  window.dispatchEvent(new Event('auth:expired'))
}

type ApiDetail =
  | string
  | {
      msg?: string
      loc?: Array<string | number>
    }
  | Array<{
      msg?: string
      loc?: Array<string | number>
    }>

api.interceptors.request.use((config) => {
  const token = getStoredAccessToken()
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

let refreshPromise: Promise<string | null> | null = null

async function refreshAccessToken() {
  const refreshToken = getStoredRefreshToken()
  if (!refreshToken) {
    notifyAuthExpired()
    return null
  }

  try {
    const response = await axios.post<TokenResponse>(
      `${import.meta.env.VITE_API_URL ?? 'http://localhost:8000'}/auth/refresh`,
      { refresh_token: refreshToken },
    )

    storeTokens(response.data.access_token, response.data.refresh_token)
    return response.data.access_token
  } catch {
    notifyAuthExpired()
    return null
  }
}

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config
    const requestUrl = String(originalRequest?.url ?? '')

    if (requestUrl.includes('/auth/login') || requestUrl.includes('/auth/refresh')) {
      return Promise.reject(error)
    }

    if (error.response?.status !== 401 || originalRequest?._retry) {
      return Promise.reject(error)
    }

    originalRequest._retry = true

    if (!refreshPromise) {
      refreshPromise = refreshAccessToken().finally(() => {
        refreshPromise = null
      })
    }

    const newAccessToken = await refreshPromise
    if (!newAccessToken) {
      return Promise.reject(error)
    }

    originalRequest.headers.Authorization = `Bearer ${newAccessToken}`
    return api(originalRequest)
  },
)

export async function loginRequest(values: LoginFormValues) {
  const response = await api.post<TokenResponse>('/auth/login', values)
  return response.data
}

export async function logoutRequest() {
  await api.post('/auth/logout')
}

export async function fetchDashboardCounts() {
  const response = await api.get<DashboardCounts>('/dashboard/status-counts')
  return response.data
}

export async function fetchOcorrencias(params: { page: number; pageSize: number; filtro?: string }) {
  const response = await api.get<PaginatedOcorrencias>('/ocorrencias', {
    params: {
      page: params.page,
      page_size: params.pageSize,
      filtro: params.filtro || undefined,
    },
  })
  return response.data
}

export async function fetchOcorrenciaById(id: number) {
  const response = await api.get<OcorrenciaDetalhe>(`/ocorrencias/${id}`)
  return response.data
}

export async function createOcorrencia(values: OcorrenciaFormValues) {
  const response = await api.post<OcorrenciaDetalhe>('/ocorrencias', values)
  return response.data
}

export async function updateOcorrencia(id: number, values: OcorrenciaFormValues) {
  const response = await api.put<OcorrenciaDetalhe>(`/ocorrencias/${id}`, values)
  return response.data
}

export async function updateOcorrenciaStatus(id: number, values: StatusFormValues) {
  const response = await api.patch<OcorrenciaDetalhe>(`/ocorrencias/${id}/status`, values)
  return response.data
}

export async function deleteOcorrencia(id: number) {
  await api.delete(`/ocorrencias/${id}`)
}

export async function fetchCategorias() {
  const response = await api.get<PaginatedCategorias>('/categorias', {
    params: {
      page: 1,
      page_size: 100,
    },
  })
  return response.data.items
}

export async function fetchPrioridades() {
  const response = await api.get<PaginatedPrioridades>('/prioridades', {
    params: {
      page: 1,
      page_size: 100,
    },
  })
  return response.data.items
}

export function getApiErrorMessage(error: unknown, fallback: string) {
  if (!axios.isAxiosError(error)) {
    return fallback
  }

  const detail = error.response?.data?.detail as ApiDetail | undefined
  if (typeof detail === 'string' && detail.trim()) {
    return detail
  }

  if (Array.isArray(detail) && detail.length > 0) {
    const first = detail[0]
    if (first?.msg && first.loc?.length) {
      return `${String(first.loc[first.loc.length - 1])}: ${first.msg}`
    }
    if (first?.msg) {
      return first.msg
    }
  }

  if (detail && typeof detail === 'object' && 'msg' in detail && typeof detail.msg === 'string') {
    return detail.msg
  }

  return fallback
}
