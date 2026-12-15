import { UsersPage } from './features/users'
import { ToastProvider } from './shared/ui/Toast'

function App() {
  return (
    <ToastProvider>
      <header className="app-header">
        <h1 className="app-title">User Manager</h1>
      </header>
      <main className="app-content">
        <UsersPage />
      </main>
    </ToastProvider>
  )
}

export default App
