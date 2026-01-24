import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom'
import { AnimatePresence } from 'framer-motion'
import { Toaster } from 'react-hot-toast'
import { AuthProvider } from './contexts/AuthContext'
import ProtectedRoute from './components/ProtectedRoute'
import PageTransition from './components/PageTransition'

// Public Pages
import Home from './pages/Home'
import About from './pages/About'
import Contact from './pages/Contact'
import Login from './pages/Login'
import Register from './pages/Register'
import VerifyOTP from './pages/VerifyOTP'
import ForgotPassword from './pages/ForgotPassword'
import ResetPassword from './pages/ResetPassword'

// Customer Pages
import CustomerDashboard from './pages/customer/CustomerDashboard'
import CustomerProfile from './pages/customer/CustomerProfile'
import SendRequest from './pages/customer/SendRequest'

import WasteRequestsList from './pages/customer/WasteRequestsList'

// Association Pages
import AssociationDashboard from './pages/association/AssociationDashboard'
import AssociationProfile from './pages/association/AssociationProfile'
import SendNotification from './pages/association/SendNotification'

// City Admin Pages
import CityDashboard from './pages/city/CityDashboard'
import SubCitiesOverview from './pages/city/SubCitiesOverview'
import SubCitySummary from './pages/city/SubCitySummary'
import ResourceRequests from './pages/city/ResourceRequests'
import Policies from './pages/city/Policies'

// Sub-City Admin Pages
import SubCityAdminDashboard from './pages/subcity/SubCityAdminDashboard'

// Admin Pages
import AdminDashboard from './pages/admin/AdminDashboard'
import AssociationLeadersManagement from './pages/admin/AssociationLeadersManagement'
import WasteRequestsManagement from './pages/admin/WasteRequestsManagement'

function AppRoutes() {
  const location = useLocation()
  
  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
            {/* Public Routes */}
            <Route path="/" element={<PageTransition><Home /></PageTransition>} />
            <Route path="/about" element={<PageTransition><About /></PageTransition>} />
            <Route path="/contact" element={<PageTransition><Contact /></PageTransition>} />
            <Route path="/login" element={<PageTransition><Login /></PageTransition>} />
            <Route path="/register" element={<PageTransition><Register /></PageTransition>} />
            <Route path="/verify-otp" element={<PageTransition><VerifyOTP /></PageTransition>} />
            <Route path="/forgot-password" element={<PageTransition><ForgotPassword /></PageTransition>} />
            <Route path="/reset-password" element={<PageTransition><ResetPassword /></PageTransition>} />

            {/* Customer Routes */}
            <Route
              path="/customer/dashboard"
              element={
                <ProtectedRoute allowedRoles={['CITIZEN']}>
                  <PageTransition><CustomerDashboard /></PageTransition>
                </ProtectedRoute>
              }
            />
            <Route
              path="/customer/profile"
              element={
                <ProtectedRoute allowedRoles={['CITIZEN']}>
                  <PageTransition><CustomerProfile /></PageTransition>
                </ProtectedRoute>
              }
            />
            <Route
              path="/customer/send-request"
              element={
                <ProtectedRoute allowedRoles={['CITIZEN']}>
                  <PageTransition><SendRequest /></PageTransition>
                </ProtectedRoute>
              }
            />
            
            <Route
              path="/customer/waste-requests"
              element={
                <ProtectedRoute allowedRoles={['CITIZEN']}>
                  <PageTransition><WasteRequestsList /></PageTransition>
                </ProtectedRoute>
              }
            />

            {/* Association Routes */}
            <Route
              path="/association/dashboard"
              element={
                <ProtectedRoute allowedRoles={['ASSOCIATION_LEADER']}>
                  <PageTransition><AssociationDashboard /></PageTransition>
                </ProtectedRoute>
              }
            />
            <Route
              path="/association/profile"
              element={
                <ProtectedRoute allowedRoles={['ASSOCIATION_LEADER']}>
                  <PageTransition><AssociationProfile /></PageTransition>
                </ProtectedRoute>
              }
            />
            <Route
              path="/association/send-notification"
              element={
                <ProtectedRoute allowedRoles={['ASSOCIATION_LEADER']}>
                  <PageTransition><SendNotification /></PageTransition>
                </ProtectedRoute>
              }
            />

            {/* City Admin Routes */}
            <Route
              path="/city/dashboard"
              element={
                <ProtectedRoute allowedRoles={['CITY_ADMIN', 'ADMIN']}>
                  <PageTransition><CityDashboard /></PageTransition>
                </ProtectedRoute>
              }
            />
            <Route
              path="/city/subcities"
              element={
                <ProtectedRoute allowedRoles={['CITY_ADMIN', 'ADMIN']}>
                  <PageTransition><SubCitiesOverview /></PageTransition>
                </ProtectedRoute>
              }
            />
            <Route
              path="/city/subcity/:id/summary"
              element={
                <ProtectedRoute allowedRoles={['CITY_ADMIN', 'ADMIN']}>
                  <PageTransition><SubCitySummary /></PageTransition>
                </ProtectedRoute>
              }
            />
            <Route
              path="/city/resource-requests"
              element={
                <ProtectedRoute allowedRoles={['CITY_ADMIN', 'ADMIN']}>
                  <PageTransition><ResourceRequests /></PageTransition>
                </ProtectedRoute>
              }
            />
            <Route
              path="/city/policies"
              element={
                <ProtectedRoute allowedRoles={['CITY_ADMIN', 'ADMIN']}>
                  <PageTransition><Policies /></PageTransition>
                </ProtectedRoute>
              }
            />
            <Route
              path="/city/customer-requests"
              element={
                <ProtectedRoute allowedRoles={['CITY_ADMIN', 'ADMIN']}>
                  <PageTransition><WasteRequestsList /></PageTransition>
                </ProtectedRoute>
              }
            />

            {/* Sub-City Admin Routes */}
            <Route
              path="/subcity/dashboard"
              element={
                <ProtectedRoute allowedRoles={['SUB_CITY_ADMIN']}>
                  <PageTransition><SubCityAdminDashboard /></PageTransition>
                </ProtectedRoute>
              }
            />

            {/* Admin Routes */}
            <Route
              path="/admin/dashboard"
              element={
                <ProtectedRoute allowedRoles={['ADMIN', 'CITY_ADMIN']}>
                  <PageTransition><AdminDashboard /></PageTransition>
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/association-leaders"
              element={
                <ProtectedRoute allowedRoles={['ADMIN', 'CITY_ADMIN']}>
                  <PageTransition><AssociationLeadersManagement /></PageTransition>
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/association-leaders/pending"
              element={
                <ProtectedRoute allowedRoles={['ADMIN', 'CITY_ADMIN']}>
                  <PageTransition><AssociationLeadersManagement /></PageTransition>
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/waste-requests"
              element={
                <ProtectedRoute allowedRoles={['ADMIN', 'CITY_ADMIN', 'SUB_CITY_ADMIN']}>
                  <PageTransition><WasteRequestsManagement /></PageTransition>
                </ProtectedRoute>
              }
            />

            {/* Default redirect */}
            <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AnimatePresence>
  )
}

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="min-h-screen">
          <Toaster 
            position="top-right" 
            toastOptions={{
              duration: 3000,
              style: {
                background: '#fff',
                color: '#1f2937',
                borderRadius: '0.75rem',
                boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)',
              },
              success: {
                iconTheme: {
                  primary: '#22c55e',
                  secondary: '#fff',
                },
              },
              error: {
                iconTheme: {
                  primary: '#ef4444',
                  secondary: '#fff',
                },
              },
            }}
          />
          <AppRoutes />
        </div>
      </Router>
    </AuthProvider>
  )
}

export default App

