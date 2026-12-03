import { createBrowserRouter } from 'react-router-dom'
import { HomePage } from '../../features/home/pages/home-page'
import { LoginPage } from '../../features/auth/pages/login-page'

export const router = createBrowserRouter([
  {
    path: '/',
    element: <HomePage />,
  },
  {
    path: '/login',
    element: <LoginPage />,
  },
])
