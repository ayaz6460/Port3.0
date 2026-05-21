import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, ChevronDown } from 'lucide-react';
import { InteractiveHoverButton } from '@/components/ui/interactive-hover-button';
import { getAllSiteContent, DEFAULT_SITE_CONTENT } from '../lib/supabase';
import { useNavigate } from 'react-router-dom';
import { SEO } from '../lib/useSEO';

const Hero: React.FC = () => {
  const [copy, setCopy] = useState<Record<string, string>>(DEFAULT_SITE_CONTENT);
  const navigate = useNavigate();

  useEffect(() => {
    SEO.home();
    async function loadCopy() {
      try {
        const data = await getAllSiteContent();
        setCopy(data);
      } catch (err) {
        console.error(err);
      }
    }
    loadCopy();
  }, []);

  return (
    <section id="home" className="relative min-h-screen flex flex-col justify-center items-center px-6 pt-20 overflow-hidden text-center bg-white">
      {/* Liquid Blobs */}
      <motion.div
        animate={{
          scale: [1, 1.2, 1],
          x: [0, 50, -50, 0],
          y: [0, -50, 50, 0],
          rotate: [0, 90, 180, 270, 360]
        }}
        transition={{ duration: 20, repeat: Infinity, repeatType: "mirror" }}
        className="absolute top-1/4 -left-20 w-64 h-64 md:w-96 md:h-96 bg-red-100 rounded-full liquid-blob opacity-40 blur-3xl"
      />
      <motion.div
        animate={{
          scale: [1, 1.1, 1],
          x: [0, -30, 30, 0],
          y: [0, 30, -30, 0],
          rotate: [0, -60, -120, -180, 0]
        }}
        transition={{ duration: 15, repeat: Infinity, repeatType: "mirror", delay: 2 }}
        className="absolute bottom-1/4 -right-20 w-64 h-64 md:w-96 md:h-96 bg-gray-100 rounded-full liquid-blob opacity-40 blur-3xl"
      />

      <div className="max-w-4xl text-center z-10 w-full flex flex-col items-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8 }}
          className="inline-block px-4 py-1.5 mb-6 text-[10px] md:text-xs font-semibold tracking-widest text-red-600 uppercase bg-red-50 rounded-full"
        >
          {copy.hero_badge}
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="text-4xl sm:text-5xl md:text-8xl font-bold tracking-tight mb-4 leading-[1.1]"
        >
          {copy.hero_title_first} <span className="text-red-600">{copy.hero_title_last}</span>
        </motion.h1>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.3 }}
          className="flex flex-col items-center mb-8 md:mb-10 w-full"
        >
          <div className="text-xs md:text-base font-bold uppercase tracking-[0.1em] md:tracking-[0.2em] text-gray-900 flex flex-col md:flex-row items-center justify-center gap-y-2 md:gap-x-4">
            <span>
              Founder — <a href={copy.hero_founder_url} target="_blank" rel="noopener noreferrer" className="text-red-600 hover:underline">{copy.hero_founder_text.replace('Founder — ', '')}</a>
            </span>
            <span className="hidden md:inline text-gray-300">|</span>
            <span>
              Co-Founder — <a href={copy.hero_cofounder_url} target="_blank" rel="noopener noreferrer" className="text-red-600 hover:underline">{copy.hero_cofounder_text.replace('Co-Founder — ', '')}</a>
            </span>
          </div>
        </motion.div>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.4 }}
          className="text-base md:text-xl text-gray-600 mb-10 max-w-2xl mx-auto leading-relaxed px-4"
        >
          {copy.hero_description}
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.6 }}
          className="flex flex-col sm:flex-row items-center justify-center space-y-4 sm:space-y-0 sm:space-x-6 w-full"
        >
          <div className="w-full sm:w-auto flex justify-center">
            <InteractiveHoverButton
              onClick={() => navigate('/contact')}
              text={copy.hero_cta_text}
              className="w-40 h-14 text-lg border-red-600"
            />
          </div>
          <motion.button
            onClick={() => navigate('/projects')}
            whileHover={{ x: 5 }}
            className="text-black font-semibold hover:text-red-600 transition-colors border-b-2 border-transparent hover:border-red-600 pb-1 flex items-center cursor-pointer bg-transparent"
          >
            View Projects
          </motion.button>
        </motion.div>
      </div>

      <motion.div
        animate={{ y: [0, 10, 0] }}
        transition={{ duration: 2, repeat: Infinity }}
        className="absolute bottom-6 md:bottom-10 left-1/2 -translate-x-1/2 text-gray-400"
      >
        <ChevronDown size={32} />
      </motion.div>
    </section>
  );
};

export default Hero;
