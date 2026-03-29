import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { DeviceProvider } from './contexts/DeviceContext';
import { VitalsProvider } from './contexts/VitalsContext';
import { ThemeProvider } from './contexts/ThemeContext';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import Analytics from './pages/Analytics';
import DrugDelivery from './pages/DrugDelivery';
import AIInsights from './pages/AIInsights';
import Profile from './pages/Profile';
import MedicalHistory from './pages/MedicalHistory';
import Fitness from './pages/Fitness';
import Doctor from './pages/Doctor';
import PeriodTracker from './pages/PeriodTracker';
import { Button } from './components/ui/button';
import { Activity } from 'lucide-react';

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  
  if (loading) return <div className="flex h-screen items-center justify-center"><Activity className="animate-spin text-blue-600" size={48} /></div>;
  if (!user) return <Navigate to="/login" replace />;
  
  return <>{children}</>;
}

function Login() {
  const { user, signInWithGoogle } = useAuth();
  
  if (user) return <Navigate to="/" replace />;

  return (
    <div className="flex flex-col h-screen items-center justify-center bg-blue-50 dark:bg-gray-900 p-6">
      <div className="w-full max-w-sm bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-8 text-center space-y-8">
        <div className="mx-auto w-16 h-16 bg-blue-100 dark:bg-blue-900/30 rounded-full flex items-center justify-center">
          <Activity className="text-blue-600 dark:text-blue-400 w-8 h-8" />
        </div>
        <div className="space-y-2">
          <h1 className="text-3xl font-bold tracking-tight text-gray-900 dark:text-white">OvaSync</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">Your wearable health companion</p>
        </div>
        <Button onClick={signInWithGoogle} className="w-full h-12 text-lg bg-blue-600 hover:bg-blue-700 text-white">
          Sign in with Google
        </Button>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider defaultTheme="system" storageKey="smartpatch-theme">
      <AuthProvider>
        <DeviceProvider>
          <VitalsProvider>
            <BrowserRouter>
              <Routes>
                <Route path="/login" element={<Login />} />
                <Route path="/" element={<ProtectedRoute><Layout /></ProtectedRoute>}>
                  <Route index element={<Dashboard />} />
                  <Route path="analytics" element={<Analytics />} />
                  <Route path="delivery" element={<DrugDelivery />} />
                  <Route path="ai" element={<AIInsights />} />
                  <Route path="fitness" element={<Fitness />} />
                  <Route path="doctor" element={<Doctor />} />
                  <Route path="period-tracker" element={<PeriodTracker />} />
                  <Route path="profile" element={<Profile />} />
                  <Route path="history" element={<MedicalHistory />} />
                </Route>
              </Routes>
            </BrowserRouter>
          </VitalsProvider>
        </DeviceProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}
