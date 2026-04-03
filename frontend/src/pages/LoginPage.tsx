import LoginRoundedIcon from '@mui/icons-material/LoginRounded'
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Container,
  Snackbar,
  Stack,
  TextField,
  Typography,
} from '@mui/material'
import { Controller, useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../modules/auth/auth-context'
import type { LoginFormValues } from '../types/api'

const schema = z.object({
  email: z.string().email('Informe um email valido.'),
  senha: z.string().min(8, 'Informe uma senha com ao menos 8 caracteres.'),
})

export function LoginPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const { login } = useAuth()
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [successMessage, setSuccessMessage] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  const { control, handleSubmit, formState: { errors } } = useForm<LoginFormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      email: 'admin@fiscaliza.local',
      senha: 'Admin@123',
    },
  })

  const from = (location.state as { from?: { pathname?: string } } | null)?.from?.pathname ?? '/dashboard'

  async function onSubmit(values: LoginFormValues) {
    setLoading(true)
    setErrorMessage(null)

    try {
      await login(values)
      setSuccessMessage('Login realizado com sucesso.')
      navigate(from, { replace: true })
    } catch {
      setErrorMessage('Nao foi possivel entrar. Verifique email e senha.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'grid',
        placeItems: 'center',
        px: 2,
      }}
    >
      <Container maxWidth="lg">
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', md: '1.2fr 0.8fr' },
            gap: 4,
            alignItems: 'center',
          }}
        >
          <Box>
            <Typography variant="overline" color="secondary.dark" sx={{ fontWeight: 800 }}>
              Fiscaliza municipal
            </Typography>
            <Typography variant="h1" sx={{ mt: 1, maxWidth: 620 }}>
              Controle ocorrencias com clareza, ritmo e rastreabilidade.
            </Typography>
            <Typography sx={{ mt: 2, maxWidth: 560, color: 'text.secondary', fontSize: '1.05rem' }}>
              Painel para atendimento com visao de fila, historico de transicoes e acompanhamento
              operacional em tempo real.
            </Typography>
          </Box>

          <Card>
            <CardContent sx={{ p: 4 }}>
              <Stack spacing={2.5}>
                <Box>
                  <Typography variant="h4">Entrar</Typography>
                  <Typography color="text.secondary">
                    Use o usuario admin inicial para validar o fluxo.
                  </Typography>
                </Box>
                {errorMessage ? <Alert severity="error">{errorMessage}</Alert> : null}
                <Controller
                  name="email"
                  control={control}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      label="Email"
                      error={Boolean(errors.email)}
                      helperText={errors.email?.message}
                      fullWidth
                    />
                  )}
                />
                <Controller
                  name="senha"
                  control={control}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      label="Senha"
                      type="password"
                      error={Boolean(errors.senha)}
                      helperText={errors.senha?.message}
                      fullWidth
                    />
                  )}
                />
                <Button
                  variant="contained"
                  size="large"
                  startIcon={<LoginRoundedIcon />}
                  onClick={handleSubmit(onSubmit)}
                  disabled={loading}
                >
                  Acessar painel
                </Button>
              </Stack>
            </CardContent>
          </Card>
        </Box>
      </Container>
      <Snackbar
        open={Boolean(successMessage)}
        autoHideDuration={2200}
        onClose={() => setSuccessMessage(null)}
        message={successMessage}
      />
    </Box>
  )
}
