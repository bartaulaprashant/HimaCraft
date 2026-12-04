import { RouterProvider } from 'react-router-dom'
import { AppProviders } from './app/providers/app-providers'
import { router } from './app/router'
import { useSession } from './features/auth/hooks/use-session'

function AppRouter() {
  // Starts the session query once and keeps it available across routes.
  useSession()

  return <RouterProvider router={router} />
}

function App() {
  return (
    <AppProviders>
      <AppRouter />
    </AppProviders>
  )
}

export default App