import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { getSkills } from '../lib/supabase';
import { SkillCategory } from '../types';
import GlassCard from './GlassCard';
import { CheckCircle2 } from 'lucide-react';
import { SEO } from '../lib/useSEO';

const Skills: React.FC = () => {
  const [categories, setCategories] = useState<SkillCategory[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    SEO.skills();
    async function loadSkills() {
      try {
        const fetchedSkills = await getSkills();
        setCategories(fetchedSkills);
      } catch (err) {
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    }
    loadSkills();
  }, []);

  return (
    <section id="skills" className="py-28 px-6 overflow-hidden min-h-screen flex items-center bg-white">
      <div className="max-w-7xl mx-auto w-full">
        <div className="text-center mb-12 md:mb-16">
          <span className="inline-block px-4 py-1.5 mb-4 text-[10px] md:text-xs font-semibold tracking-widest text-red-600 uppercase bg-red-50 rounded-full">
            Expertise
          </span>
          <h2 className="text-3xl md:text-5xl font-black px-4 tracking-tight">What I bring to the table.</h2>
        </div>

        {isLoading ? (
          <div className="flex flex-col justify-center items-center py-20 text-gray-400">
            <div className="w-10 h-10 border-4 border-red-600 border-t-transparent rounded-full animate-spin mb-4"></div>
            <p className="font-semibold text-sm">Loading skills...</p>
          </div>
        ) : (
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={{
              visible: { transition: { staggerChildren: 0.1 } }
            }}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 md:gap-8"
          >
            {categories.map((category, index) => (
              <motion.div
                key={category.title}
                variants={{
                  hidden: { opacity: 0, y: 50 },
                  visible: { opacity: 1, y: 0, transition: { duration: 0.5 } }
                }}
              >
                <GlassCard delay={0}>
                  <h4 className="text-xl font-bold mb-6 border-b pb-4 border-gray-100 flex items-center justify-between text-left">
                    {category.title}
                    <div className="w-2 h-2 rounded-full bg-red-600"></div>
                  </h4>
                  <ul className="space-y-4 text-left">
                    {category.skills.map((skill) => (
                      <motion.li
                        key={skill}
                        whileHover={{ x: 5 }}
                        className="flex items-center text-gray-700 font-medium text-sm md:text-base"
                      >
                        <CheckCircle2 className="w-5 h-5 text-red-600 mr-3 flex-shrink-0" />
                        {skill}
                      </motion.li>
                    ))}
                  </ul>
                </GlassCard>
              </motion.div>
            ))}
          </motion.div>
        )}
      </div>
    </section>
  );
};

export default Skills;
