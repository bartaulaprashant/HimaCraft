import { createBrowserRouter } from 'react-router-dom'
import { HomePage } from '../../features/home/pages/home-page'
import { LoginPage } from '../../features/auth/pages/login-page'
import { RegisterPage } from '../../features/auth/pages/register-page'
import { ForgotPasswordPage } from '../../features/auth/pages/forgot-password.page'
import { ResetPasswordPage } from '../../features/auth/pages/reset-password.page'

export const router = createBrowserRouter([
  {
    path: '/',
    element: <HomePage />,
  },
  {
    path: '/login',
    element: <LoginPage />,
  },
  {
    path: '/register',
    element: <RegisterPage />,
  },
  {
    path: '/forgot-password',
    element: <ForgotPasswordPage />,
  },
  {
    path: '/reset-password',
    element: <ResetPasswordPage />,
  },
])