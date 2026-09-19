import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { BookingProvider } from './context/BookingContext';
import { FavoritesProvider } from './context/FavoritesContext';
import { Navbar } from './components/common/Navbar';
import { Footer } from './components/common/Footer';
import { MobileNav } from './components/common/MobileNav';
import { SplashScreen } from './components/splash/SplashScreen';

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
      <BookingProvider>
        <FavoritesProvider>
          <BrowserRouter>
            <ScrollToTop />

            {/* Splash Screen */}
            {showSplash && (
              <SplashScreen onComplete={handleSplashComplete} />
            )}

            {/* Application Main Layout */}
            <div className="flex flex-col min-h-screen bg-haventra-bg selection:bg-plum-200">
              <Navbar />

              <main className="flex-1">
                <Routes>
                  {/* Customer Core Routes */}
                  <Route path="/" element={<HomePage />} />
                  <Route path="/wedding-halls" element={<WeddingHallsPage />} />
                  <Route path="/party-halls" element={<PartyHallsPage />} />
                  <Route path="/explore" element={<CategoryExplorePage />} />
                  <Route path="/category/:categorySlug" element={<CategoryExplorePage />} />
                  <Route path="/vendor/:vendorId" element={<VendorDetailsPage />} />
                  
                  {/* Customer Portal */}
                  <Route path="/profile" element={<CustomerProfilePage />} />
                  <Route path="/bookings" element={<CustomerProfilePage />} />

                  {/* Vendor Management */}
                  <Route path="/vendor" element={<VendorDashboardPage />} />

                  {/* Admin Management */}
                  <Route path="/admin" element={<AdminDashboardPage />} />

                  {/* 404 Fallback */}
                  <Route path="*" element={<NotFoundPage />} />
                </Routes>
              </main>

              <Footer />

              {/* Mobile Bottom Navigation Bar */}
              <MobileNav />
            </div>
          </BrowserRouter>
        </FavoritesProvider>
      </BookingProvider>
    </AuthProvider>
  );
};

export default App;
