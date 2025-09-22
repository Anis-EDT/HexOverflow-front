// src/App.tsx
// Main App component with React Router and protected routes

import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';

// Components
import { ProtectedRoute } from './components/auth/ProtectedRoute';
import { AppLayout } from './components/layout/AppLayout';

// Pages
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { DashboardPage } from './pages/DashboardPage';
import { CharacterDetail, Characters, DMDashboard, Initiative, Profile } from './pages/CharactersPage';

// Future pages (create these as placeholders for now)
/*import { Characters } from './pages/Characters';
import { CharacterDetail } from './pages/CharacterDetail';
import { Profile } from './pages/Profile';
import { DMDashboard } from './pages/DMDashboard';
import { Initiative } from './pages/Initiative';*/
import { CharacterSheet } from './pages/CharacterSheet';


// Create React Query client
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
      staleTime: 5 * 60 * 1000, // 5 minutes
    },
  },
});

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <Router>
        <Routes>
          {/* Public Routes (redirect to dashboard if authenticated) */}
          <Route 
            path="/login" 
            element={
              <ProtectedRoute requireAuth={false}>
                <LoginPage />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/register" 
            element={
              <ProtectedRoute requireAuth={false}>
                <RegisterPage />
              </ProtectedRoute>
            } 
          />

          {/* Protected Routes (require authentication) */}
          <Route 
            path="/dashboard" 
            element={
              <ProtectedRoute>
                <AppLayout>
                  <DashboardPage />
                </AppLayout>
              </ProtectedRoute>
            } 
          />

          <Route 
            path="/characters" 
            element={
              <ProtectedRoute>
                <AppLayout>
                  <Characters />
                </AppLayout>
              </ProtectedRoute>
            } 
          />

          <Route 
            path="/characters/:id" 
            element={
              <ProtectedRoute>
                <AppLayout>
                  <CharacterDetail />
                </AppLayout>
              </ProtectedRoute>
            } 
          />

          <Route 
            path="/profile" 
            element={
              <ProtectedRoute>
                <AppLayout>
                  <Profile />
                </AppLayout>
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/character/:id" 
            element={
              <ProtectedRoute>
                <AppLayout>
                  <CharacterSheet />
                </AppLayout>
              </ProtectedRoute>
            } 
          />

          {/* DM Routes */}
          <Route 
            path="/dm" 
            element={
              <ProtectedRoute>
                <AppLayout>
                  <DMDashboard/>
                </AppLayout>
              </ProtectedRoute>
            } 
          />

          <Route 
            path="/initiative" 
            element={
              <ProtectedRoute>
                <AppLayout>
                  <Initiative />
                </AppLayout>
              </ProtectedRoute>
            } 
          />

          {/* Default redirect */}
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          
          {/* 404 page */}
          <Route 
            path="*" 
            element={
              <ProtectedRoute>
                <AppLayout>
                  <div className="container mx-auto px-4 py-8">
                    <div className="bg-slate-800/50 border border-slate-700 rounded-lg p-8 text-center">
                      <h1 className="text-2xl font-bold text-white mb-4">Page Not Found</h1>
                      <p className="text-slate-300 mb-6">The page you're looking for doesn't exist.</p>
                      <Navigate to="/dashboard" replace />
                    </div>
                  </div>
                </AppLayout>
              </ProtectedRoute>
            } 
          />
        </Routes>
      </Router>

      {/* React Query DevTools (only in development) */}
      {import.meta.env.DEV && <ReactQueryDevtools initialIsOpen={false} />}
    </QueryClientProvider>
  );
}

export default App;