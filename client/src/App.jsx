import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import NavigationContainer from './components/Navigation/NavigationContainer';
import Home from './pages/Home';
import Explore from './pages/Explore';
import Chatbot from './pages/Chatbot';
import Organizations from './pages/Organizations';
import Profile from './pages/Profile';
import Signup from './components/SignUpAndLogin/Signup';
import Login from './components/SignUpAndLogin/Login';
import VerifyEmail from './components/SignUpAndLogin/VerifyEmail';
import { getCurrentUser } from './utils/api';

// Protected Route Component
const ProtectedRoute = ({ children }) => {
  const user = getCurrentUser();
  
  if (!user) {
    return <Navigate to="/login" replace />;
  }
  
  return children;
};

function App() {
  return (
    <Router>
      <div className="app">
        <Routes>
          {/* Public Routes - No Navigation */}
          <Route path="/signup" element={<Signup />} />
          <Route path="/login" element={<Login />} />
          <Route path="/verify/:token" element={<VerifyEmail />} />

          {/* Protected Routes - With Navigation */}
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
            path="/profile"
            element={
              <ProtectedRoute>
                <NavigationContainer>
                  <Profile />
                </NavigationContainer>
              </ProtectedRoute>
            }
          />

          {/* Catch all - redirect to home (ProtectedRoute will redirect to login if needed) */}
          <Route 
            path="*" 
            element={
              <ProtectedRoute>
                <Navigate to="/" replace />
              </ProtectedRoute>
            } 
          />
        </Routes>
      </div>
    </Router>
  );
}

export default App;