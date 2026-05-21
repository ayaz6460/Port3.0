import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useLocation, useNavigate, Link } from 'react-router-dom';

const Navbar: React.FC = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Scroll to top on route change
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [location.pathname]);

  const navLinks = [
    { name: 'Home', href: '/' },
    { name: 'About', href: '/about' },
    { name: 'Skills', href: '/skills' },
    { name: 'Projects', href: '/projects' },
    { name: 'Blog', href: '/blog' },
    { name: 'Contact', href: '/contact' },
  ];

  const handleLinkClick = (e: React.MouseEvent, href: string) => {
    e.preventDefault();

    // Close mobile menu if open
    if (isMobileMenuOpen) {
      setIsMobileMenuOpen(false);
      document.body.style.overflow = 'auto';
    }

    navigate(href);
  };

  const toggleMenu = () => {
    const nextState = !isMobileMenuOpen;
    setIsMobileMenuOpen(nextState);
    document.body.style.overflow = nextState ? 'hidden' : 'auto';
  };

  // Hamburger menu variants for animation
  const topVariants = {
    closed: { rotate: 0, translateY: 0 },
    opened: { rotate: 45, translateY: 6 },
  };
  const middleVariants = {
    closed: { opacity: 1 },
    opened: { opacity: 0 },
  };
  const bottomVariants = {
    closed: { rotate: 0, translateY: 0 },
    opened: { rotate: -45, translateY: -6 },
  };

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-[100] transition-all duration-500 ${
        isScrolled || isMobileMenuOpen
          ? 'py-3 bg-white/90 backdrop-blur-xl shadow-sm border-b border-gray-100'
          : 'py-6 bg-transparent'
      }`}
    >
      <div className="max-w-7xl mx-auto px-6 flex justify-between items-center text-left">
        <Link
          to="/"
          onClick={(e) => handleLinkClick(e, '/')}
          className="text-2xl font-bold tracking-tighter cursor-pointer text-gray-900"
        >
          AYAZ<span className="text-red-600">.</span>
        </Link>

        {/* Desktop Nav */}
        <div className="hidden md:flex space-x-8 items-center">
          {navLinks.map((link, i) => (
            <Link
              key={link.name}
              to={link.href}
              onClick={(e) => handleLinkClick(e, link.href)}
              className={`text-sm font-semibold transition-colors cursor-pointer ${
                location.pathname === link.href
                  ? 'text-red-600'
                  : 'text-gray-600 hover:text-red-600'
              }`}
            >
              {link.name}
            </Link>
          ))}
          <Link
            to="/contact"
            onClick={(e) => handleLinkClick(e, '/contact')}
            className="bg-black text-white px-6 py-2.5 rounded-full text-sm font-bold hover:bg-red-600 hover:shadow-lg transition-all duration-300 cursor-pointer"
          >
            Work with me
          </Link>
        </div>

        {/* Mobile Toggle with Animation */}
        <button
          className="md:hidden flex flex-col justify-center items-center w-8 h-8 space-y-1.5 focus:outline-none z-[110] relative"
          onClick={toggleMenu}
          aria-label="Toggle Menu"
        >
          <motion.span
            variants={topVariants}
            animate={isMobileMenuOpen ? 'opened' : 'closed'}
            className="w-6 h-0.5 bg-black rounded-full"
          />
          <motion.span
            variants={middleVariants}
            animate={isMobileMenuOpen ? 'opened' : 'closed'}
            className="w-6 h-0.5 bg-black rounded-full"
          />
          <motion.span
            variants={bottomVariants}
            animate={isMobileMenuOpen ? 'opened' : 'closed'}
            className="w-6 h-0.5 bg-black rounded-full"
          />
        </button>
      </div>

      {/* Mobile Menu Overlay */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, x: '100%' }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed inset-0 md:hidden bg-white z-[105] flex flex-col pt-24 px-8 space-y-8 h-screen w-screen overflow-y-auto text-left"
          >
            {navLinks.map((link, i) => (
              <Link
                key={link.name}
                to={link.href}
                onClick={(e) => handleLinkClick(e, link.href)}
                className={`text-3xl font-bold transition-colors cursor-pointer ${
                  location.pathname === link.href ? 'text-red-600' : 'text-gray-900 hover:text-red-600'
                }`}
              >
                {link.name}
              </Link>
            ))}
            <Link
              to="/contact"
              onClick={(e) => handleLinkClick(e, '/contact')}
              className="bg-red-600 text-white px-5 py-4 rounded-2xl text-center font-bold text-xl shadow-lg hover:bg-black transition-colors cursor-pointer"
            >
              Work with me
            </Link>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
};

export default Navbar;
