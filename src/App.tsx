import { useState } from 'react'
import toast, { Toaster } from 'react-hot-toast'
import './App.css'
import { ApiError } from './api/ApiError'
import { userApi, type QuotaInfo, type User } from './api/userApi'
import { useApiErrorHandler } from './hooks/useApiErrorHandler'

function App() {
  useApiErrorHandler()

  const [user, setUser] = useState<User | null>(null)
  const [quota, setQuota] = useState<QuotaInfo | null>(null)
  const [lastError, setLastError] = useState<ApiError | null>(null)

  async function loadProfile() {
    setLastError(null)
    localStorage.setItem('access_token', 'demo-token')
    const profile = await userApi.getMe()
    setUser(profile)
    toast.success('Profile loaded')
  }

  async function simulateUnauthorized() {
    setLastError(null)
    localStorage.removeItem('access_token')
    try {
      await userApi.getMe()
    } catch (error) {
      setLastError(error as ApiError)
    }
  }

  async function loadQuotaWarning() {
    setLastError(null)
    const value = await userApi.getQuota()
    setQuota(value)
  }

  async function localSilentHandling() {
    setLastError(null)
    localStorage.removeItem('access_token')
    try {
      await userApi.silentGetMe()
    } catch (error) {
      toast('Silent request was handled locally', { icon: '🤫' })
      setLastError(error as ApiError)
    }
  }

  async function triggerErrorDemo(action: () => Promise<unknown>, token: string | null = 'demo-token') {
    setLastError(null)

    if (token) {
      localStorage.setItem('access_token', token)
    } else {
      localStorage.removeItem('access_token')
    }

    try {
      await action()
    } catch (error) {
      setLastError(error as ApiError)
    }
  }

  return (
    <main className="shell">
      <Toaster position="top-right" />

      <section className="hero">
        <p className="eyebrow">Node.js + React + Vite</p>
        <h1>Axios API Client Error Handling Template</h1>
        <p>
          A practical template for shared error codes, normalized backend responses,
          typed frontend API clients, global toast handling, warnings, and local overrides.
        </p>
      </section>

      <section className="grid">
        <article className="card">
          <h2>Try the template</h2>
          <div className="actions">
            <button onClick={loadProfile}>Load profile</button>
            <button onClick={simulateUnauthorized}>Simulate 401</button>
            <button onClick={() => triggerErrorDemo(() => userApi.getMe(), 'expired-token')}>Token expired</button>
            <button onClick={loadQuotaWarning}>Show warning</button>
            <button onClick={() => triggerErrorDemo(userApi.getMissingUserDemo)}>User not found</button>
            <button onClick={() => triggerErrorDemo(userApi.getDisabledUserDemo)}>User disabled</button>
            <button onClick={() => triggerErrorDemo(userApi.getForbiddenDemo)}>Forbidden</button>
            <button onClick={() => triggerErrorDemo(userApi.updateInvalidProfileDemo)}>Validation error</button>
            <button onClick={() => triggerErrorDemo(userApi.getRateLimitedDemo)}>Rate limited</button>
            <button onClick={() => triggerErrorDemo(userApi.getServiceUnavailableDemo)}>Service unavailable</button>
            <button className="secondary" onClick={localSilentHandling}>Silent request</button>
          </div>
        </article>

        <article className="card">
          <h2>Current state</h2>
          <pre>{JSON.stringify({ user, quota, lastError }, null, 2)}</pre>
        </article>
      </section>

      <section className="card">
        <h2>Best-practice flow</h2>
        <ol>
          <li>Backend throws <code>AppError</code> with a stable <code>code</code>.</li>
          <li>Error middleware serializes a normalized <code>ApiResponse</code>.</li>
          <li>Axios interceptors convert transport/business failures into <code>ApiError</code>.</li>
          <li>Global listeners map error codes to UI toasts and auth handling.</li>
          <li>Use <code>silent: true</code> when a page needs local error handling.</li>
        </ol>
      </section>
    </main>
  )
}

export default App
