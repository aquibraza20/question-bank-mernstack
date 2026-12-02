import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import theme from './theme';
import { AuthProvider } from './context/AuthContext';
import PrivateRoute from './components/PrivateRoute';
import Layout from './components/Layout';
import ErrorBoundary from './components/ErrorBoundary';

// Pages
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import QuestionBank from './pages/QuestionBank';
import Approvals from './pages/Approvals';
import PaperList from './pages/PaperList';
import Topics from './pages/Topics';
import SettingsAdmin from './pages/SettingsAdmin';

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <AuthProvider>
          <Router>
            <Routes>
              {/* Public Access */}
              <Route path="/login" element={<Login />} />

              {/* Authenticated Layout Routes */}
              <Route element={<PrivateRoute />}>
                <Route element={<Layout />}>
                  {/* General Pages */}
                  <Route path="/" element={<Dashboard />} />
                  <Route path="/questions" element={<QuestionBank />} />
                  <Route path="/topics" element={<Topics />} />
                  <Route path="/papers" element={<PaperList />} />
                  
                  {/* Redirect for Faculty "Add Question" button in Sidebar */}
                  <Route path="/questions/add" element={<QuestionBank />} />
                  
                  {/* Redirect for HOD / Exam Cell "Generate Paper" in Sidebar */}
                  <Route path="/generate-paper" element={<Navigate to="/" replace />} />

                  {/* Moderation / HOD Restricted Routes */}
                  <Route element={<PrivateRoute allowedRoles={['admin', 'hod']} />}>
                    <Route path="/approvals/pending" element={<Approvals />} />
                    <Route path="/approvals/approved" element={<Approvals />} />
                    <Route path="/approvals/rejected" element={<Approvals />} />
                  </Route>

                  {/* Administration Restricted Routes */}
                  <Route element={<PrivateRoute allowedRoles={['admin']} />}>
                    <Route path="/settings/subjects" element={<SettingsAdmin />} />
                    <Route path="/settings/departments" element={<SettingsAdmin />} />
                    <Route path="/settings/users" element={<SettingsAdmin />} />
                  </Route>
                </Route>
              </Route>

              {/* Catch All Redirect */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Router>
        </AuthProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
