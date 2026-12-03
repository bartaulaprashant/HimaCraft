import { createBrowserRouter } from 'react-router-dom'
import { HomePage } from '../../features/home/pages/home-page'

export const router = createBrowserRouter([
  {
    path: '/',
    element: <HomePage />,
  },
])
