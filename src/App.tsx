import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { BookingProvider } from './context/BookingContext';
import { FavoritesProvider } from './context/FavoritesContext';
import { LanguageProvider } from './context/LanguageContext';
import { NotificationProvider } from './context/NotificationContext';
import { Navbar } from './components/common/Navbar';
import { Footer } from './components/common/Footer';
import { MobileNav } from './components/common/MobileNav';
import { SplashScreen } from './components/splash/SplashScreen';
import { ProtectedRoute } from './components/auth/ProtectedRoute';
import { CustomerAIAssistantModal } from './components/ai/CustomerAIAssistantModal';

// Pages
import { HomePage } from './pages/HomePage';
import { WeddingHallsPage } from './pages/WeddingHallsPage';
import { PartyHallsPage } from './pages/PartyHallsPage';
import { CategoryExplorePage } from './pages/CategoryExplorePage';
import { VendorDetailsPage } from './pages/VendorDetailsPage';
import { CustomerProfilePage } from './pages/CustomerProfilePage';
import { VendorDashboardPage } from './pages/VendorDashboardPage';
import { AdminDashboardPage } from './pages/AdminDashboardPage';
import { NotFoundPage } from './pages/NotFoundPage';

// Scroll to top on navigation helper
function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

export const App: React.FC = () => {
  // Show splash on initial session load
  const [showSplash, setShowSplash] = useState(() => {
    return !sessionStorage.getItem('haventra_splash_dismissed');
  });

  const handleSplashComplete = () => {
    sessionStorage.setItem('haventra_splash_dismissed', 'true');
    setShowSplash(false);
  };

  return (
    <AuthProvider>
      <LanguageProvider>
        <BookingProvider>
          <FavoritesProvider>
            <NotificationProvider>
              <BrowserRouter>
            <ScrollToTop />

            {/* Splash Screen */}
            {showSplash && (
              <SplashScreen onComplete={handleSplashComplete} />
            )}

            {/* Application Main Layout */}
            <div className="flex flex-col min-h-screen bg-haventra-bg selection:bg-plum-200">
              <Navbar />

              <main className="flex-1 pb-16 lg:pb-0">
                <Routes>
                  {/* Public Core Routes */}
                  <Route path="/" element={<HomePage />} />
                  <Route path="/wedding-halls" element={<WeddingHallsPage />} />
                  <Route path="/party-halls" element={<PartyHallsPage />} />
                  <Route path="/explore" element={<CategoryExplorePage />} />
                  <Route path="/category/:categorySlug" element={<CategoryExplorePage />} />
                  <Route path="/vendor/:vendorId" element={<VendorDetailsPage />} />
                  
                  {/* Protected Customer Routes (Only Customers) */}
                  <Route 
                    path="/profile" 
                    element={
                      <ProtectedRoute allowedRoles={['customer']}>
                        <CustomerProfilePage />
                      </ProtectedRoute>
                    } 
                  />
                  <Route 
                    path="/bookings" 
                    element={
                      <ProtectedRoute allowedRoles={['customer']}>
                        <CustomerProfilePage />
                      </ProtectedRoute>
                    } 
                  />

                  {/* Protected Vendor Management (Only Vendors) */}
                  <Route 
                    path="/vendor" 
                    element={
                      <ProtectedRoute allowedRoles={['vendor']}>
                        <VendorDashboardPage />
                      </ProtectedRoute>
                    } 
                  />

                  {/* Protected Admin Management (Only Admins) */}
                  <Route 
                    path="/admin" 
                    element={
                      <ProtectedRoute allowedRoles={['admin']}>
                        <AdminDashboardPage />
                      </ProtectedRoute>
                    } 
                  />

                  {/* 404 Fallback */}
                  <Route path="*" element={<NotFoundPage />} />
                </Routes>
              </main>

              <Footer />

              {/* Mobile Bottom Navigation Bar */}
              <MobileNav />

              {/* AI Wedding Assistant (Decision Support) */}
              <CustomerAIAssistantModal />
            </div>
          </BrowserRouter>
          </NotificationProvider>
        </FavoritesProvider>
      </BookingProvider>
    </LanguageProvider>
  </AuthProvider>
  );
};

export default App;
