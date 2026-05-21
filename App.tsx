import React from 'react';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import About from './components/About';
import Skills from './components/Skills';
import Projects from './components/Projects';
import Contact from './components/Contact';
import Footer from './components/Footer';
import SplashScreen from './components/SplashScreen';
import Home from './components/Home';
import AllProjects from './components/AllProjects';
import BlogList from './components/BlogList';
import BlogPost from './components/BlogPost';
import AdminDashboard from './components/AdminDashboard';
import { BrowserRouter, Routes, Route, Navigate, Outlet } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';

// Main Layout to wrap standard pages with Navbar and Footer
const MainLayout: React.FC = () => {
  return (
    <>
      <Navbar />
      <main className="flex-grow">
        <Outlet />
      </main>
      <Footer />
    </>
  );
};

const App: React.FC = () => {
  // Subdomain detection
  const hostname = window.location.hostname;
  const isAdminDomain = hostname === 'login.iamaya.me' || hostname === 'login.iamayaz.me';
  const isBlogDomain = hostname === 'blog.iamayaz.me' || hostname === 'blog.iamaya.me';

  // Skip splash screen entirely for admin and blog subdomains
  const [isLoading, setIsLoading] = React.useState(!isAdminDomain && !isBlogDomain);

  return (
    <div className="min-h-screen flex flex-col relative font-sans">
      <AnimatePresence mode="wait">
        {isLoading && <SplashScreen onComplete={() => setIsLoading(false)} />}
      </AnimatePresence>

      {!isLoading && (
        <BrowserRouter>
          {isAdminDomain ? (
            /* Admin Subdomain Route Dispatch */
            <Routes>
              <Route path="/" element={<AdminDashboard />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          ) : isBlogDomain ? (
            /* Blog Subdomain Route Dispatch */
            <Routes>
              <Route path="/" element={<BlogList />} />
              <Route path="/:slug" element={<BlogPost />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          ) : (
            /* Default Multi-Page Site Routes */
            <Routes>
              {/* Wrapped in Navbar & Footer */}
              <Route element={<MainLayout />}>
                <Route path="/" element={<Home />} />
                <Route path="/about" element={<About />} />
                <Route path="/skills" element={<Skills />} />
                <Route path="/projects" element={<AllProjects />} />
                <Route path="/blog" element={<BlogList />} />
                <Route path="/blog/:slug" element={<BlogPost />} />
                <Route path="/contact" element={<Contact />} />
              </Route>

              {/* Stealth Dashboard Paths (No Navbar/Footer) */}
              <Route path="/admin" element={<AdminDashboard />} />
              <Route path="/login" element={<AdminDashboard />} />

              {/* Catch all */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          )}
        </BrowserRouter>
      )}
    </div>
  );
};

export default App;
