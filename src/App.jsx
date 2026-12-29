import { BrowserRouter, Link, Route, Routes } from 'react-router-dom'
import { AuthProvider } from './auth/AuthContext'
import { Frame, Gate, GuestOnly } from './auth/guards'
import { PAGES } from './pages'
import Login from './pages/Login'
import Register from './pages/Register'

const NotFound = () => (
  <div className="space-y-2 px-4 py-10 text-center">
    <h1 className="text-2xl font-bold tracking-tight">Page not found</h1>
    <Link to="/" className="font-medium text-teal-700 underline">
      Go to Home
    </Link>
  </div>
)

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route element={<Frame />}>
            <Route element={<GuestOnly />}>
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
            </Route>
            {PAGES.map((page) => (
              <Route key={page.path} path={page.path} element={<Gate page={page} />} />
            ))}
            <Route path="*" element={<NotFound />} />
          </Route>
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  )
}
