import { lazy, Suspense, useLayoutEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate, Outlet, useLocation } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Hero from './components/Hero';
import Projects from './components/Projects';
import About from './components/About';
import Skills from './components/Skills';
import Contact from './components/Contact';
import BlogList from './components/BlogList';
import { SiteProvider, blogDomain } from './components/Site';

const Admin = lazy(() => import('./components/AdminDashboard'));
const BlogPost = lazy(() => import('./components/BlogPost'));
const adminDomain = ['login.iamaya.me', 'login.iamayaz.me'].includes(location.hostname);

function Layout() {
  const { pathname } = useLocation();
  useLayoutEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [pathname]);

  return (
    <SiteProvider>
      <Navbar />
      <main key={pathname}>
        <Outlet />
      </main>
      <Footer />
    </SiteProvider>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Suspense fallback={<p className="wrap page mono">Loading…</p>}>
        {adminDomain ? (
          <Routes>
            <Route path="/" element={<Admin />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        ) : blogDomain ? (
          <Routes>
            <Route element={<Layout />}>
              <Route index element={<BlogList />} />
              <Route path="/:slug" element={<BlogPost />} />
            </Route>
          </Routes>
        ) : (
          <Routes>
            <Route element={<Layout />}>
              <Route
                index
                element={
                  <>
                    <Hero />
                    <Projects featured />
                  </>
                }
              />
              <Route path="/about" element={<About />} />
              <Route path="/skills" element={<Skills />} />
              <Route path="/projects" element={<Projects />} />
              <Route path="/blog" element={<BlogList />} />
              <Route path="/blog/:slug" element={<BlogPost />} />
              <Route path="/contact" element={<Contact />} />
            </Route>
            <Route path="/admin" element={<Admin />} />
            <Route path="/login" element={<Admin />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        )}
      </Suspense>
    </BrowserRouter>
  );
}
