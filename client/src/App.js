import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider as MuiThemeProvider, createTheme } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider, useTheme } from './context/ThemeContext';
import Navbar from './components/Navbar';
import Login from './components/Login';
import Register from './components/Register';
import ClubDashboard from './components/ClubDashboard';
import StudentDashboard from './components/StudentDashboard';
import EventRegistrations from './components/EventRegistrations';
import Events from './components/Events';
import DepartmentDashboard from './components/DepartmentDashboard';
import MyRegistrations from './components/MyRegistrations';
import About from './components/About';
import Home from './components/Home';
import ThemeToggle from './components/ThemeToggle';

const PrivateRoute = ({ children, allowedRoles }) => {
  const user = JSON.parse(localStorage.getItem('user'));
  if (!user) {
    return <Navigate to="/login" />;
  }
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to="/" />;
  }
  return children;
};

const RootRedirect = () => {
  const { user } = useAuth();
  if (user) {
    if (user.role === 'student') {
      return <Navigate to="/student/dashboard" />;
    } else if (user.role === 'department') {
      return <Navigate to="/department/dashboard" />;
    }
  }
  return <Navigate to="/home" />;
};

const AppContent = () => {
  const { isDarkMode } = useTheme();

  const theme = createTheme({
    palette: {
      mode: isDarkMode ? 'dark' : 'light',
      primary: {
        main: '#1976d2',
      },
      secondary: {
        main: '#dc004e',
      },
      background: {
        default: isDarkMode ? '#1a1a1a' : '#ffffff',
        paper: isDarkMode ? '#2d2d2d' : '#ffffff',
      },
    },
  });

  return (
    <MuiThemeProvider theme={theme}>
      <CssBaseline />
      <AuthProvider>
        <Router>
          <Navbar>
            <ThemeToggle />
          </Navbar>
          <Routes>
            <Route path="/" element={<RootRedirect />} />
            <Route path="/home" element={<Home />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/events" element={<Events />} />
            <Route path="/about" element={<About />} />
            <Route
              path="/club/dashboard"
              element={
                <PrivateRoute allowedRoles={['club']}>
                  <ClubDashboard />
                </PrivateRoute>
              }
            />
            <Route
              path="/student/dashboard"
              element={
                <PrivateRoute allowedRoles={['student']}>
                  <StudentDashboard />
                </PrivateRoute>
              }
            />
            <Route
              path="/department/dashboard"
              element={
                <PrivateRoute allowedRoles={['department']}>
                  <DepartmentDashboard />
                </PrivateRoute>
              }
            />
            <Route
              path="/events/:eventId/registrations"
              element={
                <PrivateRoute allowedRoles={['club']}>
                  <EventRegistrations />
                </PrivateRoute>
              }
            />
            <Route path="/my-registrations" element={<MyRegistrations />} />
          </Routes>
        </Router>
      </AuthProvider>
    </MuiThemeProvider>
  );
};

function App() {
  return (
    <ThemeProvider>
      <AppContent />
    </ThemeProvider>
  );
}

export default App;

// Doc View