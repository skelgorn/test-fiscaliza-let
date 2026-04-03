const ACCESS_TOKEN_KEY = 'fiscaliza.accessToken'
const REFRESH_TOKEN_KEY = 'fiscaliza.refreshToken'

export function getStoredAccessToken() {
  return sessionStorage.getItem(ACCESS_TOKEN_KEY)
}

export function getStoredRefreshToken() {
  return sessionStorage.getItem(REFRESH_TOKEN_KEY)
}

export function storeTokens(accessToken: string, refreshToken: string) {
  sessionStorage.setItem(ACCESS_TOKEN_KEY, accessToken)
  sessionStorage.setItem(REFRESH_TOKEN_KEY, refreshToken)
}

export function clearTokens() {
  sessionStorage.removeItem(ACCESS_TOKEN_KEY)
  sessionStorage.removeItem(REFRESH_TOKEN_KEY)
}
