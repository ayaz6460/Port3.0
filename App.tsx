import { lazy, Suspense, useLayoutEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate, Outlet, useLocation, useParams } from 'react-router-dom';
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
    if (blogDomain) window.scrollTo({ top: 0, behavior: 'instant' });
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

function Home() {
  // Hash links clicked on the page use native scrolling. On direct visits,
  // keep the destination aligned as fonts and optional CMS data arrive.
  useLayoutEffect(() => {
    const [id] = location.hash.slice(1).split('/');
    const target = document.getElementById(id);
    if (!target) return;
    const align = () => target.scrollIntoView({ behavior: 'instant' });
    const observer = new ResizeObserver(align);
    observer.observe(document.querySelector('main')!);
    const events = ['pointerdown', 'wheel', 'keydown', 'touchstart', 'hashchange'];
    function stop() {
      observer.disconnect();
      events.forEach((event) => window.removeEventListener(event, stop));
    }
    events.forEach((event) => window.addEventListener(event, stop, { passive: true }));
    align();
    return stop;
  }, []);
  return (
    <>
      <Hero />
      <Projects />
      <About />
      <Skills />
      <BlogList />
      <Contact />
    </>
  );
}

function LegacyArticle() {
  const { slug } = useParams();
  return <Navigate replace to={'/#blog/' + encodeURIComponent(slug!)} />;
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
              <Route index element={<Home />} />
            </Route>
            {['projects', 'about', 'skills', 'blog', 'contact'].map((path) => (
              <Route
                key={path}
                path={'/' + path}
                element={
                  <Navigate
                    replace
                    to={{
                      pathname: '/',
                      search: location.search,
                      hash: '#' + (path === 'projects' ? 'work' : path),
                    }}
                  />
                }
              />
            ))}
            <Route path="/blog/:slug" element={<LegacyArticle />} />
            <Route path="/admin" element={<Admin />} />
            <Route path="/login" element={<Admin />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        )}
      </Suspense>
    </BrowserRouter>
  );
}
