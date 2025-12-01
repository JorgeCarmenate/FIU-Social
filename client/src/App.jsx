import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthProvider';
import { useAuth } from './hooks/useAuth';
import NavigationContainer from './components/Navigation/NavigationContainer';
import Home from './pages/Home';
import Explore from './pages/Explore';
import Chatbot from './pages/Chatbot';
import Organizations from './pages/Organizations';
import Profile from './pages/Profile';
import Settings from './pages/Settings';
import Signup from './components/SignUpAndLogin/Signup';
import Login from './components/SignUpAndLogin/Login';
import VerifyEmail from './components/SignUpAndLogin/VerifyEmail';
import ForgotPassword from './components/SignUpAndLogin/ForgotPassword';
import ResetPassword from './components/SignUpAndLogin/ResetPassword';
import OrgProfile from './pages/OrgProfile';

function ProtectedRoute({ children }) {
  const { currentUser, loading } = useAuth();
  if (loading) return <div style={{ padding: 20, textAlign: 'center' }}>Loading...</div>;
  if (!currentUser) return <Navigate to="/login" replace />;
  return children;
}

function PublicRoute({ children }) {
  const { currentUser, loading } = useAuth();
  if (loading) return <div style={{ padding: 20, textAlign: 'center' }}>Loading...</div>;
  if (currentUser) return <Navigate to="/" replace />;
  return children;
}

function AppRoutes() {
  return (
    <Routes>
      {/* Public auth routes */}
      <Route
        path="/signup"
        element={
          <PublicRoute>
            <Signup />
          </PublicRoute>
        }
      />
      <Route
        path="/login"
        element={
          <PublicRoute>
            <Login />
          </PublicRoute>
        }
      />
      <Route path="/verify/:token" element={<VerifyEmail />} />
      <Route
        path="/forgot-password"
        element={
          <PublicRoute>
            <ForgotPassword />
          </PublicRoute>
        }
      />
      <Route
        path="/reset-password/:token"
        element={
          <PublicRoute>
            <ResetPassword />
          </PublicRoute>
        }
      />

      {/* Protected app routes */}
      <Route
        path="/"
        element={
          <ProtectedRoute>
            <NavigationContainer>
              <Home />
            </NavigationContainer>
          </ProtectedRoute>
        }
      />
      <Route
        path="/explore"
        element={
          <ProtectedRoute>
            <NavigationContainer>
              <Explore />
            </NavigationContainer>
          </ProtectedRoute>
        }
      />
      <Route
        path="/chatbot"
        element={
          <ProtectedRoute>
            <NavigationContainer>
              <Chatbot />
            </NavigationContainer>
          </ProtectedRoute>
        }
      />
      <Route
        path="/organizations"
        element={
          <ProtectedRoute>
            <NavigationContainer>
              <Organizations />
            </NavigationContainer>
          </ProtectedRoute>
        }
      />
      <Route
        path="/orgs/:slug"
        element={
          <ProtectedRoute>
            <NavigationContainer>
              <OrgProfile />
            </NavigationContainer>
          </ProtectedRoute>
        }
      />
      <Route
        path="/profile"
        element={
          <ProtectedRoute>
            <NavigationContainer>
              <Profile />
            </NavigationContainer>
          </ProtectedRoute>
        }
      />
      <Route
        path="/settings"
        element={
          <ProtectedRoute>
            <NavigationContainer>
              <Settings />
            </NavigationContainer>
          </ProtectedRoute>
        }
      />

      {/* Catch-all */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

function App() {
  return (
    <Router>
      <AuthProvider>
        <div className="app">
          <AppRoutes />
        </div>
      </AuthProvider>
    </Router>
  );
}

export default App;
