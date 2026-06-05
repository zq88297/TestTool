import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './contexts/AuthContext'
import Login from './components/Login'
import Layout from './components/Layout'
import BugList from './components/BugList'
import BugDetail from './components/BugDetail'
import BugForm from './components/BugForm'

function PrivateRoute({ children }) {
  const { user } = useAuth()
  return user ? children : <Navigate to="/login" />
}

function PublicRoute({ children }) {
  const { user } = useAuth()
  return user ? <Navigate to="/" /> : children
}

function AppRoutes() {
  return (
    <Routes>
      <Route
        path="/login"
        element={
          <PublicRoute>
            <Login />
          </PublicRoute>
        }
      />
      <Route
        path="/"
        element={
          <PrivateRoute>
            <Layout>
              <BugList />
            </Layout>
          </PrivateRoute>
        }
      />
      <Route
        path="/bug/new"
        element={
          <PrivateRoute>
            <Layout>
              <BugForm />
            </Layout>
          </PrivateRoute>
        }
      />
      <Route
        path="/bug/:id"
        element={
          <PrivateRoute>
            <Layout>
              <BugDetail />
            </Layout>
          </PrivateRoute>
        }
      />
      <Route
        path="/bug/:id/edit"
        element={
          <PrivateRoute>
            <Layout>
              <BugForm />
            </Layout>
          </PrivateRoute>
        }
      />
      <Route path="*" element={<Navigate to="/" />} />
    </Routes>
  )
}

function App() {
  return (
    <AuthProvider>
      <Router>
        <AppRoutes />
      </Router>
    </AuthProvider>
  )
}

export default App
