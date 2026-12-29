import { BrowserRouter, Link, Route, Routes } from 'react-router-dom'
import { AuthProvider } from './auth/AuthContext'
import { GuestOnly, RequireLogin, RequireRole } from './auth/guards'
import Layout from './components/Layout'
import { PAGES } from './pages'
import Login from './pages/Login'
import Register from './pages/Register'

const NotFound = () => (
  <div className="space-y-2">
    <h1 className="text-2xl font-semibold">Page not found</h1>
    <Link to="/" className="text-teal-700 underline">
      Go to Home
    </Link>
  </div>
)

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route element={<GuestOnly />}>
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
          </Route>
          <Route element={<RequireLogin />}>
            <Route element={<Layout />}>
              {PAGES.map(({ path, Page, roles }) => (
                <Route key={path} path={path} element={<RequireRole roles={roles}><Page /></RequireRole>} />
              ))}
              <Route path="*" element={<NotFound />} />
            </Route>
          </Route>
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  )
}
