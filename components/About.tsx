import React, { useEffect, useState } from 'react';
import GlassCard from './GlassCard';
import { Reveal } from './ui/Reveal';
import { getAllSiteContent, DEFAULT_SITE_CONTENT } from '../lib/supabase';
import { SEO } from '../lib/useSEO';

const About: React.FC = () => {
  const [copy, setCopy] = useState<Record<string, string>>(DEFAULT_SITE_CONTENT);

  useEffect(() => {
    SEO.about();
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
    <section id="about" className="py-28 px-6 bg-gray-50/50 relative overflow-hidden min-h-screen flex items-center">
      <div className="max-w-7xl mx-auto grid md:grid-cols-2 gap-12 items-center text-left">
        <div>
          <Reveal>
            <h2 className="text-sm font-bold tracking-widest text-red-600 uppercase mb-4">{copy.about_badge}</h2>
          </Reveal>
          <Reveal delay={0.3}>
            <h3 className="text-3xl md:text-4xl font-bold mb-6">{copy.about_heading}</h3>
          </Reveal>
          <div className="space-y-4 text-gray-600 leading-relaxed text-lg">
            <Reveal delay={0.4}>
              <p>{copy.about_p1}</p>
            </Reveal>
            <Reveal delay={0.5}>
              <p className="font-medium text-gray-900 border-l-4 border-red-600 pl-4 italic">
                {copy.about_quote}
              </p>
            </Reveal>
            <Reveal delay={0.6}>
              <p>{copy.about_p2}</p>
            </Reveal>
            <Reveal delay={0.7}>
              <p>{copy.about_p3}</p>
            </Reveal>
          </div>
        </div>

        <div className="relative">
          <div className="absolute inset-0 bg-red-100 rounded-3xl blur-3xl opacity-30 -z-10 transform translate-x-4 translate-y-4"></div>
          <Reveal direction="left" delay={0.4} width="100%">
            <GlassCard className="aspect-square flex flex-col justify-center items-center text-center">
              <div className="text-6xl font-bold text-red-600 mb-2">{copy.about_metric_title}</div>
              <p className="text-xl font-medium text-gray-800 uppercase tracking-widest">{copy.about_metric_subtitle}</p>
              <div className="mt-8 grid grid-cols-2 gap-8 w-full">
                <div>
                  <div className="text-3xl font-bold">{copy.about_metric1_val}</div>
                  <div className="text-xs text-gray-500 uppercase">{copy.about_metric1_lbl}</div>
                </div>
                <div>
                  <div className="text-3xl font-bold">{copy.about_metric2_val}</div>
                  <div className="text-xs text-gray-500 uppercase">{copy.about_metric2_lbl}</div>
                </div>
              </div>
            </GlassCard>
          </Reveal>
        </div>
      </div>
    </section>
  );
};

export default About;
