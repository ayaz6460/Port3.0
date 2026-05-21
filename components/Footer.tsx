import React, { useEffect, useState } from 'react';
import { getAllSiteContent } from '../lib/supabase';

const Footer: React.FC = () => {
  const [footerCopy, setFooterCopy] = useState('© 2026 MOHAMMED AYAZ. All rights reserved.');
  const [subText, setSubText] = useState('Founder — Engimos | Co-Founder — Xovaxy');

  useEffect(() => {
    async function loadCopy() {
      try {
        const data = await getAllSiteContent();
        if (data.footer_copy) setFooterCopy(data.footer_copy);
        
        const fText = data.hero_founder_text || 'Founder — Engimos';
        const cfText = data.hero_cofounder_text || 'Co-Founder — Xovaxy';
        setSubText(`${fText} | ${cfText}`);
      } catch (err) {
        console.error(err);
      }
    }
    loadCopy();
  }, []);

  return (
    <footer className="py-12 border-t border-gray-100 text-center">
      <div className="max-w-7xl mx-auto px-6">
        <div className="mb-4 text-xs font-bold uppercase tracking-widest text-gray-400">
          {subText}
        </div>
        <p className="text-gray-400 text-sm">
          {footerCopy}
        </p>
      </div>
    </footer>
  );
};

export default Footer;
