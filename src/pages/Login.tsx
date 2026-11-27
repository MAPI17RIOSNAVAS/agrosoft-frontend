import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import ResetPasswordForm from './login/ResetPasswordForm'
import AuthLayout from '../components/layout/AuthLayout'
import LoginForm from './login/LoginForm'
import RegisterForm, { type RegisterData } from './login/RegisterForm'
import VerifyEmailForm from './login/VerifyEmailForm'
import RecoveryForm from './login/RecoveryForm'
import * as authService from '../services/auth'

type Mode = 'login' | 'register' | 'verify-email' | 'recovery'

interface LoginProps {
  onLogin: (correo: string, password: string) => Promise<boolean>
  /** Crea la cuenta pendiente y envía el código. Devuelve false si el correo ya está registrado. */
  onRegister: (data: RegisterData) => Promise<boolean>
}

const message = (error: unknown, fallback: string) => (error instanceof Error && error.message ? error.message : fallback)

export default function Login({ onLogin, onRegister }: LoginProps) {
  const [mode, setMode] = useState<Mode>('login')
  const [pending, setPending] = useState<RegisterData | null>(null)
  const [notice, setNotice] = useState('')

  const register = async (data: RegisterData) => {
    try {
      if (!(await onRegister(data))) return 'Este correo ya está registrado. Intenta iniciar sesión.'
      setPending(data)
      setMode('verify-email')
      return null
    } catch (error) {
      return message(error, 'No se pudo crear la cuenta.')
    }
  }

  const verify = async (code: string) => {
    if (!pending) return 'Vuelve a crear la cuenta.'
    try {
      await authService.verifyEmail(pending.correo, code)
      setNotice('Correo verificado. Ya puedes iniciar sesión con tu cuenta.')
      setPending(null)
      setMode('login')
      return null
    } catch (error) {
      return message(error, 'No se pudo verificar el código.')
    }
  }

  const resend = async () => {
    if (!pending) return 'Vuelve a crear la cuenta.'
    try {
      await authService.resendVerificationCode(pending.correo)
      return null
    } catch (error) {
      return message(error, 'No se pudo reenviar el código.')
    }
  }

  // El enlace del correo apunta a /restablecer-password?token=...
  const location = useLocation()
  const navigate = useNavigate()
  if (location.pathname === '/restablecer-password') {
    const token = new URLSearchParams(location.search).get('token') ?? ''
    return (
      <AuthLayout>
        <ResetPasswordForm token={token} onDone={() => navigate('/', { replace: true })} />
      </AuthLayout>
    )
  }

  return (
    <AuthLayout wide={mode === 'register'}>
      {mode === 'login' && (
        <LoginForm notice={notice} onLogin={onLogin} onRecovery={() => setMode('recovery')} onRegister={() => { setNotice(''); setMode('register') }} />
      )}
      {mode === 'register' && <RegisterForm onBack={() => setMode('login')} onSubmit={register} />}
      {mode === 'verify-email' && pending && (
        <VerifyEmailForm email={pending.correo} onBack={() => setMode('register')} onVerify={verify} onResend={resend} />
      )}
      {mode === 'recovery' && <RecoveryForm onBack={() => setMode('login')} />}
    </AuthLayout>
  )
}
