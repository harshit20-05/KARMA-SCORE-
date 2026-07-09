import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Navbar from './components/Navbar';

import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import EmployeeList from './pages/EmployeeList';
import EmployeeProfile from './pages/EmployeeProfile';
import ReviewForm from './pages/ReviewForm';
import KarmaScoreDashboard from './pages/KarmaScoreDashboard';
import HRDashboard from './pages/HRDashboard';
import DisputePage from './pages/DisputePage';
import AdminDashboard from './pages/AdminDashboard';

// Separated from App so it can call useAuth() — the provider has to be an
// ancestor of this component, not a sibling.
const AppRoutes = () => {
  const { user } = useAuth();

  return (
    <BrowserRouter>
      <Navbar />
      <Routes>
        <Route path="/login" element={user ? <Navigate to="/dashboard" /> : <Login />} />
        <Route path="/register" element={user ? <Navigate to="/dashboard" /> : <Register />} />

        <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
        <Route path="/karma-score" element={<ProtectedRoute><KarmaScoreDashboard /></ProtectedRoute>} />
        <Route path="/disputes" element={<ProtectedRoute><DisputePage /></ProtectedRoute>} />

        <Route path="/employees" element={<ProtectedRoute roles={['hr', 'manager']}><EmployeeList /></ProtectedRoute>} />
        <Route path="/employees/:id" element={<ProtectedRoute><EmployeeProfile /></ProtectedRoute>} />
        <Route path="/review/:id" element={<ProtectedRoute roles={['employee', 'manager']}><ReviewForm /></ProtectedRoute>} />

        <Route path="/hr" element={<ProtectedRoute roles={['hr']}><HRDashboard /></ProtectedRoute>} />
        <Route path="/admin" element={<ProtectedRoute roles={['hr']}><AdminDashboard /></ProtectedRoute>} />

        <Route path="/" element={<Navigate to={user ? '/dashboard' : '/login'} />} />
        <Route path="*" element={<Navigate to={user ? '/dashboard' : '/login'} />} />
      </Routes>
    </BrowserRouter>
  );
};

function App() {
  return (
    <AuthProvider>
      <AppRoutes />
    </AuthProvider>
  );
}

export default App;
