import { createBrowserRouter } from 'react-router-dom'
import { HomePage } from '../../features/home/pages/home-page'
import { LoginPage } from '../../features/auth/pages/login-page'
import { RegisterPage } from '../../features/auth/pages/register-page'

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
])
